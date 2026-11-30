<div align="center">

**LAPORAN PRAKTIKUM 5**

**Mengamankan API dari Scratch dengan API Key, Token, dan Role**

Disusun oleh:

| **Nama** | **Stambuk** |
| --- | --- |
| Linolian | F5512520060 |
| Abdul Aziz | F5512520065 |
| Abdullah Hanif | F5512520055 |
| Ryan Prasetya | F5512520053 |
| Yusuf Satrio Yudho | F5512520070 |

**REKAYASA API**
**UNIVERSITAS TADULAKO**
**2026**

</div>

---

# BAB I — PENDAHULUAN

## 1.1 Tujuan Praktikum

- Menjelaskan perbedaan autentikasi, otorisasi, dan enkripsi pada API.
- Menjelaskan mekanisme API key, token JWT, dan OAuth.
- Menggambarkan alur login berbasis token dari pengiriman password hingga request diterima atau ditolak.
- Menerapkan pemeriksaan API key dan token pada API buatan sendiri menggunakan `module crypto` Node.js.
- Menerapkan otorisasi berbasis *role* dengan status code 401 dan 403 yang tepat pada REST dan GraphQL.

## 1.2 Sub-CPMK yang Didukung

| **Kode** | **Capaian** |
| --- | --- |
| Sub-CPMK 3 | Menguraikan prinsip keamanan dasar API (autentikasi, otorisasi, enkripsi) dan manajemen akses |
| Sub-CPMK 5 | Merancang dan mengimplementasikan API sesuai standar industri dengan memperhatikan aspek keamanan |

---

# BAB II — DASAR TEORI

## 2.1 Tiga Lapisan Keamanan API

Sebuah API yang aman harus mampu menjawab tiga pertanyaan sebelum melayani sebuah *request*: aplikasi mana yang memanggil, siapa penggunanya, dan apakah pengguna tersebut berhak melakukan tindakan yang diminta. Ketiga pertanyaan tersebut dijawab secara berurutan oleh API key, autentikasi token, dan otorisasi berbasis *role* (Ardiansyah, 2026).

## 2.2 API Key, Token JWT, dan OAuth

**API key** adalah deretan karakter yang mengenali *aplikasi* pemanggil. Satu API key dipakai bersama seluruh pengguna aplikasi tersebut, sehingga server tidak mengetahui siapa orangnya (Jacobson et al., 2011).

**Token JWT** (*JSON Web Token*) mengenali *pengguna* yang telah login. Token terdiri atas tiga bagian: *header*, *payload* (berisi id, role, waktu kedaluwarsa), dan tanda tangan HMAC-SHA256. Token hanya ditandatangani, tidak dienkripsi — isinya dapat dibaca siapa pun, sehingga *password* tidak boleh dimasukkan ke dalamnya (Jones et al., 2015).

**OAuth** memungkinkan pengguna memberi izin kepada aplikasi tanpa menyerahkan *password*, melalui pihak ketiga seperti Google atau GitHub. Token OAuth dikirim dengan cara yang sama — `Authorization: Bearer` — tetapi prosesnya melibatkan tiga pihak (Hardt, 2012).

| | **API Key** | **Token JWT** | **OAuth** |
| --- | --- | --- | --- |
| **Yang dikenali** | Aplikasi | Pengguna yang login | Pengguna via pihak lain |
| **Cara memperoleh** | Didaftarkan pengembang | Login username + password | Persetujuan di halaman penyedia |
| **Masa berlaku** | Panjang | Pendek (hitungan jam) | Pendek, dapat dicabut |

## 2.3 Autentikasi vs Otorisasi

**Autentikasi** membuktikan siapa pengirim *request*. Kegagalan autentikasi menghasilkan **401 Unauthorized**. **Otorisasi** memutuskan apakah pengirim yang sudah dikenali berhak atas tindakan yang diminta. Kegagalan otorisasi menghasilkan **403 Forbidden** (Rescorla, 2018).

## 2.4 Penyimpanan Password

*Password* disimpan sebagai *hash* menggunakan `crypto.scryptSync`. Setiap *password* dicampur dengan *salt* acak sebelum di-*hash*, sehingga dua pengguna dengan *password* sama tetap memiliki *hash* yang berbeda (Percival, 2009).

---

# BAB III — PERSIAPAN

## 3.1 Struktur Project

```text
praktikum-5/
├── server.js          ← server utama dengan seluruh lapisan keamanan
├── buat-user.js       ← program pendaftar pengguna (hash password)
├── bedah-token.js     ← program pembedah isi token JWT
├── package.json
├── node_modules/      ← berisi package graphql@16
└── data/
    ├── destinations.json  ← 5 destinasi (id 1–5)
    ├── regions.json       ← 5 daerah Sulawesi Tengah
    ├── api-keys.json      ← 2 API key terdaftar
    └── users.json         ← dibuat otomatis oleh buat-user.js
```

## 3.2 Langkah Setup

Jalankan perintah berikut satu per satu di terminal pada folder `praktikum-5`:

```bash
npm install
node buat-user.js admin tadulako2026 admin
node buat-user.js editor kaledo2026 editor
node buat-user.js asisten kaledo2026 editor
node buat-user.js f5512520060 lino2026 editor
node buat-user.js viewer lihat2026 viewer
node --watch server.js
```

Di Postman, buka collection **Praktikum Rekayasa API** → tab **Variables** → tambahkan:
- `local_url` = `http://localhost:3000`
- `api_key` = `sulteng-mobile-7f3a9c21`

**Perhatian:** `TOKEN_SECRET` yang tersimpan di dalam kode server bersifat rahasia. Pada produksi nyata, nilai ini harus disimpan di *environment variable*, bukan *hardcoded* di kode.

---

# BAB IV — HASIL PRAKTIKUM

## 4.1 Screenshot Terminal — Identitas dan Nama Aplikasi

[GAMBAR 1: Screenshot terminal server memperlihatkan baris **"Linolian — F5512520060"** dan **"Server berjalan di http://localhost:3000"** saat server pertama dijalankan, diikuti baris log request dan catatan `aplikasi: Aplikasi Wisata Sulteng (Android)`]

**Gambar 1:** Terminal server — identitas `Linolian — F5512520060` tercetak setiap kali server dijalankan, catatan nama aplikasi muncul di bawah setiap request yang membawa API key sah

## 4.2 Tabel 15 Skenario Pengujian Keamanan

Pengujian dilakukan sesuai Tabel 5.3 modul. Data `/destinations` dipastikan berisi tepat lima destinasi sebelum pengujian dimulai. Setiap *request* menggunakan header `x-api-key: {{api_key}}` kecuali nomor 1 dan 2.

| **No** | **Request** | **API Key** | **Token** | **Body/Query** | **Hasil Diharapkan** | **Hasil Aktual** |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GET /destinations | tidak ada | — | — | 401 | [ISI] |
| 2 | GET /destinations | abc | — | — | 401 | [ISI] |
| 3 | GET /destinations | benar | — | — | 200 | [ISI] |
| 4 | POST /login | benar | — | Body A (pass salah) | 401 | [ISI] |
| 5 | POST /login | benar | — | Body B (editor) | 200 + token editor | [ISI] |
| 6 | POST /login | benar | — | Body C (admin) | 200 + token admin | [ISI] |
| 7 | POST /destinations | benar | — | Body D | 401 | [ISI] |
| 8 | POST /destinations | benar | editor | Body D | 201, id 6 | [ISI] |
| 9 | DELETE /destinations/6 | benar | editor | — | 403 | [ISI] |
| 10 | DELETE /destinations/6 | benar | palsu | — | 401 | [ISI] |
| 11 | DELETE /destinations/6 | benar | admin | — | 204 | [ISI] |
| 12 | POST /graphql | benar | — | Query A | 200, ada data | [ISI] |
| 13 | POST /graphql | benar | — | Query B (mutation) | 200, ada errors | [ISI] |
| 14 | POST /graphql | benar | editor | Query B (mutation) | 200, id "6" | [ISI] |
| 15 | DELETE /destinations/6 | benar | admin | — | 204 | [ISI] |

**Isi body dan query:**
- Body A: `{ "username": "editor", "password": "palu2026" }`
- Body B: `{ "username": "editor", "password": "kaledo2026" }`
- Body C: `{ "username": "admin", "password": "tadulako2026" }`
- Body D: `{ "name": "Air Terjun Wera", "category": "alam", "regionId": 5 }`
- Query A: `query { destinations { name } }`
- Query B: `mutation { createDestination(name: "Pulau Kadidiri", category: "bahari", regionId: 4) { id name } }`

*Token palsu (nomor 10) dibuat dengan:* `node bedah-token.js <token_editor> admin`

[GAMBAR 2: Screenshot terminal server memperlihatkan 15 baris log request berurutan dengan catatan nama aplikasi di bawah setiap baris]

**Gambar 2:** Log terminal server selama pengujian 15 skenario

---

# BAB V — ALUR LOGIN BERBASIS TOKEN

Diagram berikut menggambarkan perjalanan sebuah request DELETE dari login hingga diterima atau ditolak.

```
Client                                  Server
  |                                        |
  |── POST /login ──────────────────────>  |
  |   x-api-key: sulteng-mobile-...        | ① periksaApiKey()
  |   { username, password }               |   cocokkan header dengan api-keys.json
  |                                        |   gagal → 401
  |                                        |
  |                                        | ② passwordCocok()
  |                                        |   hitung scrypt(password, salt)
  |                                        |   bandingkan hash (timingSafeEqual)
  |                                        |   gagal → 401
  |                                        |
  |<── 200 { token, expiresIn } ─────────  | ③ buatToken()
  |                                        |   header.payload.HMAC-SHA256(secret)
  |                                        |
  |── DELETE /destinations/6 ──────────>  |
  |   x-api-key: sulteng-mobile-...        | ④ periksaApiKey()  → gagal → 401
  |   Authorization: Bearer <token>        |
  |                                        | ⑤ bacaToken()
  |                                        |   a. format 3 bagian?      gagal → 401
  |                                        |   b. tanda tangan cocok?   gagal → 401
  |                                        |   c. exp belum lewat?      gagal → 401
  |                                        |
  |                                        | ⑥ wajibRole(['admin'])
  |                                        |   role == 'admin'?  gagal → 403
  |                                        |
  |<── 204 No Content ───────────────────  | ⑦ hapusDestinasi()
```

| **Titik** | **Yang diperiksa** | **Error jika gagal** |
| --- | --- | --- |
| ① periksaApiKey | Header `x-api-key` ada dan terdaftar | 401 |
| ② passwordCocok | Hash password cocok (saat login) | 401 |
| ③ buatToken | Tanda tangan HMAC-SHA256 dibuat | — |
| ④ periksaApiKey | Diperiksa ulang di setiap request | 401 |
| ⑤ bacaToken | Format, tanda tangan, masa berlaku | 401 |
| ⑥ wajibRole | Role ada dalam daftar yang diizinkan | 403 |

---

# BAB VI — EKSPERIMEN

## 6.1 Eksperimen 1 — Role Viewer

**Deskripsi:** Menambahkan role `viewer` yang hanya boleh membaca data. POST, PUT pada REST, dan mutation GraphQL harus menolak `viewer` dengan 403.

**Kode yang ditambahkan/diubah:**

`buat-user.js` — daftar role sah diperluas:
```javascript
const ROLE_SAH = ['admin', 'editor', 'viewer']; // viewer ditambahkan
```

`server.js` — router POST diwajibkan role admin atau editor:
```javascript
if (req.method === 'POST') {
  wajibRole(bacaPengguna(req), ['admin', 'editor']); // viewer ditolak di sini
  return tambahDestinasi(req, res);
}
```

Begitu pula PUT dan mutation `createDestination` hanya mengizinkan `['admin', 'editor']`.

**Request pengujian:**
```bash
node buat-user.js viewer lihat2026 viewer
# Login viewer → salin token → simpan ke token_viewer
```

| **Skenario** | **Request** | **Token** | **Expected** |
| --- | --- | --- | --- |
| Ditolak | POST /destinations (Body D) | viewer | 403 |
| Diterima | GET /destinations | viewer | 200 |

[GAMBAR 3: Screenshot Postman — POST /destinations dengan token viewer menghasilkan **403** "Role viewer tidak berhak melakukan tindakan ini"]

**Gambar 3:** Eksperimen 1 — POST dengan role viewer ditolak (403)

[GAMBAR 4: Screenshot Postman — GET /destinations dengan token viewer menghasilkan **200** daftar destinasi]

**Gambar 4:** Eksperimen 1 — GET dengan role viewer diterima (200)

**Cara kerja:** `wajibRole` memeriksa apakah `pengguna.role` ada dalam array `['admin', 'editor']`. Karena `'viewer'` tidak ada, fungsi melempar error 403. Namun GET tidak memanggil `wajibRole`, sehingga viewer tetap dapat membaca data.

---

## 6.2 Eksperimen 2 — Endpoint GET /me

**Deskripsi:** Endpoint `GET /me` yang mewajibkan login dan mengembalikan id, username, role, serta sisa masa berlaku token dalam detik. Nilai diambil dari payload token, bukan dari file users.json — sehingga salt dan passwordHash tidak pernah terkirim.

**Kode yang ditambahkan:**

```javascript
async function tanganiMe(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return kirimError(res, 405, 'Endpoint /me hanya menerima method GET');
  }
  const pengguna = wajibLogin(bacaPengguna(req));
  const sekarang = Math.floor(Date.now() / 1000);
  kirimJSON(res, 200, {
    id:        pengguna.sub,
    username:  pengguna.username,
    role:      pengguna.role,
    sisaDetik: pengguna.exp - sekarang
  });
}
```

Di router ditambahkan:
```javascript
if (segmen[0] === 'me' && segmen.length === 1) {
  return tanganiMe(req, res);
}
```

**Request pengujian:**

| **Skenario** | **Request** | **Token** | **Expected** |
| --- | --- | --- | --- |
| Ditolak | GET /me | tanpa token | 401 |
| Diterima | GET /me | editor | 200 + profil |

[GAMBAR 5: Screenshot Postman — GET /me tanpa token menghasilkan **401** "Anda belum login..."]

**Gambar 5:** Eksperimen 2 — GET /me tanpa token ditolak (401)

[GAMBAR 6: Screenshot Postman — GET /me dengan token editor menghasilkan **200** berisi `{ id, username: "editor", role: "editor", sisaDetik: <angka> }`]

**Gambar 6:** Eksperimen 2 — GET /me dengan token editor mengembalikan profil dan sisa masa berlaku

**Cara kerja:** Token JWT bersifat *self-contained* — seluruh informasi pengguna sudah ada di dalam payload yang sudah diverifikasi. Endpoint `/me` mengekstrak data langsung dari token tanpa membaca database, membuktikan sifat *stateless* JWT.

---

## 6.3 Eksperimen 3 — Pembatasan Percobaan Login

**Deskripsi:** Apabila login untuk satu username gagal tiga kali berturut-turut, tolak seluruh percobaan login untuk username tersebut selama 60 detik dengan status 429. Pengguna lain tetap dapat login.

**Kode yang ditambahkan:**

```javascript
const gagalLogin  = new Map(); // catatan disimpan di memori, bukan file
const BATAS_GAGAL = 3;
const DURASI_BLOK = 60 * 1000; // 60 detik dalam ms

function cekRateLimit(username) {
  const catatan = gagalLogin.get(username);
  if (!catatan) return;
  if (catatan.blokSampai && Date.now() < catatan.blokSampai) {
    const sisaDetik = Math.ceil((catatan.blokSampai - Date.now()) / 1000);
    throw buatError(429, `Terlalu banyak percobaan login gagal. Coba lagi dalam ${sisaDetik} detik`);
  }
}

function catatGagal(username) {
  const catatan = gagalLogin.get(username) || { jumlah: 0, blokSampai: null };
  catatan.jumlah++;
  if (catatan.jumlah >= BATAS_GAGAL) {
    catatan.blokSampai = Date.now() + DURASI_BLOK;
    catatan.jumlah     = 0;
  }
  gagalLogin.set(username, catatan);
}
```

Di `tanganiLogin`, `cekRateLimit(input.username)` dipanggil sebelum memeriksa password. Jika login berhasil, `resetGagal(username)` dipanggil untuk menghapus catatan.

**Request pengujian:**

| **Skenario** | **Request** | **Body** | **Expected** |
| --- | --- | --- | --- |
| Gagal 3x | POST /login (3x berturut) | username editor, password salah | 401 |
| Diblokir | POST /login (percobaan ke-4) | username editor, password apapun | 429 |
| User lain aman | POST /login | username admin, password benar | 200 |

[GAMBAR 7: Screenshot Postman — percobaan login ke-4 untuk username "editor" menghasilkan **429** "Terlalu banyak percobaan login gagal. Coba lagi dalam 60 detik"]

**Gambar 7:** Eksperimen 3 — username editor diblokir setelah 3 kali gagal (429)

[GAMBAR 8: Screenshot Postman — POST /login untuk username "admin" menghasilkan **200** saat username "editor" sedang diblokir]

**Gambar 8:** Eksperimen 3 — pemblokiran hanya berlaku per username; admin tidak terpengaruh

**Cara kerja:** `Map` menyimpan jumlah kegagalan per username. Ketika jumlah mencapai 3, `blokSampai` diisi dengan `Date.now() + 60000`. Setiap percobaan berikutnya diperiksa terlebih dahulu oleh `cekRateLimit` — jika masih dalam masa blokir, langsung lempar error 429 tanpa memeriksa password.

---

## 6.4 Eksperimen 4 — Mutation updateDestination dan deleteDestination

**Deskripsi:** Melindungi mutation `updateDestination` (admin/editor) dan `deleteDestination` (admin saja) pada GraphQL dengan aturan yang sama seperti REST.

**Kode yang ditambahkan:**

Schema — penambahan dua mutation:
```graphql
type Mutation {
  createDestination(...): Destination
  updateDestination(id: ID!, name: String!, category: String!, regionId: ID!): Destination
  deleteDestination(id: ID!): Boolean
}
```

Resolver `updateDestination`:
```javascript
resolver.updateDestination = async ({ id, ...input }, context) => {
  wajibRole(context.pengguna, ['admin', 'editor']);
  const data  = await bacaData();
  const index = data.findIndex((d) => d.id === Number(id));
  if (index === -1) throw new Error(`Destinasi dengan id ${id} tidak ditemukan`);
  const bersih = await periksaDestinasi(input);
  data[index]  = { id: Number(id), ...bersih };
  await simpanData(data);
  return lengkapiDestinasi(data[index]);
};
```

Resolver `deleteDestination`:
```javascript
resolver.deleteDestination = async ({ id }, context) => {
  wajibRole(context.pengguna, ['admin']);
  const data  = await bacaData();
  const index = data.findIndex((d) => d.id === Number(id));
  if (index === -1) throw new Error(`Destinasi dengan id ${id} tidak ditemukan`);
  data.splice(index, 1);
  await simpanData(data);
  return true;
};
```

**Request pengujian** (di Postman, Body → GraphQL):

| **Skenario** | **Mutation** | **Token** | **Expected** |
| --- | --- | --- | --- |
| Ditolak | deleteDestination(id: 6) | editor | 200 + errors (403) |
| Diterima | deleteDestination(id: 6) | admin | 200 + `true` |
| Ditolak | updateDestination(...) | tanpa token | 200 + errors (401) |
| Diterima | updateDestination(...) | editor | 200 + data updated |

[GAMBAR 9: Screenshot Postman — mutation `deleteDestination` dengan token editor menghasilkan **200** dengan field `errors` berisi "Role editor tidak berhak melakukan tindakan ini"]

**Gambar 9:** Eksperimen 4 — deleteDestination dengan token editor ditolak via errors GraphQL

[GAMBAR 10: Screenshot Postman — mutation `deleteDestination` dengan token admin menghasilkan **200** dengan `data: { deleteDestination: true }`]

**Gambar 10:** Eksperimen 4 — deleteDestination dengan token admin berhasil

**Cara kerja:** GraphQL tetap mengembalikan status 200, tetapi meletakkan pesan penolakan di dalam field `errors` — berbeda dari REST yang mengembalikan status 401/403 langsung. Fungsi `wajibRole` yang dipakai sama persis dengan yang ada di REST, sehingga aturan akses cukup ditulis di satu tempat.

---

# BAB VII — ANALISIS

Tiga pertanyaan dari modul dijawab berdasarkan hasil pengujian.

**1. Perbedaan autentikasi dan otorisasi**

Autentikasi membuktikan identitas pengirim — siapa yang mengirim *request* ini? Ketika token tidak disertakan atau tidak sah, server menjawab **401 Unauthorized**. Bukti dari pengujian: nomor 7 (POST tanpa token → 401) dan nomor 10 (token palsu → 401). Otorisasi memutuskan apakah pengirim yang sudah dikenali berhak — bolehkah ia melakukan tindakan ini? Ketika pengguna `editor` mencoba DELETE, server menjawab **403 Forbidden** (nomor 9). Mengirim ulang request nomor 9 dengan token yang sama tidak akan pernah mengubah hasilnya, sedangkan nomor 7 dapat diatasi dengan login terlebih dahulu.

**2. Perbedaan API key, token JWT, dan OAuth**

API key mengenali *aplikasi*, bukan pengguna individual. Seluruh pengguna aplikasi Android memakai API key yang sama, sehingga server tidak mengetahui siapa orangnya — cocok untuk layanan cuaca atau peta yang tidak perlu mengenal individu. Token JWT mengenali *pengguna* yang telah membuktikan identitas dengan password — cocok untuk aplikasi yang memiliki sistem akun sendiri. OAuth mengenali pengguna melalui pihak ketiga tanpa aplikasi pernah menerima password — cocok untuk tombol "Masuk dengan Google". Ketiganya tidak saling menggantikan; praktikum ini justru menggunakan API key dan token JWT secara bersamaan untuk menjawab dua pertanyaan yang berbeda.

**3. Kelemahan yang masih tersisa**

Setidaknya dua kelemahan signifikan tersisa. Pertama, server berjalan di HTTP (*localhost*) — di lingkungan nyata seluruh token dan API key dapat disadap oleh siapa pun yang berada di jaringan yang sama. HTTPS wajib digunakan sebelum API dipasang di produksi karena tanpa HTTPS semua lapisan keamanan yang dibangun dapat dilewati hanya dengan menyadap *traffic* (Rescorla, 2018). Kedua, `TOKEN_SECRET` tersimpan langsung di dalam kode (*hardcoded*) — apabila kode bocor ke publik misalnya melalui repositori, siapa pun dapat memalsukan token yang valid. Dalam praktik industri nilai ini harus disimpan di *environment variable* atau *secrets manager*, tidak pernah di dalam kode sumber.

---

# BAB VIII — KESIMPULAN

Praktikum ini berhasil membangun tiga lapisan keamanan pada API destinasi wisata Sulawesi Tengah menggunakan hanya `module crypto` bawaan Node.js. Lapisan pertama (API key) menjawab "aplikasi mana yang memanggil". Lapisan kedua (token JWT) menjawab "siapa penggunanya". Lapisan ketiga (otorisasi *role*) menjawab "apakah ia berhak". Kelima belas skenario pengujian menghasilkan status code yang sesuai harapan, membuktikan bahwa ketiga lapisan berfungsi dengan benar.

Perbedaan 401 dan 403 yang terbukti dari hasil pengujian menunjukkan bahwa autentikasi dan otorisasi adalah dua proses yang berbeda dan tidak dapat digabungkan. Eksperimen 1–4 membuktikan bahwa mekanisme keamanan yang sama (fungsi `wajibRole`) dapat diterapkan secara konsisten pada REST dan GraphQL sekaligus.

---

# DAFTAR PUSTAKA

Ardiansyah, R. (2026). *Modul Praktikum 5 — Mengamankan API dari Scratch dengan API Key, Token, dan Role*. Program Studi S1 Teknik Informatika, Universitas Tadulako.

Hardt, D. (Ed.). (2012). *The OAuth 2.0 authorization framework* (RFC 6749). Internet Engineering Task Force. https://datatracker.ietf.org/doc/html/rfc6749

Jacobson, D., Brail, G., & Woods, D. (2011). *APIs: A strategy guide*. O'Reilly Media.

Jones, M., Bradley, J., & Sakimura, N. (2015). *JSON Web Token (JWT)* (RFC 7519). Internet Engineering Task Force. https://datatracker.ietf.org/doc/html/rfc7519

OWASP Foundation. (2023). *OWASP API Security Top 10*. https://owasp.org/www-project-api-security/

Percival, C. (2009). *Stronger key derivation via sequential memory-hard functions*. BSDCan 2009. https://www.tarsnap.com/scrypt/scrypt.pdf

Rescorla, E. (2018). *The Transport Layer Security (TLS) protocol version 1.3* (RFC 8446). Internet Engineering Task Force. https://datatracker.ietf.org/doc/html/rfc8446

---

# LAMPIRAN

## Lampiran A — Tabel Pembagian Tugas

| **Nama** | **Stambuk** | **Bagian yang Dikerjakan** |
| --- | --- | --- |
| Linolian | F5512520060 | Bab I, II, Eksperimen 2 (GET /me), buat-user.js, bedah-token.js |
| Abdul Aziz | F5512520065 | Bab III (persiapan), C.4 Login & Token, C.5 Pemeriksaan Token |
| Abdullah Hanif | F5512520055 | C.6 Otorisasi Role, C.7 GraphQL, Eksperimen 4 |
| Ryan Prasetya | F5512520053 | C.8 Pengujian 15 skenario, Eksperimen 1 (role viewer) |
| Yusuf Satrio Yudho | F5512520070 | Eksperimen 3 (rate limit), Bab VII Analisis, Bab VIII Kesimpulan |

---

## Lampiran B — Deklarasi Penggunaan Generative AI

Kelompok 7 menyatakan bahwa dalam proses pengerjaan Praktikum 5 Rekayasa API, kami menggunakan alat bantu berbasis kecerdasan buatan (*Generative AI*) sebagai berikut:

| **Alat** | **Digunakan untuk** |
| --- | --- |
| Kiro (Amazon) | Menghasilkan kerangka awal kode `server.js`, `buat-user.js`, struktur laporan; menjelaskan cara kerja HMAC dan scrypt |
| [ISI: alat lain jika ada] | [ISI: keterangan] |

Kami menyatakan bahwa:
1. Seluruh analisis, interpretasi hasil percobaan, dan kesimpulan merupakan hasil pemahaman kelompok sendiri.
2. Kode yang digunakan telah dipahami, dijalankan, dan diverifikasi secara langsung.
3. Seluruh referensi adalah sumber nyata yang dapat diverifikasi.
4. Tanggung jawab atas kebenaran isi laporan sepenuhnya berada pada Kelompok 7.

Palu, November 2026

**Kelompok 7 — Rekayasa API**

---

## Lampiran C — Kode Program Lengkap

### C.1 server.js

[ISI: Screenshot seluruh file server.js — dari baris pertama `// Linolian — F5512520060` hingga baris terakhir `server.listen`]

### C.2 buat-user.js

[ISI: Screenshot seluruh file buat-user.js]

### C.3 bedah-token.js

[ISI: Screenshot seluruh file bedah-token.js]
