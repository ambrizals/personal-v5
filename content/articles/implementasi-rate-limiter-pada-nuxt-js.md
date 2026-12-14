---
title: Implementasi Rate Limiter Pada Nuxt JS
description: >-
  Melakukan implementasi rate limiter pada Nuxt JS untuk membatasi akses API
  yang dilakukan oleh user
date: '2024-08-28T03:56:42.000Z'
updatedAt: '2024-09-13T04:26:15.000Z'
cover: rate-limiter.png
thumbnail: rate-limiter.png
published: true
---
Rate limiter atau bisa kita sebut sebagai fungsi yang digunakan untuk membatasi user untuk mengakses sebuah API untuk mencegah terjadinya penyalahgunaan atau brute force pada endpoint tertentu, rate limiter secara implementasi biasanya diterapkan pada API yang diakses secara berbayar dengan subscription ataupun memproteksi API yang menggunakan **POST** method. Rate limiter merupakan sebuah fungsi yang wajib digunakan oleh aplikasi dalam halnya seperti :

1. Memproteksi API Login ketika user secara terus menerus salah memasukkan password
2. Mencegah terjadinya SPAM submission pada form - form yang sifatnya public
3. Mencegah terjadinya brute force pada API tertentu
4. Dan lain sebagainya

Secara proses rate limiter setidaknya membutuhkan lima parameter yang digunakan untuk melakukan validasi diantaranya seperti :

1. Identity (IP, User ID, etc)
2. Occurrences (Jumlah Kejadian)
3. Objection
4. Limit

Ke empat parameter tersebut yang nantinya digunakan oleh sistem yang kita buat untuk menentukan apakah identity tersebut tidak lebih mengakses objection berdasarkan limit yang telah kita buat atau tidak, jika iya kemungkinan kita akan membuat aturan tambahan untuk identity tersebut untuk mereset occurrencesnya dengan menunggu 10 menit misalnya atau dengan melakukan transaksi pembayaran.

Sebagai contoh saya membuat sebuah rate limiter yang dimana setiap occurrences yang terdaftar memiliki tanggal expired dimana ketika occurrences tersebut expired maka akan digantikan dengan yang baru. Lalu ketika user tersebut telah mencapai limit maka user tidak bisa melakukan request ke API terkait sehingga untuk mengakses API tersebut user tersebut harus memiliki occurrences yang tidak lebih dari limit atau user tersebut adalah user baru.

![87ab12d0-c167-4d6a-8ad2-dcc5b065f97f.jpg](/ias/posts/87ab12d0-c167-4d6a-8ad2-dcc5b065f97f.jpg 'Contoh Proses Rate Limiter')

## Implementasi Pada Nuxt JS
Seperti yang kita tahu Nuxt JS merupakan sebuah fullstack framework yang bisa digunakan untuk membuat aplikasi web dengan basis VueJS sebagai UI dan nitro sebagai backendnya, sehingga untuk menerapkan rate limiter pada NuxtJS maka kita perlu untuk merubahnya pada sisi servernya.

!!! info Sekedar Informasi
Pada pembahasan kali ini saya akan mencoba melakukan implementasi rate limiter pada NuxtJS, kalian dapat menggunakannya pada environment yang lain seperti express js atau adonis misalnya namun kemungkinan kalian membutuhkan sedikit penyesuaian disana.

Harap juga di ingat bahwa tutorial ini **mewajibkan SSR pada project NuxtJS kalian** sehingga fungsi server dapat digunakan.
!!!

### Mempersiapkan Media Penyimpanan
Rate limiter tidak akan bekerja jika kita tidak menyimpan informasi aksesnya maka dari itu kita perlu mempersiapkan tempat dimana informasi - informasi yang dibutuhkan oleh rate limiter bisa digunakan untuk validasi, tempat penyimpanan informasi akses ini bisa kalian taruh di DBMS, Lokal Drive ataupun Memori.

!!! attention Perhatikan Pemilihan Lokasi Penyimpanan
Penempatan lokasi ini mungkin akan menyebabkan biaya penyimpanan bisa lebih mahal dari biaya penggunaan aplikasi, tempat penyimpanan memori adalah tempat penyimpanan paling mahal. Sebisa mungkin untuk mencoba untuk menyimpannya pada DBMS atau Drive Lokal, karena ini bisa menekan biaya berlebih namun jika sudah tidak memungkinkan kalian bisa menggunakan penyimpanan memori sebagian atau menggunakan penyimpanan memori secara penuh.
!!!

Pada NuxtJS terdapat sebuah composable function bernama `useStorage` yang bisa kita gunakan untuk menyimpan data dengan konsep **Key-Value** namun kita bisa sesuai tempat penyimpanannya bisa di local drive atau memori.

Baca Selengkapnya : [KV Storage Pada Nitro Server](https://nitro.unjs.io/guide/storage).

```ts [example.ts]
// Initialize Storage Location
const cacheStorage = useStorage('cache')

const indice = await cacheStorage.getItem<Type>('key-name') // It will return Type | null

await cacheStorage.setItem<Type>('key-name', {
  data: 1,
})

await cacheStorage.removeItem('key-name')

```
Dengan menggunakan cara diatas maka kita bisa menyimpan data `occurrences` untuk rate limiter untuk melakukan validasi apakah sebuah **identitas** dapat mengakses API terkait dengan mengecek berapa banyak akses yuang dilakukan dengan limit yang di dapat.

!!! attention Perlu diperhatikan !
Kita akan menggunakan KV Storage sebagai helper yang mengatur penyimpanan data pada lokal drive atau file system, karena KV Storage telah tersedia pada project Nuxt secara default sehingga kita tidak perlu melakukan setup.

!!!

### Menyiapkan Data Yang Dibutuhkan
Setelah selesai mempersiapkan letak penyimpanannya maka kita perlu mempersiapkan data yang akan digunakan oleh limiter untuk melakukan validasi tersebut, seperti yang kita tahu bahwa **identitas** dapat berupa IP Address maupun User ID dari aplikasi kalian. Namun dengan identitas berikut memiliki kelebihan dan kekurangannya masing - masing diantaranya :

1. **IP Address**: Biasanya ISP hanya menyediakan IP Public yang sifatnya dynamic dan bisa berganti - ganti ketika perangkat yang digunakan pernah terputus, ini terjadi karena ketersediaan IPv4 yang masih sedikit disamping jumlah perangkat yang sudah terlalu banyak.
2. **User ID**: Kita ibaratkan bahwa semua aplikasi memiliki identity ketika mengakses aplikasi, namun perlu diketahui bahwa User ID ini harus dibuat oleh kita sehingga kita mungkin akan tidak bisa melacak identitas mana yang mengakses aplikasi kita jika user id tidak tersedia.
3. **Machine ID**: Semua perangkat pasti memiliki identity baik berupa mac address dan sebagainya, hanya saja hal tersebut tidak bisa diakses langsung browser sehingga aplikasi kita akan membuatkan **machine id** ketika pengunjung mengakses aplikasi web atau aplikasi mobile saat pertama kali dan diletakkan pada cookie. Akan tetapi cara ini bisa dikembalikan menjadi keadaan semua dengan menghapus data aplikasi ataupun cookie pada browser, sedikit beresiko namun ini jelas membutuhkan keahlian IT yang dasar sehingga orang awam mungkin jarang mengetahui ini.

Anggap saja kita akan menggunakan IP Address untuk melakukan validasi atas request yang masuk kedalam API, sehingga kita bisa membentuk data identity seperti berikut.

```ts [limiterIndice.d.ts]
interface LimiterIndice {
  ip: string
  key: string
  limit: number
  expires_at: number
  occurrences: number
}

```
!!! info Penjelasan Type Yang Digunakan
Karena kita menggunakan IP sebagai identitas dan tidak ada jenis identitas yang lain maka IP di set sebagai `property` object, expires_at merupakan nilai milisecond yang di dapat dari method `getTime()` pada object `Date` pada javascript.
!!!

Sehingga jika kita menggunakan type tersebut maka kita bisa melakukan validasi dengan cara berikut.
```ts [limiter.ts]
async function validateLimiter() {
  if (indice === null) {
    // Create a new limit
    setLimiter()
    return true
  } else {
    // Check the occurrences
    if (validateExpiration()) {
      setLimiter()
      return true
    }

    if (indice.limit > indice.occurrences) {
      return true
    }

    return false
  }
}
```
Penjelasan dari code diatas adalah sebagai berikut :
1. Ketika user pertama kali mengakses sebuah API yang menggunakan rate limiter, maka indice akan bernilai null dan kita bisa indikasikan bahwa user bisa langsung mengakses API tersebut dan user tersebut akan dibuatkan data indice yang baru sehingga kita dapat melakukan validasi di request selanjutnya.
2. Namun ketika user tidak pertama kali mengakses API tersebut maka selanjutnya kita buatkan validasi apakah indice yang user miliki sudah expired atau tidak, jika telah expired maka user tersebut akan dibuatkan indice yang baru dan di ijinkan melakukan request terhadap API yang diminta.
3. Namun ketika user memiliki indice yang tidak expired, maka indice tersebut akan dicek apakah nilai `limit`nya masih besar dari `occurrences`, jika iya maka user diperbolehkan melakukan request terhadap API yang diminta.
4. Tapi jika semua kondisi tersebut tidak terpenuhi maka user tidak di ijinkan untuk melakukan request terhadap API yang diminta.

### Membuat Server Composable Untuk Limiter
Sekarang kita buatkan composable function di server untuk menerapkan rate limiter, untuk langkah awal kita perlu mengambil data identity yang kita gunakan. Karena kita menggunakan IP Address sebagai identity maka kita perlu mengambilnya pada Node Event.

```ts [limiter.ts]
import type { H3Event, EventHandlerRequest } from 'h3'

interface limiterIndex {
  ip: string
  key: string
  limit: number
  expires_at: number
  occurrences: number
}

const cacheStorage = useStorage('cache')

/**
 * By default it will expired in 5 minute and limit occurrences at 5 times.
 *
 */
export async function useLimitter(
  key: string,
  event: H3Event<EventHandlerRequest>,
  opt?: {
    expired_in?: number
    limit?: number
  }
) {
  // Getting IP Address from Event NodeJS or From Request Header When Apps Was Setup Using Reverse Proxy
  const ip = event.node.req.socket.remoteAddress || event.node.req.headers['x-forwarded-for']
  const fullKey = `${ip}-${key}`
  const indice = await cacheStorage.getItem<limiterIndex>(fullKey)
}
```
!!! attention Penggunaan Parameter Options Secara Optional
Saya menggunakan parameter opt untuk menandakan bahwa `limit` dan berapa lama `expired` memiliki default value sehingga ketika bagian ini tidak di isi maka akan di assign ke default value.
!!!

Setelah itu saya akan mempersiapkan beberapa method diantaranya :

1. **setLimiter**: Untuk menambahkan limiter pada identity.
2. **Validate Expiration**: Untuk melakukan validasi terhadap limiter untuk mengetahui apakah `occurrences` masih bisa digunakan atau tidak.
3. **Validate Limiter**: Untuk melakukan validasi terhadap `occurrences` yang masuk.
4. **Increase Limiter**: Untuk menambahkan jumlah `occurrences`
5. **Decrease Limiter**: Untuk mengurangi jumlah `occurrences`

```ts [limiter.ts]
import { add } from 'date-fns'
import type { H3Event, EventHandlerRequest } from 'h3'
import schedule from 'node-schedule'

interface limiterIndex {
  ip: string
  key: string
  limit: number
  expires_at: number
  occurrences: number
}

const cacheStorage = useStorage('cache')

/**
 * By default it will expired in 5 minute and limit occurrences at 5 times.
 *
 */
export async function useLimitter(
  key: string,
  event: H3Event<EventHandlerRequest>,
  opt?: {
    expired_in?: number
    limit?: number
  }
) {
  const ip = event.node.req.socket.remoteAddress || event.node.req.headers['x-forwarded-for']
  const fullKey = `${ip}-${key}`
  const indice = await cacheStorage.getItem<limiterIndex>(fullKey)

  async function setLimiter(expired_at?: number) {
    if (ip) {
      const expiredAt = expired_at ?? add(new Date(), { minutes: opt?.expired_in ?? 5 }).getTime()
      await cacheStorage.setItem<limiterIndex>(fullKey, {
        expires_at: expiredAt,
        ip: ip.toString(),
        key,
        limit: opt?.limit ?? 5,
        occurrences: 1,
      })

      schedule.scheduleJob(expiredAt, async () => {
        await cacheStorage.removeItem(fullKey)
      })
    }
  }

  function validateExpiration(date?: Date) {
    if (date === undefined) {
      date = new Date()
    }

    if (indice?.expires_at === undefined) {
      return false
    }

    return date.getTime() > indice?.expires_at
  }

  /**
   *
   * It will return false if validation was fail
   *
   * @returns boolean
   */
  async function validateLimiter() {
    if (indice === null) {
      // Create a new limit
      setLimiter()
      return true
    } else {
      // Check the occurrences
      if (validateExpiration()) {
        setLimiter()
        return true
      }

      if (indice.limit > indice.occurrences) {
        return true
      }

      return false
    }
  }

  async function increaseLimiter() {
    if (indice) {
      await cacheStorage.setItem<limiterIndex>(fullKey, {
        ...indice,
        occurrences: indice.occurrences + 1,
      })
    }
  }

  async function decreaseLimiter() {
    if (indice === null) {
      // Create a new limit
      setLimiter()
    } else {
      // Check the occurrences
      if (validateExpiration()) {
        setLimiter()
      }
      await cacheStorage.setItem<limiterIndex>(fullKey, {
        ...indice,
        occurrences: indice.occurrences - 1,
      })
    }
  }

  async function clearLimiter() {
    await cacheStorage.removeItem(fullKey)
  }

  return {
    indice,
    validateLimiter,
    clearLimiter,
    decreaseLimiter,
    increaseLimiter,
  }
}
```

### Menggunakan Limiter
Untuk menggunakan composable limiter maka kita perlu untuk menetapkan API yang mana yang mau diterapkan limit, sebagai contoh saya ingin menerapkan rate limiter pada sebuah API yang bernama `contact-us` dimana `occurrences` akan ditambah ketika data yang di input oleh user berhasil ditambahkan ke dalam database.

```ts [contact-us.post.ts]
const { validateLimiter, increaseLimiter } = await useLimitter('contact-us', ctx.event, {
  expired_in: 60,
  limit: 5,
})
const flagLimit = await validateLimiter()
if (flagLimit === false) {
  throw Error({
    code: 'TOO_MANY_REQUESTS',
    message: 'Have to many request, please try again later.',
  })
}

const { success } = await saveData()
if (success) {
  await increaseLimiter()
  return {
    message: 'Thank you for contacting us! We will get back to you shortly',
  }
}

return {
  message: 'Something wrong',
}
```
## Hal yang perlu diperhatikan
Setelah kita memahami bahwa rate limiter ini bisa digunakan untuk membatasi request pada sebuah API, namun perlu diketahui bahwa penggunaan yang salah juga akan membuat penggunaan rate limiter menjadi tidak optimal. Sehingga untuk menerapkan rate limiter kalian perlu mempertimbangkan beberapa poin berikut seperti.

### Seberapa penting API target
Kita perlu pahami bahwa hal ini kita lakukan untuk mencegah terjadinya *spam* pada sebuah formulir, namun ada juga sebuah individu yang menggunakan rate limiter sebagai bisnis semisal untuk menjual data maka kita perlu batasi jumlah akses pada API tersebut.

Jika semisal API tersebut penting dan pasti bisa diakses tanpa adanya syarat atau tidak terhubung dengan data yang lain, penggunaan rate limiter pasti dirasa penting.

### Lokasi Penyimpanan
Ingat tidak ada yang gratis di dunia ini karena blog ini saja dibuat dengan membayar layanan hosting di sebuah layanan terkenal, karena penyimpanan tidaklah murah maka dari itu pertimbangkanlah lokasi penyimpanan.

Tidak semua masalah harus diatasi dengan redis karena data di redis disimpan dalam memori maka harga yang akan ditebus juga lebih mahal, cobalah untuk menggunakan DBMS (SQL/NoSQL) atau menggunakan file storage. Jika dirasa hal tersebut kurang dan malah menyebabkan performa API berkurang maka dari itu pindahlah ke redis.

Namun ingat memori itu mahal maka kemungkinan kalian tidak perlu menggunakan full redis untuk membuat rate limiter.

Referensi : 
[How to Implement Fixed Window Rate Limiting using Redis](https://redis.io/learn/develop/java/spring/rate-limiting/fixed-window)
[Rate Limiter - Nuxt Security](https://nuxt-security.vercel.app/documentation/middleware/rate-limiter)

!!! info Cover Attribution
Thanks for ChatGPT to making blog thumbnails for this post
!!!
