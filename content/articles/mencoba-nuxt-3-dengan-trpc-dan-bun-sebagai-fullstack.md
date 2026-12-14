---
title: Mencoba Nuxt 3 dengan tRPC dan Bun sebagai Fullstack
description: >-
  Menggunakan Nuxt 3 dengan tRPC dan bun sebagai fullstack untuk membuat sebuah
  situs pribadi sederhana.
date: '2024-05-27T11:50:50.000Z'
updatedAt: '2024-05-28T12:18:33.000Z'
published: true
---
Sudah lama tidak menulis artikel lagi karena memiliki kesibukan sampai akhirnya saya lupa untuk kembali menulis pada blog ini, meskipun begitu saya sendiri juga tidak diam dengan perkembangan library JavaScript yang terlalu wow dan bisa dijuluki sebagai bahasa pemrograman paling update.

Jadi selama sebulan saya mencoba untuk melakukan pembaruan pada situs ini dengan tujuan agar saya lebih mudah memanage apa yang ada di dalam blog ini, ya meskipun begitu saya sebagai developer juga capek jika harus menulis ulang semua kode ke kode yang baru.

Sebelumnya blog ini menggunakan Nuxt JS versi 2 yang sekarang sepertinya sudah agak ketinggalan karena VueJS versi 3 sudah dirilis, karena dahulunya semua module terpisah akhirnya saya pindah dari Nuxt 2 dengan AdonisJS 4 ke fullstack Nuxt 3.

## Menggunakan Bun
Seperti yang kita tahu Node JS merupakan sebuah runtime untuk mengeksekusi file javascript sehingga kalian dapat menggunakan di luar browser, Node JS dibuat menggunakan V8 Engine yang merupakan engine yang juga dibuat oleh google untuk membuat Google Chrome.

Berbeda dengan Bun runtime ini menggunakan Engine JavascriptCore untuk mengeksekusi file javascript yang cenderung melakukan tugas lebih sedikit sehingga akan memulai lebih cepat dari V8, menurut beberapa sumber engine ini dibuat oleh Apple dan digunakan pada browser Safari.

> Anda bisa menginstall bun pada websitenya [bun.sh](https://bun.sh/)

### Impresi awal menggunakan Bun
Bun yang merupakan runtime baru untuk JavaScript merupakan sebuah runtime yang bagi saya cukup cepat dan ringan digunakan (pada perangkat yang saya gunakan), meskipun begitu terkadang saya merasakan sedikit lambat pada saat - saat tertentu ketika saya melakukan deployment baru pada situs ini.

Meskipun begitu hal tersebut agak jarang terjadi, jadi jika kalian ingin melihat review tentang runtime yang satu ini kalian bisa melihat daftar link berikut :

1. [Hello world performance: Bun vs Node.js](https://medium.com/deno-the-complete-reference/hello-world-performance-bun-vs-node-js-2c9d383b94c1)
2. [Bun vs Node.js: Everything you need to know](https://dev.to/builderio/bun-vs-nodejs-everything-you-need-to-know-4l66)

### Dukungan Kompabilitas NodeJS
Karena bun merupakan sebuah runtime maka sebenarnya beberapa syntax atau code yang biasa kita gunakan di NodeJS seharusnya tidak dapat digunakan seluruhnya, jika anda lihat project - project sebelumnya kalian pastinya akan menggunakan depedency NodeJS secara langsung seperti **http**, **fs**, **path**, **os** dan lain sebagainya.

Jadi sebagai saran jika kalian ingin membuat project menggunakan bun pastikan kalian menggunakan framework yang dibuat khusus untuk bun, karena tidak semua library dari NodeJS didukung secara langsung oleh bun.

> Lihat halaman [API NodeJS yang didukung oleh bun.](https://bun.sh/docs/runtime/nodejs-apis)

## Hello Nuxt JS 3
Dari awal saya jatuh pada dunia JavaScript saya menggunakan Vue JS sebagai frontend stack yang saya sukai dan pada saat itu saya juga menggunakan Nuxt JS dari versi 2, hal yang menarik dari Nuxt JS versi 2 adalah kemampuan SSR *(Server Side Rendering)* yang mampu merender halaman dengan sumber kode dari Vue JS di server sehingga client tidak perlu melakukan render pada saat user melakukan request pertama.

> Sebelumnya saya sudah pernah membuat artikel mengenai [Nuxt JS versi 2](https://ambrizal.net/blog/nuxtjs-vuejs-framework-dengan-dukungan-ssr)

Nuxt JS 3 saat ini memiliki dukungan typescript yang kuat dan telah built in dengan Nitro Server sehingga kalian bisa membuat project fullstack dengan mudah.

### Struktur Direktori
Hal yang paling saya sukai pada Nuxt JS adalah struktur direktorinya yang membuat project makin rapi, selain itu hal ini juga bisa digunakan untuk membuat sistem routing secara dinamis dan mendukung dynamic import sehingga kalian mungkin tidak perlu melakukan import pada project yang kalian buat.

```
my-nuxt-app/
├── app.vue
├── nuxt.config.ts
├── package.json
├── tsconfig.json
├── assets/
│   └── styles/
│       └── main.css
├── components/
│   └── MyComponent.vue
├── composables/
│   └── useMyComposable.ts
├── layouts/
│   └── default.vue
├── middleware/
│   └── auth.ts
├── pages/
│   ├── index.vue
│   └── about.vue
├── plugins/
│   └── myPlugin.js
├── public/
│   └── favicon.ico
├── server/
│   └── api/
│       └── hello.ts
├── store/
│   └── index.ts
├── styles/
│   └── globals.css
├── tests/
│   └── example.test.js
└── utils/
    └── helper.js


```
### Penambahan Direktori Server
NuxtJS 3 hadir dengan Nitro Server sehingga kita bisa mengimplementasikan API Server secara langsung kedalam project tanpa perlu menambahkan express js pada middleware.

> [Nuxt JS 2 Template With Express JS](https://github.com/nuxt-community/express-template)

Pada direktori server pun kita memiliki struktur direktori untuk menempatkan middleware dan utils.
```sql
-| server/
---| api/
-----| hello.ts      # /api/hello
---| routes/
-----| bonjour.ts    # /bonjour
---| middleware/
-----| log.ts        # log all requests
---| Utils/
-----| db.ts        # Utility for server
```

Untuk dokumentasi terkait routes, pembuatan API dan middleware kalian bisa melihat daftar link dibawah untuk membaca langsung ke dokumentasinya.

1. [Nuxt Server Directory](https://nuxt.com/docs/guide/directory-structure/server)
2. [Request Utils Server](https://h3.unjs.io/utils/request)
3. [Response Utils Server](https://h3.unjs.io/utils/response)
4. [Define Server Routes](https://nitro.unjs.io/guide/routing)
5. [Nitro Caches](https://nitro.unjs.io/guide/cache)
6. [Define Nitro Tasks](https://nitro.unjs.io/guide/tasks)

#### Kelebihan & Kekurangan Nitro Server
Meskipun NuxtJS telah include langsung dengan Nitro untuk membuat API server, penggunaan nitro untuk membuat API dengan skala besar mungkin harus dipertimbangkan. Hal ini dipertimbangkan karena untuk menghandle request pada eventHandler terlalu sederhana, sehingga kita terkadang perlu menggunakan utility tambahan dari h3 dan justru membuat coddingan sedikit tidak rapi.

```ts [api.ts]
export default defineEventHandler(async (event) => {
  const runtimeConfig = useRuntimeConfig();
  const body = await readFormData(event);
  const payload: Record<string, any> = {};
  body.forEach((value, key) => (payload[key] = value));

  const rules = z.object({
    title: z.string(),
    content: z.string(),
    description: z.string(),
    isPublished: z
      .custom<string>()
      .transform((published) => {
        if (published !== undefined) {
          return Boolean(published);
        }
        return published;
      })
      .refine((value) => value !== undefined, {
        message: "Is published is required",
      }),
    cover: z
      .custom<File>()
      .optional()
      .refine((file) => !file || (!!file && file.type?.startsWith("image")), {
        message: "Only images is allowed",
      }),
  });

```
Jika kalian contoh kode diatas sedikit bisa disimpulkan bahwa kalian tidak dapat langsung memanggil form data melalui event, memang ini bagus banget ketika kita memang membutuhkan request body menggunakan FormData secara utuh. Namun jika kita bisa memanggil melalui parameter **event** secara langsung maka kita tidak perlu lagi memanggil fungsi **readFormData()** ya meskipun kita terbantu dynamic import saat ini.

### Konsumsi API di Nuxt Server
Sebelumnya saya menggunakan Adonis JS 4 sebagai backend, karena framework ini sudah old dan versi terbarunya sudah dirilis dan terpaut jauh dua tingkat akhirnya saya rewrite backendnya langsung dengan NuxtJS sehingga tidak ada lagi hal yang terpisahkan disini.

NuxtJS pada dokumentasinya sudah memiliki integrasi dengan [nitro](https://nitro.unjs.io/) sebagai fungsi server, sehingga kalian dapat menggunakannya untuk membuat backend tersendiri tanpa perlu install express js seperti yang dilakukan pada versi sebelumnya.

Disamping NuxtJS sudah support ekosistem fullstack, dukungan typescript pada NuxtJS versi 3 lumayan mantap sampai - sampai API URLnya sudah di suggest otomatis oleh editor kesayangan kita. Kalian bisa baca - baca terkait nitro pada halaman [dokumentasi nuxt](https://nuxt.com/docs/guide/directory-structure/server#recipes).

![be6d2c69-3bfa-4cd3-adc5-d85f4643cbca.png](/ias/posts/be6d2c69-3bfa-4cd3-adc5-d85f4643cbca.png 'be6d2c69-3bfa-4cd3-adc5-d85f4643cbca.png')

## Integrasi dengan tRPC
Karena backend sudah langsung terintegrasi dengan NuxtJS, maka selanjutnya saya mencoba untuk menggunakan sebuah library yang biasa digunakan sebagai *type-safed* dalam bertukar informasi ketika browser melakukan komunikasi ke API.

tRPC merupakan sebuah library yang digunakan untuk interaksi antara client dan server secara aman, definisi aman sendiri mengacu pada penggunaan typescript sehingga pengiriman data dari sisi client dan penerimaan data dari sisi server dapat divalidasi. Untuk selengkapnya kalian bisa membaca dokumentasinya pada situs resmi [tRPC](https://trpc.io/).

### Kenapa tRPC
tRPC biasa digunakan untuk API client sehingga apa yang kita terima dan apa yang kita kirim dari sisi client maka kita dapat mengetahui isinya berkat typescript, tapi perlu di ingat tRPC sendiri sangatlah berguna jika diletakkan pada project fullstack karena modul - modulnya tidak akan terpisah dengan lainnya. tRPC kadang tidak cocok jika digunakan pada aplikasi yang tidak fullstack atau kita bisa bilang *microservices*.

### Integrasi tRPC dengan Nuxt 3
Untuk mengintegrasikan tRPC dengan nuxt kita bisa menggunakan module dari nuxt bernama **trpc-nuxt**, kalian dapat memasangnya dengan menggunakan package manager masing - masing.
```bash
yarn add @trpc/server @trpc/client trpc-nuxt zod
```

Setelah depedency selesai ditambahkan ke project kalian, maka selanjutnya kalian hanya butuh untuk melakukan konfigurasi pada **nuxt.config.ts**.
```ts [nuxt.config.ts]
export default defineNuxtConfig({
  build: {
    transpile: ['trpc-nuxt']
  }
})

```
Setelah mengubah **nuxt.config.ts** maka langkah selanjutnya adalah melakukan setup tRPC pada project nuxt kalian pada directory **server** dan menambah plugin pada nuxt untuk HTTP client. Kalian bisa melihat caranya melalui daftar link dibawah :

1. [Cara Sederhana Setup tRPC](https://trpc-nuxt.vercel.app/get-started/usage/simple)
2. [Cara Setup tRPC dengan Sistem Modul](https://trpc-nuxt.vercel.app/get-started/usage/recommended)
3. [Pasang HTTP Link Untuk HTTP Client Per Call](https://trpc-nuxt.vercel.app/get-started/links/httplink)
4. [Pasang HTTP Batch Link untuk Http Client Per Batch Call](https://trpc-nuxt.vercel.app/get-started/links/httpbatchlink)

### Penggunaan HTTP Client & Http Batch Call
Pada tRPC client kita akan dikenalkan pada dua client untuk HTTP call dengan penggunaan yang berbeda, hal ini dimaksudkan agar pengembang dapat memanggil API sesuai dengan apa yang mereka pilih.

> Meskipun begitu tRPC hanya mendukung dua method request yaitu **POST** dan **GET**

#### HTTP Link Client
Pada HTTP Link Client tidak memiliki perbedaan pada fungsi **fetch**, kalian dapat menggunakan client ini untuk melakukan request secara tunggal ke server.

```dart
import { createTRPCNuxtClient, httpLink } from 'trpc-nuxt/client'
import type { AppRouter } from '~/server/trpc/routers'

const client = createTRPCNuxtClient<AppRouter>({
  links: [
    httpLink({
      url: '/api/trpc',
    }),
  ],
})


... di code vue js
const { data, status } = await $client.somebig.something.useQuery()


```
![1404277d-cf51-493e-8ee1-fca70f59739d.png](/ias/posts/1404277d-cf51-493e-8ee1-fca70f59739d.png 'Contoh API Call Pada Network Browser')

#### HTTP Batch Link Client
Pada HTTP Batck Link client merupakan client yang dapat melalukan dua atau lebih request dalam satu waktu, hal ini dapat dilakukan karena tRPC akan menggabungkan API call mana saja yang dibutuhkan dan akan ditransform kedalam satu promises.

```dart
import { createTRPCNuxtClient, httpBatchLink } from 'trpc-nuxt/client'
import type { AppRouter } from '~/server/trpc/routers'

const batchClient = createTRPCNuxtClient<AppRouter>({
  links: [
    httpBatchLink({
      url: '/api/trpc',
    }),
  ],
})

... Pada suatu file vue js
const { data, status } = await $batchClient.blog.article.useQuery()
const { data: comments, status: commentStatus } = await $batchClient.blog.comments.useQuery()

```
![17f85219-790e-474d-9e0e-06665859b951.png](/ias/posts/17f85219-790e-474d-9e0e-06665859b951.png 'Contoh Network API Call Pada Batch Link')

### Kekurangan tRPC
Jika kalian teliti tRPC memiliki setidaknya kekurangan mendasar yaitu hanya mensupport HTTP Method **POST** yang diwakili dengan **mutate()** dan **GET** yang diwakili dengan **query()** sehingga kalian tidak dapat melakukan operasi method HTTP lainnya seperti PUT, DELETE ataupun PATCH.

Selain itu tRPC hanya dapat mengirimkan data dalam bentuk JSON, dalam arti lain kalian tidak bisa mengirim data bentuk lain selain itu. Untuk kegunaan tarik - menarik data hal ini bukanlah sebuah masalah, namun kalian akan mendapati masalah ketika mengirim sebuah data berbentuk FormData.

> Referensi Artikel : [Is there a way to handle multipart/form-data requests?](https://github.com/trpc/trpc/discussions/658)

### Masalah pemanggilan API saat dijalankan pada Server
Dasarnya tRPC client akan melakukan pemanggilan API ketika terdapat request, karena NuxtJS berjalan pada dua ekosistem ketika SSR aktif secara tidak langsung tRPC akan gagal dalam melakukan parsing terhadap URL yang diterima dan menerima error seperti ini.

```bash
WARN  [Vue Router warn]: No match found for location with path "/project"

Failed to parse URL from /api/trpc/blog.article?input=%7B%22page%22%3A1%2C%22perPage%22%3A2%7D

  at TRPCClientError.from (node_modules/@trpc/client/dist/TRPCClientError-38f9a32a.mjs:38:16)
  at node_modules/@trpc/client/dist/httpUtils-b9d0cb48.mjs:128:36
  at process.processTicksAndRejections (node:internal/process/task_queues:95:5)

```
Hal ini maklum terjadi karena javascript membutuhkan absolute path URL untuk melakukan hit API ke tRPC sedangkan client hanya mengirimkan relative path, dengan begini kalian perlu mendefine absolute URL pada plugin client tRPC sehingga error seperti ini tidak terjadi.
```ts [client.ts]
import { httpLink } from "@trpc/client";
import { createTRPCNuxtClient, httpBatchLink } from "trpc-nuxt/client";
import type { AppRouter } from "~/server/trpc/routers";

export default defineNuxtPlugin((nuxtApp) => {
  let url = "api/trpc";

  if (import.meta.server) {
    url = `http://${nuxtApp.$config.appUrl}:${nuxtApp.$config.port}/${url}`;
  }

  /**
   * createTRPCNuxtClient adds a `useQuery` composable
   * built on top of `useAsyncData`.
   */
  const batchClient = createTRPCNuxtClient<AppRouter>({
    links: [
      httpBatchLink({
        url: url,
      }),
    ],
  });

  const client = createTRPCNuxtClient<AppRouter>({
    links: [
      httpLink({
        url: url,
      }),
    ],
  });

  return {
    provide: {
      batchClient,
      client,
    },
  };
});

```
> Config runtime bisa kalian setup pada file **nuxt.config.ts**, silakan baca [dokumentasi terkait runtimeConfig dan composablenya.](https://nuxt.com/docs/api/composables/use-runtime-config)

## Bumbu Tambahan Lainnya
Nuxt dengan tRPC merupakan duet fullstack yang bagus bagi beberapa orang yang ingin mengerjakan project fullstack web dengan skala project menengah, terkadang kita juga membutuhkan beberapa library tambahan yang membuat pembuatan project menjadi lebih lancar.

### Drizzle ORM
[Drizzle ORM](https://orm.drizzle.team/) merupakan sebuah library ORM yang mendukung setidaknya tiga database seperti MySQL, PostgreSQL dan SQLite. Selain ketiga itu beberapa layanan seperti supabase dan planetscale juga didukung oleh ORM ini, library satu ini sangat ringan untuk digunakan karena penulisannya agak sedikit mirip penulisan SQL dalam bentuk typescript.

Kekurangannya jelas hanya satu yaitu kurangnya fitur - fitur magic seperti pagination, serializer dan fitur - fitur yang biasanya ditawarkan oleh ORM lainnya. Drizzle ORM cenderung lebih ke Query Builder, ya hanya saja ini versi paling sederhananya.

```ts [connection.ts]
export const db = drizzle(connection, {
  schema,
  mode: "default",
});

const article = await db.query.Article.findMany({
  where: whereQuery,
  limit: input.perPage,
  offset: pagination.offset,
  orderBy: (fields, { desc }) => desc(fields.createdAt),
});

```

### Nuxt SEO
Jika kalian ingin membuat sebuah project dengan mengedepannya SEO, mungkin [Nuxt SEO](https://nuxtseo.com/) bisa jadi pilihannya karena banyaknya tools yang disediakan mulai dari sitemap, og image, schema.org dan masih banyak lagi.

## Kesimpulan
Nuxt JS versi 3 merupakan library Vue JS yang bisa digunakan untuk membuat project fullstack untuk kebutuhan company profile, promosi ataupun aplikasi web. Kehadiran nitro sebagai engine server milik nuxt membuat hati developer senang karena tidak perlu lagi memasang library tambahan seperti express js. Meskipun begitu penggunaan Nuxt JS juga tidak begitu cocok ketika kalian membuat project skala besar, limitasi dari kesederhanaannya dapat membuat code menjadi tidak terlihat rapi dan sedikit tidak fleksibel.

Tapi tidak dengan bun saat pengembangan situs ini ternyata saya memiliki kendala saat ingin menggunakan sebuah library, hal ini lumrah terjadi karena adanya sesuatu yang tidak compatible dengan bun. Mungkin kalian perlu melakukan riset lebih dalam apakah sebuah library sudah mendukung bun secara penuh atau tidak.
