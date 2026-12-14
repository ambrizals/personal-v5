---
title: Cara menyembunyikan WP Admin Menu pada Wordpress
description: >-
  Dalam beberapa kasus pembuatan situs menggunakan platform Wordpress, mungkin
  ada saja yang beranggapan bahwa WP Admin Menu yang biasanya ada diatas ha
date: '2019-07-29T01:32:33.000Z'
updatedAt: '2024-05-10T07:46:48.000Z'
cover: default_cover.webp
published: true
---
Dalam beberapa kasus pembuatan situs menggunakan platform Wordpress, mungkin ada saja yang beranggapan bahwa WP Admin Menu yang biasanya ada diatas halaman dengan warna default hitam itu mengganggu. namun ada beberapa orang yang mengatakan bahwa itu sangat membantu dalam berbagai hal, seperti mengedit post secara cepat dan mengubah profile.

Namun disini bagaimana cara menyembunyikan WP Admin Menu pada Wordpress ?, pertanyaan ini mungkin akan dilontarkan pada situs Wordpress yang menggunakan konsep UGC ataupun ada orang yang tidak ingin halaman backendnya tidak mau diakses oleh orang lain.

Berikut adalah cara bagaimana cara menyembunyikan WP Admin Menu pada Wordpress tanpa menggunakan plugins sedikitpun.

Cara Pertama
------------

Cari file functions.php atau custom-functions.php (tergantung dari template yang digunakan) lalu masukan code ini pada bagian manapun.

````````````javascript
if (!function\_exists('df\_disable\_admin\_bar')) {
    function df\_disable\_admin\_bar() {        
        // for the admin page
        remove\_action('admin\_footer', 'wp\_admin\_bar\_render', 1000);
        // for the front-end
        remove\_action('wp\_footer', 'wp\_admin\_bar\_render', 1000);
        
        // css override for the admin page
        function remove\_admin\_bar\_style\_backend() { 
            echo '';
        }     
        add\_filter('admin\_head','remove\_admin\_bar\_style\_backend');
        
        // css override for the frontend
        function remove\_admin\_bar\_style\_frontend() {
            echo '';
        }
        add\_filter('wp\_head','remove\_admin\_bar\_style\_frontend', 99);
    }
}
add\_action('init','df\_disable\_admin\_bar');
````````````

Pastikan kalian tidak menaruhnya di dalam code lainnya.

Cara Kedua
----------

Pejamkan mata anda dan berharap bahwa hal ini akan terwujud, setelah itu klik save pada editor FTP atau penyunting tema kalian lalu lihat hasilnya pada halaman front end (halaman depan).

Bagaimana sudah berhasil atau belum ?.
