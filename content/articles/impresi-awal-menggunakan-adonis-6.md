---
title: Impresi Awal Menggunakan Adonis 6
description: >-
  Adonis JS merupakan framework Node JS telah merilis versi terbarunya dengan
  peningkatan signifikan dan memaksimalkan typescript.
date: '2024-06-11T09:06:44.000Z'
updatedAt: '2024-06-11T09:29:26.000Z'
published: false
---
Dahulu sekali saya ingin membuat sebuah tutorial set mengenai Adonis JS pada versi 4 nya, namun karena waktu saya habis karena adanya pekerjaan maka saya lupa untuk melanjutkannya. Adonis JS sendiri semakin lama semakin perkembang bahkan framework ini bisa dijadikan sarana migrasi dari framework Laravel berbasis PHP.

Pada Adonis versi 5 kemarin peningkatan yang ditawarkan bisa dikatakan tidak terlalu major, hanya sebatas rewrite dari javascript ke typescript sehingga fitur - fitur yang ditawarkan pun masih serupa dengan versi 4 bahkan kita masih dengan mudah melakukan migrasi dari versi 4 ke versi 5.

## Kenapa Versi 6 Dirilis ?
Adonis JS 6 dirilis ternyata memiliki sebuah alasan, kalian bisa melihatnya pada [thread diskusi ini](https://github.com/orgs/adonisjs/discussions/4184) namun secara garis besar ada beberapa poin yang menyebabkan versi 6 ini harus dirilis.

### Node JS Requirement
Pada saat itu adonis versi 5 dirilis berdasarkan versi LTS pada proyek NodeJS, karena beberapa fitur baru yang terdapat pada NodeJS ingin dihadirkan pada framework ini maka penulis framework mau tidak mau harus mengupgrade minimum requirement versi NodeJS.

Jika kalian masih menggunakan NodeJS dibawah 20 (LTS) maka kemungkinan besar kalian harus upgrade terlebih dahulu atau menggunakan sebuah tools untuk memanage versi NodeJS kalian seperti misalnya [NVM](https://github.com/nvm-sh/nvm) atau [Volta](https://volta.sh/).

### Pindah Ke ESM (EcmaScript Module)
Salah satu alasan kenapa adonis perlu upgrade versi NodeJS adalah perpindahan ekosistem dari CJS ke ESM, satu hal yang perlu kalian ketahui setelah NodeJS versi 16 kalian tidak bisa lagi menggunakan ESM dan CJS dalam satu project sehingga beberapa library atau package pihak ketiga harus menentukan apakah mereka berjalan di CJS atau berjalan di ESM.

Jadi setelah versi terbaru adonis telah rilis maka framework ini akan dapat menggunakan beberapa fitur yang ada di ESM seperti Top-Level Awaited Statement dan NodeJS subpath import

> Referensi : https://redfin.engineering/node-modules-at-war-why-commonjs-and-es-modules-cant-get-along-9617135eeca1

## Melakukan Migrasi Ke Versi 6
Sebelum kalian berpikir untuk melakukan migrasi ke versi 6 ada beberapa hal yang perlu kalian perhatikan agar proses migrasi ini bisa berjalan dengan mulus dan lancar.

### Penggunaan Package Pihak Ketiga
Karena requirement versi NodeJS meningkat kalian perlu melakukan review satu per satu terhadap package yang digunakan pada project kalian, ada beberapa package yang tidak secara langsung mendukung NodeJS versi 20. Selain itu beberapa package official dari AdonisJS juga tidak tersedia pada versi terbaru, jadi kemungkinan besar kalian akan menunggunya sampai benar - benar compatible dengan versi 6.

> Setiap package yang terdaftar pada NPM memiliki spesifikasi requirement NodeJS yang digunakan, kalian bisa cek hal tersebut di dokumentasi atau langsung pada file package.json

### Menggunakan Upgrade Toolkit
Karena perubahannya major maka adonis js menyediakan toolkit yang bisa kalian gunakan untuk melakukan migrasi, kalian bisa melihat dokumentasinya melalui [tautan berikut.](https://v6-migration.adonisjs.com/guides/upgrade-kit)

### Periksa Kode Yang Tidak Compatible Dengan ESM
Karena pada versi 6 nanti kalian hanya akan menggunakan ESM, maka cek kembali perintah baris kode yang kalian gunakan saat mendevelop aplikasi semisal contohnya seperti berikut.

```ts [auth.ts]
import Route from '@ioc:Adonis/Core/Route'

Route.group(() => {
  require('./v1')
}).prefix('/auth')
```

Satu hal yang perlu kalian ketahui `require` tidak dapat digunakan pada ESM sehingga kalian perlu menggantinya dengan `import`, meskipun begitu kalian juga tidak bisa langsung menggantinya sehingga pada kasus seperti ini kalian harus bisa beradaptasi dengan gaya ESM.

```ts [auth.ts]
import router from '@adonisjs/core/services/router'

router
  .get('/haha', () => {
    return 'ok'
  })
  .prefix('v1/auth')
```
```ts [routes.ts]
import('#routers/auth')
```
> Contoh diatas merupakan cara melakukan deklarasi routing pada Adonis JS diluar file routes.ts, sehingga kode deklarasi routing tidak terdaftar di satu tempat.

> Referensi terkait CJS vs ESM : https://webreflection.medium.com/cjs-vs-esm-5f8b90a4511a
