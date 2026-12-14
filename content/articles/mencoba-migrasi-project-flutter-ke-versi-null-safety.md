---
title: Mencoba Migrasi Project Flutter Ke Versi Null Safety
description: >-
  Bercerita mengenai sedikit pengalaman melakukan migrasi proyek flutter ke
  versi null safety yang katanya membuat aplikasi lebih baik lagi.
date: '2021-04-24T22:08:06.000Z'
updatedAt: '2024-05-14T02:36:42.000Z'
published: false
---
8 Mei 2021 atau 9 Mei 2021 waktu Indonesia diselenggarakan flutter engage yang merupakan sebuah event yang diselenggarakan untuk memperkenalkan flutter 2.0 dengan segudang pembaruan yang sangat menarik. Disamping beberapa kehebohannya tentang perluasan platform yang didukung, cerita beberapa aplikasi yang sukses menggunakan framework ini dan lain sebagainya saya cenderung lebih fokus ke salah satu poin krusial yang menjadi titik dimana seluruh jalur pengembangan flutter menjadi lumayan berbeda. 

**Null Safety** terdengar sangat menjanjikan tapi kelihatannya justru sangat sedikit tersesat ketika kamu tidak mengetahui konsepnya, dalam pengembangan aplikasi berhadapan dengan **null** pada sebuah variable merupakan hal yang cenderung menjengkelkan. Di satu sisi **null** masih diperlukan dalam beberapa kondisi misalnya seperti adanya beberapa variable yang memiliki potensi untuk **null** atau hanya sekedar untuk pemanis ketika terjadi kesalahan.

Kelihatannya aneh jika **null** digunakan sebagai pemanis, tapi apa boleh buat ketika saya ingin mengambil data di suatu endpoint dan ternyata datanya tidak ada menggunakan exception terkadang juga mempersulit keadaan sehingga **null** adalah jalan tengah yang mungkin terkadang buruk di masa depan. Pada dart 2.12 diperkenalkan salah satu fitur bernama **null safety** yang memaksa para pengembang untuk lebih care lagi dengan sesuatu yang bersifat null, meskipun hal itu bisa dilupakan tapi kadang kala **null** dapat membuat sebuah fitur hancur dalam seketika.

## Konsep Null Safety
Jika kita melirik dari cara kerja **null safety** sebenarnya cara kerjanya sangat sederhana, yaitu runtime dari dart akan melakukan validasi terhadap variable yang berpotensi untuk menciptakan value null. Ketika variable tersebut memiliki potensi untuk menciptakan null maka alat analisis dart akan menampilkan pesan kesalahan baik dari IDE atau langsung pada aplikasi ketika dalam fase development.

````````````
int value;
print(value.toString());
````````````

Pada dart versi dibawah 2.12 penggunaan kode diatas tidak akan menimbulkan pesan kesalahan karena tidak terdapat fitur **null safety** sehingga ketika dijalankan maka variable tersebut akan tetap ditampilkan di console.
![alt images](/ias/posts/Screenshot%20from%202021-04-25%2013-27-09.png)
Namun untuk dart versi 2.12 penggunaan kode diatas akan menimbulkan pesan kesalahan karena variable value tidak berisikan nilai sehingga variable tersebut dianggap berpotensi mengandung **null**.
![alt images](/ias/posts/Screenshot-from-2021-04-25-13-26-54.png)

Jika berdasarkan contoh tersebut rasanya itu bukanlah sebuah masalah, namun ketika ini masuk ke model lain seperti OOP ataupun hanya sebatas sebuah function ini mungkin membuat kalian akan sedikit kesulitan jika terjadi masalah pada fase production. Fitur ini tidak secara polos dihadirkan tanpa membawa solusi karena pada kenyataannya saya sendiri masih membutuhkan null untuk suatu keadaan, baik itu untuk mendeteksi variable tersebut tidak bernilai karena memang memiliki kemungkinan untuk tidak memiliki nilai dan hal tertentu.

### Penambahan Nullable Types
Jika kalian memiliki variable yang dimana variable tersebut memiliki kemungkinan untuk tidak memiliki nilai atau **null**, dart memiliki sebuah fitur yang memungkinkan kalian untuk melakukan itu.

Nullable types merupakan sebuah fitur yang digunakan untuk menandai sebuah variable yang memiliki kemungkinan untuk memiliki value **null**, penggunaannya cukup dengan menambahkan **?** setelah tipedata variable dan **!** ketika memanggil variable tersebut.

![alt images](/ias/posts/Screenshot%20from%202021-04-26%2012-01-56.png)

### Penambahan Late Variables
Late variable merupakan sebuah flag variable yang memungkinkan sebuah variable untuk di assign atau di isi setelah dibutuhkan atau dalam hal lain kalian dapat mengisi variable tersebut diluar constructor. Hal ini dimungkinkan ketika ada sebuah kebutuhan yang mengharuskan beberapa pengembang untuk menjalankan suatu kondisi yang berbeda dari constructor maka kalian perlu menginisialisasi suatu data baru ke dalam method lain, sebagai contohnya kalian dapat lihat kode berikut.
![alt images](/ias/posts/Screenshot%20from%202021-04-29%2017-10-25.png)

## Melakukan Migrasi
Melakukan migrasi pada flutter 2.0 ke null safety sebenarnya tidak memerlukan effort yang tinggi, hanya saja gaya penulisan yang tidak dalam kriteria null safety akan menyebabkan banyak kode yang akan di refactor dan mungkin saja kalian hanya merefactor baris kode pada bagian mendefinisian variable ataupun pada percabangan saat memuat sebuah data dari API endpoint atau sejenisnya.

### Memeriksa Library Yang Mendukung Null Safety
Sebelum melangkah ke project yang kalian migrasikan, saya menyarankan untuk memeriksa project kalian masing - masing sebelum melakukan migrasi ke null safety jika kalian menggunakan library pihak ketiga, memang ini adalah langkah awal yang harus kalian lakukan untuk mengeceknya kalian hanya perlu menggunakan flutter versi terbaru dan mengeceknya dengan command **dart pub outdated --mode=null-safety**.

Ada tool lain juga seperti migration tool dengan menggunakan command **dart migrate** hanya saja tool tersebut terlalu cepat dan over preddiction ketika ingin migrasi ke null safety, jadi saya lebih menyarankan untuk mengupdate library daripada menggunakan migration tool.

### Mengganti Dart SDK ke 2.12
Untuk memulai menggunakan null safety kalian dapat mengganti versi dart SDK ke versi 2.12, setiap project baru yang dibuat menggunakan flutter versi 2.0 masih menggunakan dart SDK 2.10 karena fitur null safety belum diterapkan secara default. Oleh karena itu buka pubspec.yaml dan ubah dart SDK version ke 2.12.

## Melihat Sedikit Keuntungan
Kalau kita melirik sedikit dengan fungsi dari null safety sebenarnya tidak benar - benar dimaksudkan untuk mengeliminasi kemungkinan sebuah variable untuk bernilai **null** akan tetapi penggunaa null safety diperuntukkan untuk kita agar lebih peduli dengan variable yang bernilai **null**, sedikit menyulitkan memang jika hal ini diterapkan akan tetapi ini membuat error handling yang terjadi karena **null** akan berkurang dan itupun tergantung dari bagaimana kita membuat project tersebut.

Beberapa hal lain yang memungkinkan sebagai keuntungan adalah mengurangi ukuran aplikasi pada flutter, meskipun saya sendiri cenderung kurang memahami di bagian mana yang dipangkas akan tetapi kalau di lihat dari cara kerja memang dalam kondisi tertentu ada beberapa baris kode yang tidak diperlukan dan ada juga yang malah makin bertambah.

![alt images](/ias/posts/null-safety-comparison.jpg)

Pada gambar berikut saya melampirkan terdapat perbedaan yang lumayan terasa ketika tidak menggunakan null safety pada dart SDK 2.10 dengan dart SDK 2.12. Perbedaan 1 MB pada appbundle mungkin tidak begitu terasa hanya saja dalam keadaan tertentu beberapa pengembang sangat menyukai ini meskipun saya sendiri tidak tahu benefitnya ada dimana.

