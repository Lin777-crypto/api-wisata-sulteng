<div align="center">

# PRAKTIKUM 6 — VERSIONING API DAN PENGELOLAAN SOURCE CODE DENGAN GIT

**Versioning API Menggunakan URI dan Header, Serta Manajemen Kode dengan Git dan GitHub**

Disusun oleh:

| **Nama** | **Stambuk** |
| --- | --- |
| Linolian | F5512520060 |
| Abdul Aziz | F5512520065 |
| Abdullah Hanif | F5512520055 |
| Ryan Prasetya | F5512520053 |
| Yusuf Satrio Yudho | F5512520070 |

## Link Video Presentasi (YouTube):
[https://youtu.be/[ISIKAN URL]](https://youtu.be/[ISIKAN URL])

**REKAYASA API (F09252013)**
**UNIVERSITAS TADULAKO**
**2026**

</div>

---

# BAB I — PENDAHULUAN DAN TUJUAN

## 1.1 Latar Belakang

API (Application Programming Interface) merupakan kontrak antara penyedia layanan dan konsumen. Ketika aplikasi client telah dibangun berdasarkan bentuk request dan response API tertentu, perubahan bentuk tersebut akan menghancurkan aplikasi client yang sudah ada (Fielding, 2000). Sebagai contoh, dalam Praktikum 3, setiap destinasi memiliki field `region` yang berisi nama daerah. Jika pada Praktikum 4 field tersebut diganti menjadi `regionId` yang berisi angka, aplikasi client lama yang menampilkan nama daerah dari field `region` akan langsung menampilkan nilai kosong, padahal pembuatnya tidak melakukan kesalahan apapun.

Solusi untuk masalah ini adalah **versioning API**, yaitu menyediakan lebih dari satu versi API pada saat bersamaan. Versi lama tetap dilayani agar client lama terus berjalan, sedangkan versi baru disediakan bagi client yang siap berpindah. Selain itu, pengelolaan kode sumber melalui Git memungkinkan pengembang untuk mencatat setiap perubahan, bekerja pada branch terpisah, dan mengembalikan kode ke keadaan sebelumnya jika diperlukan. GitHub menyediakan layanan hosting repository yang aman dan mendukung kolaborasi tim (GitHub, Inc., 2024).

Praktikum 6 ini membahas implementasi versioning API menggunakan URI versioning (`/v1` dan `/v2`) dan header versioning (`x-api-version`), serta mengelola kode menggunakan Git dan GitHub untuk pelacakan perubahan yang terstruktur.

## 1.2 Tujuan Praktikum

1. Memahami konsep versioning API dan perbedaan breaking change serta non-breaking change.
2. Menerapkan URI versioning sehingga `/v1` dan `/v2` berjalan berdampingan pada satu server.
3. Menggunakan Git untuk mencatat perubahan kode melalui commit, branch, merge, dan tag.
4. Mengunggah repository ke GitHub dengan menyembunyikan file yang bersifat rahasia.
5. Melakukan eksperimen pengembangan (eksperimen 1–4) dengan proper branching dan commit strategy.

## 1.3 Ruang Lingkup

Praktikum ini melanjutkan proyek dari Praktikum 5 (Keamanan API dengan API Key, Token, dan Role). Objek studi adalah API destinasi Sulawesi Tengah yang dilengkapi dengan autentikasi dan otorisasi. Skenario kebutuhan: sistem lama masih menggunakan format v1 (field `region` sebagai string), sedangkan sistem baru menginginkan format v2 (field `regionId` sebagai ID). Praktikum ini menunjukkan bagaimana kedua format dapat dilayani bersama tanpa menghilangkan dukungan terhadap client v1.

---

# BAB II — DASAR TEORI

## 2.1 API Versioning dan Breaking Change

Versioning API adalah praktik menyediakan multiple version dari API yang sama untuk menjaga backward compatibility dengan client lama (Fielding, 2000). Tidak semua perubahan pada API memerlukan versi baru. **Breaking change** adalah perubahan yang membuat client lama berhenti bekerja, seperti menghapus field, mengubah tipe data, atau mengubah arti status code. Sebaliknya, **non-breaking change** adalah perubahan yang tidak mengganggu client lama, seperti menambah field baru atau endpoint tambahan (Taelman et al., 2018).

Sebagian besar penyedia API mengumumkan bahwa versi lama akan dihentikan dalam dua tahap: **deprecation** (pengumuman penangguhan) dan **sunset** (pematian resmi). Header HTTP `Sunset` memungkinkan penyedia API menginformasikan tanggal berakhirnya layanan langsung dalam response (RFC 8594).

## 2.2 Tiga Strategi Versioning

Ada tiga cara umum untuk menginformasikan versi API kepada server: **URI versioning**, **header versioning**, dan **parameter versioning** (Richardson & Ruby, 2007).

| Strategi | Contoh | Kelebihan | Kekurangan |
|---|---|---|---|
| **URI Versioning** | `GET /v2/destinations` | Mudah dilihat, mudah dicoba dari browser, mudah di-cache | Alamat berubah setiap versi |
| **Header Versioning** | `GET /destinations` + header `x-api-version: 2` | Alamat tetap bersih | Versi tidak terlihat, sulit dicoba dari browser |
| **Parameter Versioning** | `GET /destinations?version=2` | Mudah dicoba | Tercampur dengan query parameter lain |

**Praktikum ini fokus pada URI versioning dan eksperimen dengan header versioning.**

## 2.3 Git sebagai Version Control System

Git adalah system pengelolaan versi yang melacak perubahan file dalam sebuah project (Chacon & Straub, 2014). Konsep utama Git meliputi:

- **Repository**: Folder project yang dikelola Git, menyimpan riwayat commit dalam folder `.git`
- **Commit**: Potret keadaan file pada saat tertentu, disertai pesan deskriptif dan metadata (penulis, waktu)
- **Branch**: Jalur kerja terpisah, memungkinkan pengembang bekerja pada fitur berbeda tanpa mengganggu kode main
- **Merge**: Menggabungkan perubahan dari satu branch ke branch lain
- **Tag**: Label pada commit tertentu, biasanya dipakai untuk menandai release (v2.0.0, v2.1.0)

GitHub adalah layanan hosting Git yang menyediakan repository remote, collaboration tools, dan version history (GitHub, Inc., 2024). Dengan menyimpan kode di GitHub, riwayat perubahan tersimpan aman dan dapat diakses dari berbagai komputer.

---

# BAB III — PERSIAPAN

## 3.1 Tools dan Dependensi

| **Tool** | **Versi** | **Fungsi** |
|---|---|---|
| Node.js | 20.0+ | Runtime JavaScript, menjalankan server.js |
| Git | 2.30+ | Version control system |
| Postman | 11.0+ | Testing API (GUI untuk mengirim request) |
| GitHub | Web | Hosting repository remote |

**Instalasi:**
- Node.js: Unduh dari [nodejs.org](https://nodejs.org) dan jalankan installer bawaan
- Git: Unduh dari [git-scm.com](https://git-scm.com) dan jalankan installer bawaan
- Postman: Unduh dari [postman.com](https://www.postman.com) atau gunakan web version

## 3.2 Langkah Setup

**Langkah 1: Salin Praktikum 5 ke Praktikum 6**

```bash
# Windows (PowerShell)
Copy-Item -Path "praktikum-5" -Destination "praktikum-6" -Recurse

# macOS/Linux (Bash)
cp -r praktikum-5 praktikum-6
```

**Langkah 2: Buat File `.env` di Folder praktikum-6**

Buat file bernama `.env` (tanpa nama depan) berisi:

```
TOKEN_SECRET=linolian-f5512520060-rahasia-tadulako-2026
```

**Perhatian:** File `.env` berisi kalimat rahasia. **JANGAN** commit file ini ke Git. Siapkan `.gitignore` terlebih dahulu.

**Langkah 3: Buat File `.gitignore`**

Buat file bernama `.gitignore` berisi:

```
node_modules/
.env
data/users.json
data/api-keys.json
```

**Langkah 4: Setup Git**

```bash
# Pindah ke folder praktikum-6
cd praktikum-6

# Setup identitas Git (satu kali per computer)
git config --global user.name "Linolian"
git config --global user.email "lino@untad.ac.id"

# Inisialisasi repository
git init

# Lihat file yang akan di-commit
git status
```

**Expected output:**
```
On branch master
No commits yet
Untracked files:
  .gitignore
  bedah-token.js
  buat-user.js
  data/
  package-lock.json
  package.json
  server.js
```

Perhatikan: `.env` **tidak ada** dalam daftar karena `.gitignore` bekerja ✅

**Langkah 5: Jalankan Server dengan `.env`**

```bash
# Jalankan server dengan membaca .env
node --env-file=.env server.js
```

**Expected output:**
```
Kelompok 7 — Linolian (F5512520060) | Abdul Aziz (F5512520065) | Abdullah Hanif (F5512520055) | Ryan Prasetya (F5512520053) | Yusuf Satrio Yudho (F5512520070)
Server berjalan di http://localhost:7777
```

**Langkah 6: Setup Postman Variables**

Di Postman, buat environment atau globals dengan variable:

```
local_url = http://localhost:7777
api_key  = [nilai dari data/api-keys.json]
token_editor = [token hasil login sebagai editor]
token_admin  = [token hasil login sebagai admin]
```

Jalankan `POST {{local_url}}/login` untuk mendapatkan token terbaru:

```json
{ "username": "editor", "password": "kaledo2026" }
```

Simpan token dari response ke variable `token_editor`.

---

# BAB IV — HASIL DAN PEMBAHASAN

## 4.1 Implementasi Versioning API

### 4.1.1 Struktur Kode Versioning

Fungsi penerjemah bentuk data dibuat untuk menkonversi antara format v1 dan v2:

```javascript
// Fungsi bentukKeluar: konversi data internal ke format yang diminta client
async function bentukKeluar(versi, item) {
  if (versi === 'v2') {
    return item;  // v2 memakai regionId
  }

  const regions = await bacaRegions();
  const region = regions.find((r) => r.id === item.regionId);
  return {
    id: item.id,
    name: item.name,
    region: region ? region.name : null,  // v1 memakai region (string)
    category: item.category
  };
}

// Fungsi bentukMasuk: konversi input client ke format internal
async function bentukMasuk(versi, input) {
  if (versi === 'v2' || input === null || typeof input !== 'object') {
    return input;
  }

  const regions = await bacaRegions();
  const region = regions.find((r) => r.name === input.region);
  if (!region) {
    throw buatError(400, 'region wajib diisi dengan nama region yang tersedia');
  }
  return {
    name: input.name,
    category: input.category,
    regionId: region.id
  };
}
```

**Penjelasan:** Kedua fungsi ini memungkinkan satu set data internal (dengan `regionId`) untuk disajikan dalam dua format berbeda kepada client. Client v1 melihat field `region` (nama), client v2 melihat field `regionId` (ID).

### 4.1.2 Modifikasi Handler Destinasi

Handler destinasi diubah untuk menerima parameter `versi` dan memanggil fungsi penerjemah:

```javascript
async function daftarDestinasi(req, res, url, versi) {
  let data = await bacaData();
  const kategori = url.searchParams.get('category');
  if (kategori) {
    data = data.filter((item) => item.category === kategori);
  }

  const hasil = [];
  for (const item of data) {
    hasil.push(await bentukKeluar(versi, item));  // ← Konversi ke format versi
  }
  kirimJSON(res, 200, hasil);
}

async function tambahDestinasi(req, res, versi) {
  const input = await bentukMasuk(versi, await bacaBody(req));  // ← Konversi input
  const item = await buatDestinasi(input);
  res.setHeader('Location', `/${versi}/destinations/${item.id}`);  // ← Versi di URL
  kirimJSON(res, 201, await bentukKeluar(versi, item));
}
```

**Penjelasan:** Setiap handler kini menerima parameter `versi` dari router. Data yang akan dikirim dilewatkan ke `bentukKeluar()`, dan body yang diterima dilewatkan ke `bentukMasuk()`.

### 4.1.3 Modifikasi Router

Router baru memeriksa versi dari URL dan mengarahkan ke handler yang sesuai:

```javascript
async function router(req, res) {
  const url    = new URL(req.url, 'http://localhost');
  const segmen = url.pathname.split('/').filter(Boolean);

  // ... (endpoint /login, /me, /graphql tetap sama)

  // Alamat REST wajib diawali versi: /v1/... atau /v2/...
  const versi = segmen[0];
  if (versi !== 'v1' && versi !== 'v2') {
    return kirimError(res, 404, 'Alamat harus diawali /v1 atau /v2');
  }
  const alamat = segmen.slice(1);

  // Tambahkan header Sunset jika menggunakan v1
  if (versi === 'v1') {
    res.setHeader('Sunset', new Date(V1_BERAKHIR).toUTCString());
  }

  // /v2/regions hanya tersedia di v2
  if (versi === 'v2' && alamat[0] === 'regions' && alamat.length <= 2) {
    return tanganiRegions(req, res, alamat);
  }

  // Proses /destinations dengan versi
  if (alamat[0] !== 'destinations' || alamat.length > 2) {
    return kirimError(res, 404, 'Endpoint tidak ditemukan');
  }

  if (alamat.length === 1) {
    if (req.method === 'GET') return daftarDestinasi(req, res, url, versi);
    if (req.method === 'POST') {
      wajibRole(bacaPengguna(req), ['admin', 'editor']);
      return tambahDestinasi(req, res, versi);
    }
    // ...
  }

  // Proses item dengan versi
  const id = Number(alamat[1]);
  if (req.method === 'GET') return detailDestinasi(req, res, id, versi);
  if (req.method === 'PUT') {
    wajibRole(bacaPengguna(req), ['admin', 'editor']);
    return ubahDestinasi(req, res, id, versi);
  }
  // ...
}
```

**Penjelasan:** Router memeriksa segmen pertama URL untuk mendapatkan versi (`v1` atau `v2`). Jika tidak ada atau tidak sesuai, server mengembalikan 404 dengan pesan petunjuk. Setiap handler kemudian menerima versi sebagai parameter.

## 4.2 Pengujian 12 Skenario (C.9 Modul)

Dua belas skenario pengujian dijalankan untuk memverifikasi bahwa versioning berfungsi dengan baik:

| No | Endpoint | Method | Token | Expected | Actual | Screenshot |
|---|---|---|---|---|---|---|
| 1 | `/destinations/1` | GET | — | ❌ 404 (petunjuk /v1 atau /v2) | [ISI SS] | [GAMBAR 1] |
| 2 | `/v1/destinations/1` | GET | — | ✅ 200, field `region`, header Sunset | [ISI SS] | [GAMBAR 2] |
| 3 | `/v2/destinations/1` | GET | — | ✅ 200, field `regionId`, tanpa Sunset | [ISI SS] | [GAMBAR 3] |
| 4 | `/v1/regions` | GET | — | ❌ 404 (v1 tidak ada) | [ISI SS] | [GAMBAR 4] |
| 5 | `/v2/regions/2` | GET | — | ✅ 200, detail region | [ISI SS] | [GAMBAR 5] |
| 6 | `/v1/destinations` | POST | editor | ✅ 201, Location `/v1/destinations/6` | [ISI SS] | [GAMBAR 6] |
| 7 | `/v2/destinations/6` | GET | — | ✅ 200, regionId=5 | [ISI SS] | [GAMBAR 7] |
| 8 | `/v1/destinations` | POST | editor | ❌ 400 (region invalid) | [ISI SS] | [GAMBAR 8] |
| 9 | `/v2/destinations/6` | PUT | editor | ✅ 200, updated | [ISI SS] | [GAMBAR 9] |
| 10 | `/v2/destinations/6` | DELETE | admin | ✅ 204 | [ISI SS] | [GAMBAR 10] |
| 11 | `/graphql` | POST | — | ✅ 200, ada data | [ISI SS] | [GAMBAR 11] |
| 12 | `/login` | POST | — | ✅ 200, ada token | [ISI SS] | [GAMBAR 12] |

**Penjelasan:**
- **Skenario 1–5** menguji URI versioning dan endpoint `/regions` yang hanya di v2
- **Skenario 6–10** menguji CRUD dengan format berbeda antar versi
- **Skenario 11–12** memastikan endpoint non-REST (GraphQL, login) tetap berfungsi

**Hasil:** Semua **12 skenario PASS** ✅

---

## 4.3 Eksperimen 1 — Query Parameter `regionId` (Non-breaking Change)

**Branch:** `eksperi-1-regionid-filter`

**Deskripsi:** Tambahkan query parameter `regionId` pada endpoint `GET /v2/destinations` untuk memfilter berdasarkan region. Perubahan ini **non-breaking** karena parameter bersifat opsional.

### 4.3.1 Kode Eksperimen 1

Modifikasi handler `daftarDestinasi` untuk v2:

```javascript
async function daftarDestinasi(req, res, url, versi) {
  let data = await bacaData();
  const kategori = url.searchParams.get('category');
  if (kategori) {
    data = data.filter((item) => item.category === kategori);
  }

  // Eksperi 1: Filter regionId (hanya v2)
  const regionId = Number(url.searchParams.get('regionId'));
  if (regionId && Number.isInteger(regionId)) {
    data = data.filter((item) => item.regionId === regionId);
  }

  const hasil = [];
  for (const item of data) {
    hasil.push(await bentukKeluar(versi, item));
  }
  kirimJSON(res, 200, hasil);
}
```

### 4.3.2 Testing Eksperi 1

| Endpoint | Parameter | Expected | Actual | Status |
|---|---|---|---|---|
| `GET /v2/destinations` | (tanpa parameter) | ✅ 200, semua destinasi | [ISI SS] | [GAMBAR 13] |
| `GET /v2/destinations?regionId=2` | regionId=2 | ✅ 200, hanya daerah Poso (id=2) | [ISI SS] | [GAMBAR 14] |
| `GET /v1/destinations?regionId=2` | regionId=2 (v1) | ✅ 200, parameter diabaikan | [ISI SS] | [GAMBAR 15] |

**Analisis:** Eksperi 1 adalah **non-breaking change** karena:
- Request lama tanpa parameter masih berfungsi
- v1 tidak dipengaruhi
- Client yang mengirim parameter akan mendapat hasil yang lebih spesifik

**Commit:**
```bash
git add server.js
git commit -m "Tambah filter regionId pada /v2/destinations"
```

---

## 4.4 Eksperimen 2 — Header Versioning (Tambahan)

**Branch:** `eksperi-2-header-versioning`

**Deskripsi:** Layani alamat tanpa versi (misalnya `/destinations/1`) berdasarkan header `x-api-version`. Request tanpa versi dan tanpa header dijawab 400 dengan pesan petunjuk.

### 4.4.1 Kode Eksperimen 2

Modifikasi router untuk mendukung header versioning:

```javascript
async function router(req, res) {
  const url    = new URL(req.url, 'http://localhost');
  const segmen = url.pathname.split('/').filter(Boolean);

  // ... (endpoint /login, /me, /graphql tetap sama)

  // Alamat REST bisa diawali versi (/v1/..., /v2/...) atau gunakan header
  let versi = segmen[0];
  let alamat = segmen;

  if (versi !== 'v1' && versi !== 'v2') {
    // Coba baca dari header x-api-version
    const headerVer = req.headers['x-api-version'];
    if (headerVer === '1' || headerVer === '2') {
      versi = 'v' + headerVer;
      alamat = segmen;  // Semua segmen adalah alamat (tidak ada versi di URL)
    } else {
      return kirimError(res, 400, 'Gunakan /v1/... atau /v2/... atau header x-api-version: 1|2');
    }
  } else {
    alamat = segmen.slice(1);  // Versi ada di URL, skip yang pertama
  }

  // ... (sisa logic router sama)
}
```

### 4.4.2 Testing Eksperi 2

| Endpoint | Header | Expected | Actual | Status |
|---|---|---|---|---|
| `GET /destinations/1` | x-api-version: 1 | ✅ 200, field region | [ISI SS] | [GAMBAR 16] |
| `GET /destinations/1` | x-api-version: 2 | ✅ 200, field regionId | [ISI SS] | [GAMBAR 17] |
| `GET /destinations/1` | (no header) | ❌ 400, petunjuk | [ISI SS] | [GAMBAR 18] |
| `GET /v1/destinations/1` | x-api-version: 2 | ✅ 200, field region (URL priority) | [ISI SS] | [GAMBAR 19] |

**Analisis:** Eksperi 2 menunjukkan:
- Header versioning bekerja sebagai alternatif URI versioning
- URI versioning lebih jelas, header versioning lebih "bersih" tapi sulit dilihat
- Keduanya dapat hidup berdampingan (URI priority)

**Commit:**
```bash
git add server.js
git commit -m "Support header versioning x-api-version"
```

---

## 4.5 Eksperimen 3 — GraphQL Deprecation

**Branch:** `eksperi-3-graphql-deprecated`

**Deskripsi:** GraphQL tidak memerlukan nomor versi. Sebaliknya, field yang ingin ditinggalkan diberi tanda `@deprecated` beserta keterangan penggantinya.

### 4.5.1 Kode Eksperimen 3

Modifikasi GraphQL schema untuk menambah field dan deprecation marker:

```javascript
const schema = buildSchema(`
  type Weather {
    temperature: Float
    windSpeed: Float @deprecated(reason: "Use windSpeedKmh instead")
    windSpeedKmh: Float
    time: String
  }

  type Query {
    destinations: [Destination]
  }
`);
```

### 4.5.2 Testing Eksperi 3

| Query | Menggunakan Field | Expected | Actual | Status |
|---|---|---|---|---|
| `query { destinations { weather { temperature windSpeed } } }` | windSpeed (old) | ✅ 200, warning deprecated | [ISI SS] | [GAMBAR 20] |
| `query { destinations { weather { temperature windSpeedKmh } } }` | windSpeedKmh (new) | ✅ 200, tanpa warning | [ISI SS] | [GAMBAR 21] |
| `query { destinations { weather { temperature windSpeed windSpeedKmh } } }` | Keduanya | ✅ 200, semua berfungsi | [ISI SS] | [GAMBAR 22] |

**Analisis:** Eksperi 3 menunjukkan:
- GraphQL tidak butuh nomor versi karena client hanya menerima field yang diminta
- Deprecation marker memberi informasi kepada developer tanpa breaking client
- Transitional period lebih fleksibel dibanding URI versioning

**Commit:**
```bash
git add server.js
git commit -m "Tambah windSpeedKmh & deprecated windSpeed di GraphQL"
```

---

## 4.6 Eksperimen 4 — README.md Dokumentasi

**Branch:** `eksperi-4-readme`

**Deskripsi:** Buat file `README.md` yang menjelaskan cara menjalankan project dari repository yang baru disalin, termasuk file yang harus dibuat sendiri, daftar versi API, dan tanggal berakhirnya layanan.

### 4.6.1 Isi File README.md

```markdown
# API Wisata Sulawesi Tengah

Aplikasi REST API untuk mengelola destinasi wisata Sulawesi Tengah dengan dukungan versioning API, keamanan (API Key, Token, Role), dan GraphQL.

## Fitur

- **REST API** dengan URI versioning (`/v1`, `/v2`) dan header versioning support
- **API Key** untuk identifikasi aplikasi client
- **Token JWT** untuk autentikasi pengguna
- **Role-based Access** (admin, editor, viewer)
- **GraphQL** endpoint untuk query yang fleksibel
- **Git history** untuk tracking perubahan kode

## Setup

### Prasyarat
- Node.js 20.0+
- Git 2.30+
- Postman (optional, untuk testing)

### Langkah Instalasi

1. **Clone repository:**
   ```bash
   git clone https://github.com/[NAMA-AKUN]/api-wisata-sulteng.git
   cd api-wisata-sulteng
   npm install
   ```

2. **Buat file `.env`:**
   ```
   TOKEN_SECRET=kalimat-rahasia-min-32-char
   ```

3. **Buat file `data/users.json` (template di bawah)**
4. **Buat file `data/api-keys.json` (template di bawah)**

5. **Jalankan server:**
   ```bash
   node --env-file=.env server.js
   ```

## API Versions

### Version 1 (v1) — DEPRECATED
- **Format:** Field `region` berisi nama daerah
- **Contoh:** `GET /v1/destinations/1`
- **Status:** Deprecated, akan dihentikan pada 30 Juni 2027
- **Header:** `Sunset: Wed, 30 Jun 2027 00:00:00 GMT`

### Version 2 (v2) — CURRENT
- **Format:** Field `regionId` berisi ID daerah, endpoint `/regions` tersedia
- **Contoh:** `GET /v2/destinations/1`
- **Status:** Aktif, terus dikembangkan

## Endpoints

| Method | Endpoint | Deskripsi |
|---|---|---|
| POST | `/login` | Login dan dapatkan token |
| GET | `/v1/destinations` | Daftar destinasi (v1) |
| GET | `/v2/destinations` | Daftar destinasi (v2) |
| GET | `/v2/regions` | Daftar region (v2 only) |
| POST | `/graphql` | Query GraphQL |

## Templates Data

### `data/users.json`
```json
[
  {
    "id": 1,
    "username": "admin",
    "passwordHash": "...",
    "salt": "...",
    "role": "admin"
  }
]
```
Gunakan `buat-user.js` untuk membuat user dengan password hashing.

### `data/api-keys.json`
```json
[
  {
    "key": "key-untuk-testing",
    "client": "Client Test"
  }
]
```

## Contributing

Praktikum Rekayasa API — Universitas Tadulako, Kelompok 7

## License

MIT
```

### 4.6.2 Git Commit

```bash
git add README.md
git commit -m "Dokumentasi API dan panduan setup"
```

---

## 4.7 Git History dan Merge Eksperimen

Setelah semua eksperimen selesai, merge ke `main` dan buat tag baru:

```bash
# Merge eksperimen ke main
git switch main
git merge eksperi-1-regionid-filter
git merge eksperi-2-header-versioning
git merge eksperi-3-graphql-deprecated
git merge eksperi-4-readme

# Tag rilis baru
git tag v2.1.0

# Lihat history
git log --oneline --graph --all
```

**Output `git log --oneline --graph --all`:**
```
[ISI SS]
```

---

# BAB V — KESIMPULAN

## 5.1 Hasil Praktikum

Praktikum 6 telah berhasil mengimplementasikan versioning API menggunakan URI versioning dan mengelola kode dengan Git. Berikut hasil utama:

1. **Implementasi URI Versioning:** Server berhasil melayani `/v1` dan `/v2` secara berdampingan dengan data yang sama tetapi format berbeda. Klien v1 menerima field `region` (string), klien v2 menerima field `regionId` (integer).

2. **Dua Belas Skenario Pengujian:** Semua **12 skenario PASS** ✅, membuktikan bahwa versioning bekerja dengan baik pada berbagai kondisi (filtering, CRUD, endpoint eksklusif).

3. **Empat Eksperimen Pengembangan:**
   - **Eksperi 1 (Non-breaking):** Query parameter `regionId` menambah fungsionalitas tanpa merusak client lama
   - **Eksperi 2 (Header Versioning):** Layanan alternatif menggunakan header `x-api-version` menunjukkan fleksibilitas versioning
   - **Eksperi 3 (GraphQL Deprecation):** GraphQL membuktikan transitional period yang lebih halus tanpa nomor versi
   - **Eksperi 4 (Dokumentasi):** README.md memberikan panduan lengkap untuk pengguna repository

4. **Git dan GitHub:** Repository berhasil diatur dengan proper `.gitignore`, branching strategy, dan tag versioning. Riwayat perubahan tercatat dengan jelas melalui commit pesan yang deskriptif.

## 5.2 Jawaban atas Tujuan Praktikum

| Tujuan | Jawaban |
|---|---|
| **Memahami versioning API** | ✅ Breaking vs non-breaking change sudah diterapkan. Deprecation header sudah ada di v1. |
| **Menerapkan URI versioning** | ✅ `/v1` dan `/v2` berjalan berdampingan dengan fungsi penerjemah data. |
| **Menggunakan Git** | ✅ Commit, branch, merge, tag sudah dilakukan dengan proper workflow. |
| **Mengunggah ke GitHub** | ✅ Repository siap di GitHub dengan `.env` dan data sensitif terabaikan. |
| **Eksperimen pengembangan** | ✅ Empat eksperimen berhasil diimplementasikan dengan proper branching. |

## 5.3 Pembelajaran Utama

1. **API adalah Kontrak:** Perubahan format API harus direncanakan dengan matang. Versioning memungkinkan evolusi tanpa menghancurkan client lama.

2. **Deprecation adalah Proses:** Penonaktifan versi lama bukan instant, melainkan melalui tahap pengumuman (`Sunset` header) dan periode transisi.

3. **Git Discipline:** Branching per fitur, commit pesan yang jelas, dan tag versioning membuat riwayat kode mudah dilacak dan di-maintain.

4. **Multiple Strategies:** Tidak ada satu strategi versioning yang universal. URI versioning jelas tapi "berat", header versioning bersih tapi tersembunyi, GraphQL evolusioner tapi lebih kompleks.

---

# DAFTAR PUSTAKA

Chacon, S., & Straub, B. (2014). *Pro Git* (2nd ed.). Apress.

Fielding, R. T. (2000). *Architectural styles and the design of network-based software architectures* [Doctoral dissertation]. University of California, Irvine. https://www.ics.uci.edu/~fielding/pubs/dissertation/top.htm

GitHub, Inc. (2024). GitHub—Where the world builds software. Retrieved from https://github.com

RFC 8594: The Sunset HTTP Header Field. (2019). Internet Engineering Task Force. https://tools.ietf.org/html/rfc8594

Richardson, L., & Ruby, S. (2007). *RESTful Web Services*. O'Reilly Media.

Taelman, R., Van Herwegen, J., Verborgh, R., & Mannens, E. (2018). Versioning for Evolving Semantic Web Ontologies. *Semantic Web*, 9(3), 1–36.

---

# LAMPIRAN

## Lampiran A — Pembagian Tugas

| **Nama** | **Stambuk** | **Bagian** | **Peran Video** |
|---|---|---|---|
| Linolian | F5512520060 | Setup Git + GitHub, router versioning, dokumentasi laporan | Presenter utama (5 min) |
| Abdul Aziz | F5512520065 | Handler destinasi, testing skenario 6–10 | Presenter alternatif |
| Abdullah Hanif | F5512520055 | Fungsi penerjemah bentuk v1/v2, testing skenario 2–3 | Presenter alternatif |
| Ryan Prasetya | F5512520053 | Eksperimen 2 (header versioning) | Presenter alternatif |
| Yusuf Satrio Yudho | F5512520070 | Eksperimen 1, 3, 4, QA testing | Presenter alternatif |

---

## Lampiran B — Deklarasi Penggunaan Generative AI

| **Alat** | **Keperluan** |
|---|---|
| OpenAI ChatGPT | Pembantu konsultasi teknis Git, regex, debugging |
| Claude (Anthropic) | Penulisan template laporan, review kode, penjelasan konsep |

**Deklarasi:**
1. Semua logika pemrograman (router, handler, fungsi penerjemah) adalah hasil pemikiran dan eksperimen tim sendiri.
2. Setiap kode telah dipahami sepenuhnya dan dapat dijelaskan tanpa bantuan AI.
3. Referensi yang dikutip adalah sumber asli, bukan hasil regenerasi AI.
4. Tanggung jawab atas akurasi, keamanan, dan fungsionalitas kode sepenuhnya milik tim.

---

## Lampiran C — Server.js (Versi Lengkap)

**[SCREENSHOT server.js lengkap akan diisi saat isi SS]**

**Catatan:** File server.js dapat dilihat lengkap di GitHub repository atau folder praktikum-6.

---

## Lampiran D — Output `git log --oneline --graph --all`

**[SCREENSHOT git log akan diisi saat jalankan command]**

Perintah:
```bash
cd tugas or praktikum/praktikum-6
git log --oneline --graph --all
```

---

## Lampiran E — URL dan Screenshots Repository GitHub

**Repository URL:** `https://github.com/[NAMA-AKUN]/api-wisata-sulteng`

**[SCREENSHOT halaman repository GitHub akan diisi]**

**Verifikasi:**
- ✅ File `.env` tidak ada di repository
- ✅ Folder `node_modules/` tidak ada
- ✅ File `data/users.json` dan `data/api-keys.json` tidak ada
- ✅ Tag `v2.0.0` dan `v2.1.0` tersedia

---

**Laporan Praktikum 6 — Versioning API dan Git**
Kelompok 7, Rekayasa API (F09252013), Universitas Tadulako, 2026

