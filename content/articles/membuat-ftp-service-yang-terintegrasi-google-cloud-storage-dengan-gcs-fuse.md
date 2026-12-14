---
title: Membuat FTP Service Yang Terintegrasi Google Cloud Storage Dengan GCS Fuse
description: >-
  Membuat FTP Service yang terintegrasi dengan Google Cloud Storage dengan
  menggunakan GCS Fuse sehingga dapat mengatur isi Bucket yang ada di dalamnya.
date: '2024-06-28T05:42:59.000Z'
updatedAt: '2024-07-01T11:29:58.000Z'
cover: Group 1 (1).png
thumbnail: Group 1 (1).png
published: true
---
FTP Service biasanya terkait dengan sebuah layanan yang biasa digunakan untuk menyimpan file pada layanan cloud dengan protokol FTP, tidak jarang juga FTP ini sering digunakan pada beberapa program - program. Jika mengacu dengan teknologi hari ini penggunaan HTTP juga bisa digunakan secara utuh untuk mengunduh file, hanya saja FTP justru lebih terfokus pada manajemen file antar komputer.

> An FTP server is computer software consisting of one or more programs that can execute commands given by remote client such as receiving, sending, deleting files, creating or removing directories, etc. [Wikipedia](https://en.wikipedia.org/wiki/FTP_server)

Kebetulan pada waktu ini saya kedapatan sebuah tugas dari perusahaan untuk membuat sebuah FTP Service untuk kebutuhan perpindahan file, secara umum kita bisa lakukan ini dengan sangat mudah namun ternyata terdapat kebutuhan khusus agar dapat terintegrasi dengan sebuah layanan storage milik Google sehingga file - file tersebut diletakkan pada sebuah bucket.

## Tidak bisa dilakukan dengan Docker
Sebelum kita lebih lanjut saya pernah mencoba untuk membuat docker imagenya sehingga kita tidak perlu lagi melakukan konfigurasi yang ribet jika ingin dipasang di virtual machine lain, tapi sayangnya hal ini agak sedikit susah dilakukan karena Cloud Storage harus di mount ke dalam sistem operasi.

Selain itu kita juga tidak bisa menggunakan service FTP dari docker image yang telah tersedia, karena kebanyakan dari docker image yang disediakan semua image tersebut tidak dapat melakukan mounting volume ke direktori yang sudah ada isinya. Hal ini sungguh masuk akal karena FTP service seperti vsftpd membutuhkan system user tersendiri dan hanya user tersebut yang dapat mengakses file - file yang dimilikinya.

## Hal - Hal Yang Dipersiapkan
Jika kalian ingin membuat sebuah FTP Service yang terintegrasi dengan Google Cloud Storage, maka ada beberapa yang harus dipersiapkan seperti : 

1. Compute Engine / Virtual Machine
2. Google Cloud Storage
3. Service Account

Virtual machine yang digunakan bisa beraneka ragam, namun jika kalian menggunakan Google Cloud Platform maka integrasi akan menjadi seamless karena pengaturan permission bisa dilakukan secara langsung.

## Pasang FTP Service
Pertama kalian perlu menambahkan FTP Service pada virtual machine, kalian dapat menggunakan FTP Service apapun tergantung dengan apa yang kalian pernah gunakan. Sebagai saran kalian dapat menggunakan VSFTPD karena tersedia diberbagai distro server linux mulai dari debian dan redhat.

```bash
sudo apt install vsftpd
```
### Konfigurasi User Untuk FTP
Hampir seluruh FTP Service termasuk VSFTPD menggunakan system user sebagai credentials untuk mengakses FTP, hal yang perlu diketahui adalah kalian perlu membedakan antara akses root dan akses user pada virtual machine karena kesalahan credentials mungkin bisa berakibat fatal.

```bash
useradd <user_name> ## Untuk tambah user
passwd <user_name> ## Untuk memberikan password pada user
```

Setelah kalian menambahkan user credentials pada sistem operasi, kalian perlu melakukan konfigurasi pada FTP service.

#### Konfigurasi Satu Direktori
Konfigurasi ini digunakan untuk membuat seluruh user untuk mengelola pada satu direktori yang sama, secara umum VSFTPD dapat di konfigurasi untuk setiap user memiliki direktorinya masing - masing.

```ini [/etc/vsftpd.conf]
listen=NO
listen_ipv6=YES
anonymous_enable=NO
local_enable=YES
write_enable=YES
local_umask=022
dirmessage_enable=YES
use_localtime=YES
xferlog_enable=YES
connect_from_port_20=YES
chroot_local_user=YES
secure_chroot_dir=/var/run/vsftpd/empty
pam_service_name=vsftpd
force_dot_files=YES
user_sub_token=$USER
allow_writeable_chroot=YES
local_root=/mnt/bucket
pasv_enable=NO
pasv_min_port=50100
pasv_max_port=50500

```
**Keterangan Konfigurasi**
1. **pasv_enable** digunakan untuk mengaktifkan passive port berdasarkan konfigurasi setelahnya seperti **pasv_min_port** dan **pasv_max_port**
2. **pasv_min_port** digunakan untuk mendeklarasikan port minimal yang dibuka, jadi passive port akan dapat digunakan dari **50100**.
3. **pasv_max_port** digunakan untuk mendeklarasikan port maximal yang dibuka, jadi passive port hanya dapat digunakan sampai port **50500**

#### Konfigurasi Multi Direktori
Konfigurasi ini digunakan untuk melakukan set multi direktori berdasarkan user yang digunakan, sebelum konfigurasi di set pastikan direktori home dari masing - masing user telah dibuat.

```ini [/etc/vsftpd.conf]
listen=NO
listen_ipv6=YES
anonymous_enable=NO
local_enable=YES
write_enable=YES
local_umask=022
dirmessage_enable=YES
use_localtime=YES
xferlog_enable=YES
connect_from_port_20=YES
chroot_local_user=YES
secure_chroot_dir=/var/run/vsftpd/empty
pam_service_name=vsftpd
force_dot_files=YES
user_sub_token=$USER
allow_writeable_chroot=YES
local_root=/home/$USER
pasv_enable=NO
pasv_min_port=50100
pasv_max_port=50500
```
### Persiapan FTP Untuk GCS Fuse
Sebelum kalian memasang GCS Fuse pada virtual machine, pastikan kalian memiliki satu bucket pada satu direktori FTP. Hal yang perlu kalian ketahui adalah satu bucket tidak dapat digunakan oleh user lain ketika ingin di integrasikan dengan FTP, hal ini karena saat melakukan mount bucket ke sebuah direktori kalian perlu melakukan assign ke user id yang terdaftar di system.

```bash
drwxr-xr-x  3 root      root      4096 Jun 12 16:49 .
drwxr-xr-x 18 root      root      4096 Jun 12 17:52 ..
drwxr-xr-x  1 ambrizals ambrizals    0 Jun 12 17:52 bucket

```

> Referensi FTP Service : [How To Install an FTP Server on CentOS 7 With VSFTPD](https://phoenixnap.com/kb/how-to-setup-ftp-server-install-vsftpd-centos-7)

## Instalasi GCS Fuse
Setelah kalian menginstall FTP Service pada virtual machine, maka langkah selanjutnya adalah memasang GCS Fuse. Pemasangan GCS Fuse pada virtual machine tidak akan dipungut biaya, jadi kalian hanya membutuhkan cloud storage pada Google Cloud Platform.

> Konfigurasi cloud bucket tidak mempengaruhi penggunaan GCS Fuse, namun pastikan hak akses dari sebuah compute engine atau service account telah diberikan.

```bash
export GCSFUSE_REPO=gcsfuse-`lsb_release -c -s`

echo "deb [signed-by=/usr/share/keyrings/cloud.google.asc] \
https://packages.cloud.google.com/apt $GCSFUSE_REPO main" | sudo tee /etc/apt/sources.list.d/gcsfuse.list

curl https://packages.cloud.google.com/apt/doc/apt-key.gpg | sudo tee /usr/share/keyrings/cloud.google.asc

sudo apt-get update
sudo apt-get install gcsfuse

```
> Untuk dokumentasi lebih lanjut silakan baca dokumentasi [instalasi GCS Fuse](https://cloud.google.com/storage/docs/gcsfuse-install?hl=id)

### Persiapan Ijin Service Account
Jika kalian ingin menerapkan security yang kuat terkadang kita perlu menambahkan service account lebih dari satu dan sesuai dengan kebutuhannya, hal ini biasa dilakukan untuk mencegah kebocoran data dari satu sumber sehingga dapat meminimalisir kebocoran data.

Untuk menggunakan GCS Fuse untuk kebutuhan integrasi FTP Service setidaknya kalian service account yang digunakan harus memiliki permission sebagai berikut :

1. Storage Object Admin (Untuk Read/Write & Ambil Direktori)
2. Storage Object Viewer (Untuk Read File)

> Gunakan permission yang sesuai dengan kebutuhan FTP Service jika ingin memproteksi FTP Service dengan baik.

> Jika kalian menggunakan Compute Engine maka kalian bisa bisa langsung mengatur permission pada konfigurasi compute engine yang bersangkutan, hal ini juga bisa meminimalisir pembuatan key baru.

### Melakukan Mounting Menggunakan GCS Fuse CLI
Untuk melakukan mounting dengan menggunakan GCS Fuse dengan CLI, kalian dapat menggunakan command berikut.
```bash
gcsfuse --implicit-dirs --key-file cred-gcsfuse.json -o rw,_netdev,allow_other,uid=1001,gid=1001 bucket-name dest/dir
```
1. Flag `--implicit-dirs` digunakan untuk melakukan mount langsung ke target direktori
2. Flag `--key-file` digunakan untuk melakukan authorization pada Google Cloud Bucket, jika kalian melakukan konfigurasi pada Compute Engine atau environmentnya tersedia maka hal ini tidak perlu ditambahkan.
3. Flag `-o` digunakan untuk menambahkan option terkait pengaturan pada level sistem operasi, untuk lengkapnya kalian dapat membaca [dokumentasi linux berikut.](https://man7.org/linux/man-pages/man8/mount.fuse3.8.html)
4. Contoh option linux diatas digunakan untuk mengaktifkan permission read and write `rw`, membuat bucket yang di mount tersedia di seluruh jaringan VM `_netdev`, memperbolehkan user lain untuk memanage `allow_other`, serta memberikan kepemilikan pada direktori berdasarkan id user `uid` dan id grup `gid`.
5. `bucket-name` merupakan nama bucket dari cloud storage yang telah dibuat.
6. `dest/dir` merupakan target direktori yang digunakan untuk melakukan mount antara cloud storage dan virtual machine (compute engine)

### Melakukan Mounting Pada Sistem Operasi
Mounting cloud storage pada virtual machine menggunakan GCSFuse CLI terkadang akan otomatis terunmount ketika virtual machine di reboot, jika kalian ingin integrasi ini secara otomatis terjadi ketika sistem operasi di booting atau virtual machine telah menyala maka rekomendasi saya adalah menggunakan file `etc/fstab` untuk melakukan mounting.

```ini [/etc/fstab]
bucket-name /dest/dir gcsfuse rw,_netdev,allow_other,implicit-dirs,uid=1001,gid=1001,key_file=/home/user/cred.json
```
Options yang tersedia ketika menggunakan opsi ini sama dengan penggunaan CLI.

## Pengujian
Jika kalian penasaran dengan bagaimana hasilnya, maka kalian bisa coba lihat di video berikut.
<iframe width="100%" height="315" src="https://www.youtube.com/embed/CPSy8PUWfS4?si=Fla15QaBnDmHJbhR" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

## Kesimpulan
Jika kalian sebuah kebutuhan untuk menggunakan FTP Service untuk memanage Google Cloud Bucket secara langsung, kemungkinan kalian dapat menggunakan cara ini. Meskipun begitu ada juga beberapa alternatif berbayar seperti menggunakan [FileMage](https://www.filemage.io/) yang bisa dikatakan lebih fleksibel, karena FileMage berbayar maka kalian bisa mempertimbangkan hal ini.

> Atribusi Asset Ikon Untuk Cover [Flat Icon](https://www.flaticon.com/free-icons/ftp)
