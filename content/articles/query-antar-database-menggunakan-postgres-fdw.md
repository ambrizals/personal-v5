---
title: Query Antar Database Menggunakan Postgres FDW
description: >-
  Dalam beberapa case kita pasti perlu melakukan query ke lebih dari satu
  database baik itu dari server yang sama maupun server yang berbeda. Postgres
  FDW merupakan extension yang bisa menerapkan hal tersebut.
date: '2025-02-27T07:01:51.000Z'
updatedAt: '2025-04-02T00:52:49.000Z'
published: true
---
Di dunia komputerisasi database merupakan tempat penyimpanan data yang telah di atur, data - data tersebut akan dikelola oleh tools DBMS *(Database Management System)* sehingga kita bisa berinteraksi dengan data tersebut melalui `query` maupun aplikasi. Setiap DBMS memiliki keunikannya masing - masing mulai dari **MySQL**, **PostgreSQL**, **MS SQL**, **SQLite** dan sebagainya.

!!! info Database Memiliki Dua Jenis
Database memiliki beberapa jenis yaitu relational dan non-relational. Pada **relational database** (mysql, postgresql, mssql, dan lainnya) bersifat tabular sehingga memiliki baris dan kolom dan bentuknya akan cenderung lebih statis, sedangkan **non relational database** (mongodb, redis dan lainnya) menggunakan berbagai model sehingga bentuknya akan cenderung lebih dinamis.

!!!

Pada pengembangan aplikasi kita pasti akan melakukan interaksi dengan database menggunakan bahasa query baik SQL maupun non-SQL, namun ada beberapa case dimana interaksi yang kita akan kerjakan mengharuskan melakukan query ke dua database yang berbeda.

Karena kebetulan saya lebih sering menggunakan PostgreSQL maka ada satu extension yang kita bisa gunakan untuk melakukan query antar database meskipun itu beda server, yaitu menggunakan Postgres Foreign Data Wrapper. Secara singkat Postgres Foreign Data Wrapper merupakan sebuah extension yang digunakan untuk menghubungkan table pada sebuah database ke database yang kita gunakan.

```mermaid
flowchart LR
    dbOrigin["`db_analytics.public
    analytics`"]
    dbTarget["`db_users.public
    analytics`"]

    dbTarget --> dbOrigin
```
Sebagai contoh saya ingin melakukan query pada `db_user` untuk mendapatkan data analytics, karena metadata tiap user tersimpan pada `db_users` maka saya perlu melakukan join ke table `analytics`. Maka dengan menggunakan postgres FDW maka saya hanya perlu melakukan query dari `db_users` dengan menggunakan query berikut :
```sql
select * from analytics
inner join user_preferences 
  on user_preferences.analytic_id = analytics.id
```
## Konfigurasi Postgres FDW
Extension foreign data wrapper merupakan extension bawaan PostgreSQL yang kita bisa aktifkan kapan saja asal kita menggunakan versi diatas `9.3` dengan menggunakan perintah berikut.
```sql
CREATE EXTENSION postgres_fdw;
```
Extension akan otomatis terpasang pada database yang sedang digunakan, pada umumnya eksentensi ini akan diletakkan pada schema `public`.

### Konfigurasi Foreign Server
Agar kita bisa melakukan query pada database yang ada diluar, kita perlu memetakan server yang dituju. Beberapa hal yang mungkin kalian perlukan seperti `hostname`, `port` dan `database` yang dituju.
```sql
CREATE SERVER foreign_server
        FOREIGN DATA WRAPPER postgres_fdw
        OPTIONS (host '192.83.123.89', port '5432', dbname 'foreign_db');
```
Sebagai contoh kita mau membuat foreign server dengan nama `foreign_server` dengan opsi informasi host sampai database yang dituju.

!!! attention Perhatikan lokasi tujuan
Postgres foreign data wrapper akan sangat bekerja dengan optimal ketika lokasi server database dan lokasi foreign server berada di lokasi yang sama, semisal server saya terdapat di Jakarta maka lebih baik foreign servernya juga ada di Jakarta.

Perbedaan lokasi server akan menurunkan performa query terhadap foreign table, jadi harap diperhatikan ya !
!!!

### Konfigurasi Mapping User
Selain harus mengkonfigurasi lokasi server kalian juga perlu memasukkan credentials untuk mengakses server yang dituju, seperti misalnya username dan password. Namun mapping user ini biasanya digunakan untuk melakukan menghubungkan antara user pada database kita ke user yang terdapat pada foreign server.

```sql
CREATE USER MAPPING [ IF NOT EXISTS ] FOR { user_name | USER | CURRENT_ROLE | CURRENT_USER | PUBLIC }
    SERVER server_name
    [ OPTIONS ( option 'value' [ , ... ] ) ]
```

| User Lokal | User Foreign |
| - | - |
| postgres | postgres | 
| rahmat | postgres |
| read_user | read_user | 

Berdasarkan tabel diatas kita akan membuat dua jenis query yang dimana terdapat mapping untuk user postgres pada foreign server dan user read_user pada foreign server.

1. `postgres` dan `rahmat` akan diarahkan untuk menggunakan user `postgres` pada database foreign ketika melakukan query
   ```sql
   CREATE USER MAPPING FOR postgres SERVER foreign_server OPTIONS (user 'postgres', password 'secret');
   CREATE USER MAPPING FOR rahmat SERVER foreign_server OPTIONS (user 'postgres', password 'secret');
   ```
2. `read_user` akan diarahkan untuk menggunakan user `read_user` pada database foreign dimana user `read_user` pada database foreign hanya memiliki akses untuk melihat data tanpa bisa melakukan manipulasi data
   ```sql
   CREATE USER MAPPING FOR read_user SERVER foreign_server OPTIONS (user 'read_user', password 'secret');
   ```

!!! note Sekedar info
Kita dapat membuat user mapping dengan cepat menggunakan `CURRENT_ROLE` dan `CURRENT_USER` untuk membuat user mapping menggunakan akun yang sedang digunakan.
!!!

## Membuat Foreign Table
Setelah kita berhasil membuat menyimpan profil server dan user mapping, saatnya untuk membuat table - table yang akan dihubungkan dari luar server menuju database yang kita gunakan. Untuk cara membuat tabel - tabel tersebut sebenarnya ada banyak sekali mulai dari mendefinisikannya secara manual ataupun mengimportnya secara langsung.

### Create Foreign Table
Hampir mirip dengan membuat tabel pada database kita dapat membuat foreign table dengan nama sendiri beserta kolom - kolom yang kita akan gunakan saat ingin melakukan query ke tabel pada database tujuan.

```sql
CREATE FOREIGN TABLE public.foreign_table (
  id INT,
  name TEXT,
  created_at TIMESTAMP
) SERVER foreign_server
OPTIONS (schema_name 'public', table_name 'target_table');
```
Query diatas digunakan untuk membuat foreign table bernama `foreign_table` pada schema `public`, didalamnya kita terdapat kolom `id`, `name` dan `created_at` dengan tipe data yang sudah terdeklarasi. Selanjutnya foreign table tersebut terletak pada profil server `foreign_server` dan akan mereferensikan tabel `public.target_table` sebagai sumber table yang akan digunakan.

Secara umum kita bisa membuat query DDL ini sesuai dengan kebutuhan dimulai dari nama kolom apa saja yang akan digunakan dan nama table apa yang akan kita gunakan, namun perlu di ingat kolom - kolom tersebut harus sesuai dengan target tabel yang akan kita gunakan.

### Import Foreign Table
Jika kalian capek dengan cara manual tersebut maka kita bisa melakukan cara yang lebih cepat dengan menggunakan fungsi `import foreign`, perintah tersebut akan secara otomatis mengimport seluruh tabel yang ada pada semua schema ke database kita.

```sql
IMPORT FOREIGN SCHEMA public
FROM SERVER foreign_server
INTO foreign_schema;
```

Sebagai contoh query diatas akan mengimport seluruh tabel pada schema `public` pada foreign server ke dalam schema `foreign_schema`, nantinya tabel - tabel tersebut akan diletakkan pada schema `foreign_schema`. Namun jika kalian tidak mau mengimport semuanya dan ingin terbatas pada tabel - tabel tertentu saja maka kalian bisa menggunakan `limit`

```sql
IMPORT FOREIGN SCHEMA public
LIMIT TO (table1, table2)
FROM SERVER foreign_server
INTO foreign_schema;
```

!!! info Lebih mudah menggunakan import
Ketika dipikir - pikir justru lebih mudah menggunakan cara mengimport daripada membuat foreign table secara mandiri, namun pada beberapa case terkait perizinan mungkin ini justru lebih baik menggunakan cara manual karena kita bisa memilih kolom - kolom apa saja yang akan dikonsumsi oleh pengguna.

!!!

## Hal yang perlu diperhatikan
Meskipun kita dapat mudahnya melakukan query antar dua database akan tetapi kita harus memperhatikan beberapa hal sebelum melakukan query ke foreign table.

1. Pastikan foreign server satu region dengan database yang kalian gunakan, hal ini dimaksudkan agar menimalisir waktu query karena jarak server yang jauh.
2. Jangan gunakan query join yang terlalu kompleks atau terlalu banyak terhadap foreign table, penggunaan join pada foreign table dapat menyebabkan response query jauh lebih lama.
```sql
select * from foreign_table
inner join metadata on metadata.id = foreign_table.metadata_id
inner join categories on metadata.category_id = categories.id
inner join .....
.....
where categories.name ilike 'test%'
```
3. Hanya lakukan query ke foreign server yang sama, jangan lakukan untuk melakukan query ke dua foreign server atau lebih karena dapat memperlama hasil query.
```sql
select * from metadata
full join foreign_table on foreign_table.metadata_id = metadata.id
full join analytics on analytics.metadata_id = metadata.id
```

## Kesimpulan
Postgres foreign data wrapper merupakan ekstensi postgres yang sangat berguna untuk melakukan query ke lebih dari satu database berbeda baik itu di server yang sama maupun server yang berbeda, ini sangat cocok sekali jika aplikasi kalian menggunakan database lebih dari satu dan data - data tersebut saling kebergantungan.

Anggap sebagai contoh kalian menggunakan timescale db yang merupakan database postgresql untuk pemrosesan data analytics, kita kemungkinan tidak akan menempatkan semuanya di timescale karena biayanya yang tidak murah maka kita bisa menempatkan beberapa data yang tidak bersifat analytics ke instance lainnya.
