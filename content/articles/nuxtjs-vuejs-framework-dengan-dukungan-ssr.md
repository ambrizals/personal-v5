---
title: NuxtJS - VueJS Framework Dengan Dukungan SSR
description: >-
  Sebelum saya memutuskan untuk memperbarui website pribadi yang saya miliki
  saat ini, saya sempat berpikir bagaimana cara membuat sebuah website dengan
date: '2019-08-12T13:53:25.000Z'
updatedAt: '2024-05-10T07:46:48.000Z'
cover: article-1565675119.webp
thumbnail: article-1565675119.png
published: true
---
Sebelum saya memutuskan untuk memperbarui website pribadi yang saya miliki saat ini, saya sempat berpikir bagaimana cara membuat sebuah website dengan model SPA (_Single Page Application_) namun memiliki kualitas SEO (_Search Engine Optimization_) yang bagus. Saya mulai belajar untuk menggunakan bahasa pemrograman _javascript_ untuk membuat hal tersebut dapat direalisasikan, hanya saja saya masih menggunakan bahasa pemrograman lain untuk menjalankan fungsi - fungsi _backend_ yang tidak dapat dilakukan saat ini karena masih kurangnya pengetahuan saya menggunakan _javascript_.

Mungkin jika anda sudah memahami cara menggunakan _library jquery_ pada pembuatan website, ya sedikit tidaknya masih sama hanya saja dengan cara yang sudah pasti sangat berbeda. Saya memutuskan untuk mulai mencari _library_ atau _framework_ ya karena sejujurnya saya masih bingung apakah reactjs dan vuejs itu adalah sebuah _library_ atau _framework_ hingga pada akhirnya saya memilih vuejs untuk _library javascript_ pertama yang saya pelajari, untuk reactjs sebenarnya saya juga paham namun sayangnya saya lebih cepat memahami vuejs ketimbang reactjs.

Pembuatan website ini dimulai dengan menggunakan vuejs, bermodalkan dokumentasi yang disediakan saya dapat mengerjakannya selama 3 hari dan pastinya saya memiliki masalah yang cukup serius untuk melakukan _deploy_ ke web hosting. VueJS pada dasarnya bekerja pada satu halaman tanpa berpindah - pindah ke halaman lainnya, namun setelah saya coba ternyata hasil _production_ yang telah dibuat tidak bisa berjalan secara sempurna dimana saya membutuhkan _permanent link_ dan pengujian yang saya terima pada pagespeed insight berupa halaman kosong.

Pada saat itu saya baru mengenali istilah _server side rendering_ dan _client side rendering,_ dual hal yang sangat berbeda dimana _server side rendering_ memiliki cara kerja **langsung mencetak halaman pada** _**server**_ **dan setelah pencetakan halaman selesai maka browser akan menerimanya** sedangkan _client side rendering_ memiliki cara kerja **mencetak halaman pada _browser_ berdasarkan kerangka HTML yang telah diterima dari _server_**. Memang hal ini bukanlah sebuah masalah jika anda ingin membuat sebuah aplikasi desktop berbasis website namun untuk beberapa website yang menerapkan sistem _pre - rendering_ menggabungkan konsep _single page application_ dengan _multiple page application_ untuk kebutuhan SEO adalah hal yang lumayan buruk. Karena saya menggunakan vuejs dalam membuat situs baru ini maka saya berselancar mencari sesuatu di mesin pencari dan menemukan satu _framework_ yang dapat digunakan untuk membuat website dengan sistem _prerendering_ dan mendukung vuejs.

NuxtJS
------

Jika pada reactjs ada nextjs maka pada vuejs terdapat nuxtjs, nuxtjs sendiri merupakan sebuah _framework_ berbasis vuejs yang bisa kita gunakan untuk membuat sebuah website berbasis _single page application, progressive web apps, desktop application, universal application_ dan lain sebagainya yang berhubungan dengan vuejs. Nuxtjs juga menggunakan _library_ pendukung seperti _vue router, vuex, vue server rendered_ dan _vue meta_. Dengan begitu anda tidak perlu lagi memasang _library_ tersebut karena telah terpasang secara _default_, hal unik lainnya yaitu nuxtjs juga menyediakan _starter pack_ dan _module_ pendukung yang dibuat oleh komunitas untuk mendukung proses pengembangan nuxtjs.

Untuk melihat _starter pack_ dan _module_ tersebut anda bisa melihatnya pada halaman [github](https://github.com/nuxt-community).

Memulai dengan NuxtJS
---------------------

Untuk memulai dengan NuxtJS ada beberapa hal yang mungkin anda butuhkan yaitu :

1.  NPM (_Node Packages Manager_) atau Yarn
2.  _Server Side Framework_ (Dibutuhkan jika menggunakan mode _universal_)
3.  _UI Framework (Optional)_
4.  _Testing Framework (Optional)_

Beberapa _library_ lain yang mungkin anda butuhkan seperti _axios, moment_ atau _nuxt-sitemap_ dapat anda tambahkan menggunakan _packages manager_ yang anda gunakan dan melakukan konfigurasi pada file nuxt.config.js

NuxtJS tidak dapat berjalan sepenuhnya tanpa _server side framework_ seperti expressjs, koajs ataupun adonisjs pada mode _universal_ atau _prerendering_, pastikan anda telah menginstallnya pada project yang anda kerjakan dan baca dokumentasi atau gunakan _starter pack_ yang terdapat pada halaman [github](https://github.com/nuxt-community).

Struktur Direktori
------------------

Untuk mempercepat pengembangan aplikasi nuxtjs, disediakan direktori yang memiliki fungsi - fungsi yang berbeda adapun struktur direktorinya adalah sebagai berikut :

### Assets

Direktori assets merupakan direktori yang digunakan untuk menyimpan seluruh hal yang berkaitan dengan _user interface_, pada direktori ini tidak hanya berisikan CSS (_Cescading Style Sheet_) namun juga dapat berisikan gambar.  

### Components

Direktori components merupakan direktori yang digunakan untuk menyimpan komponen - komponen halaman, komponen halaman pada direktori ini akan digunakan kembali pada file - file yang terdapat pada direktori _pages_. Pada direktori ini aksi _sync_ dan _async_ tidak dapat dijalankan.

### Layouts

Direktori layouts merupakan direktori yang digunakan untuk membuat sebuah _layout_ pada sebuah halaman, sama halnya dengan direktori _components_ direktori ini juga digunakan pada file - file yang terdapat pada direktori _pages_.

### Middleware

Direktori middleware merupakan direktori yang digunakan untuk membuat sebuah aturan atau fungsi yang dijalankan sebelum sebuah halaman ataupun layout di render pada sisi _server. Middleware_ dapat digunakan secara _global_ pada file nuxt.config.js ataupun secara individu pada file - file yang terdapat pada direktori _pages_.

### Pages

Direktori pages merupakan direktori yang digunakan untuk membuat sebuah halaman, pada direktori ini _sync_ dan _async_ dapat digunakan sehingga anda dapat melakukan pengambilan data terlebih dahulu melalui API yang disediakan dengan bantuan axios atau lainnya sebelum melakukan rendering. Direktori ini juga berfungsi secara otomatis dalam membuat sebuah _routing_, sehingga anda tidak perlu lagi membuat file _routing_ secara terpisah.

NuxtJS menggunakan nama file atau direktori sebagai _path_ _routing_ untuk melihat cara kerja _routing_ pada nuxtjs anda perlu melihat dokumentasi : https://nuxtjs.org/guide/routing

### Plugin

Direktori plugin merupakan direktori yang digunakan untuk memanggil sebuah _packages_ ataupun membuat sebuah fungsi custom sebelum fungsi Vue.JS dijalankan.

### Static

Direktori static merupakan direktori yang digunakan untuk menyimpan file - file yang bersifat statis, direktori ini dapat ditempatkan file - file seperti robots.txt, file verifikasi kepemilikan website, favicon dan lain sebagainya.

### Store

Direktori store merupakan direktori yang digunakan untuk menggunakan vuex, secara _default_ direktori ini tidak akan digunakan namun anda dapat menggunakannya dengan membuat file dengan nama index.js

Performance NuxtJS
------------------

Membuat website dengan nuxtjs atau kasarnya membuat website dengan konsep _pre-rendering_ untuk pertama kali tidak boleh dibandingkan dengan website yang menggunakan konsep _server rendering,_ karena jenisnya yang berbeda atau tidak _apple to apple._ Tapi jika ditanya apakah ada peningkatan setelah melakukan migrasi dari menggunakan website dengan _server side rendering_ dengan _pre-rendering_ yaitu ada, peningkatannya berbanding lurus dengan konten yang disajikan dan saya sendiri sangat senang bisa menggunakan nuxtjs.

![](https://lh3.googleusercontent.com/Z3xOVM5yrsoKgO8De3q5UFABK1Yw6KNzu3ovlEN1uGBpGZIU9LCuTZvZmi3awTqJ-RJ0Q8YZwLUfle0smXXUWFVSCIAhyRW4Em0MPXVU58HAKWlTztyzrm_pKPQyyOjFrOpnQnfkWWNyAZno0ZH6_qGEmCAgM67JjdiN_FFK3kjqhlHkQOSvy_qz83AzrmEQ1oYOSX6lYHBXhZqX_urHt5JG3rMQWPRs-J_dfkHLSuEke2eJS26mk0oeFV9qVH_Trwb7Q1gFS_lFe4w76Mr_6JDkbTutz9mjh4hkhWtgUg3mty4l_gXtDQ574IP8fyYttAy5rCDvK2kMsehTB4FDefYzNF8EvQbNGP1EpzjNDruUf6fgiBbK3nOLjTsHPSBSZkbG60C9kvfl5heKd02LYhINhRNxPQiy_3dmxx1UAqqur5YkfQxMb-Q3gVlJKJRz0s-WEjwUbluneMD2LH6Xs-9Funhnuz6O30skILlCv7Xj4Y-5lEJW5vekouxtrsHUN1bGiU1DFtS8l3vZmODXFRJYmuFLbajjJY921McDxLUG7F7aW0dB_gkg4062frBUiHYO8a7sje1icdsvuE-b-TkuA0fbCfboiwl5Gy-NVLrcLisDG1ulYJEljZ3O3Zd1jccW-z0zDgfdcuhOrprixkmlEyUWgMg=w1112-h625-no)Kesimpulan
--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

Untuk siapapun yang ingin melakukan migrasi dari website berbasis _server side rendering_ ke website berbasis _pre-rendering,_ nuxtjs merupakan salah satu pilihan yang tepat untuk anda yang baru saja memahami penggunaan vuejs dan memiliki sedikit _skill_ pada bahasa pemrograman _javascript_.

Sumber :   
[Google Developer](https://developers.google.com/web/updates/2019/02/rendering-on-the-web)  
[NuxtJS Guide](https://nuxtjs.org/guide)  
[NuxtJS Directory Guide](https://nuxtjs.org/guide/directory-structure)
