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
   git clone https://github.com/Lin777-kripto/api-wisata-sulteng.git
   cd api-wisata-sulteng
   npm install
   ```

2. **Buat file `.env`:**
   ```
   TOKEN_SECRET=kalimat-rahasia-min-32-char
   ```

3. **Buat file `data/users.json` (gunakan buat-user.js):**
   ```bash
   node buat-user.js admin admin2026 admin
   node buat-user.js editor editor2026 editor
   node buat-user.js viewer viewer2026 viewer
   ```

4. **Buat file `data/api-keys.json`:**
   ```json
   [
     { "client": "Aplikasi Wisata Sulteng (Android)", "key": "sulteng-mobile-7f3a9c21" },
     { "client": "Website Dinas Pariwisata", "key": "sulteng-web-b84d1c06" }
   ]
   ```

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

| Method | Endpoint | Deskripsi | Auth |
|---|---|---|---|
| POST | `/login` | Login dan dapatkan token | API Key |
| GET | `/v1/destinations` | Daftar destinasi (v1) | API Key |
| GET | `/v2/destinations` | Daftar destinasi (v2) | API Key |
| GET | `/v2/regions` | Daftar region (v2 only) | API Key |
| POST | `/graphql` | Query GraphQL | API Key |

## Contoh Request

### Login
```bash
curl -X POST http://localhost:7777/login \
  -H "x-api-key: sulteng-mobile-7f3a9c21" \
  -H "Content-Type: application/json" \
  -d '{"username":"editor","password":"editor2026"}'
```

### GET Destinasi (v1)
```bash
curl http://localhost:7777/v1/destinations/1 \
  -H "x-api-key: sulteng-mobile-7f3a9c21"
```

### GET Destinasi (v2)
```bash
curl http://localhost:7777/v2/destinations/1 \
  -H "x-api-key: sulteng-mobile-7f3a9c21"
```

### GraphQL Query
```bash
curl -X POST http://localhost:7777/graphql \
  -H "x-api-key: sulteng-mobile-7f3a9c21" \
  -H "Content-Type: application/json" \
  -d '{"query":"{ destinations { name } }"}'
```

## Struktur Project

```
.
├── server.js              ← Server API utama
├── bedah-token.js         ← Utility untuk bedah JWT
├── buat-user.js           ← Script buat user dengan password hashing
├── data/
│   ├── destinations.json  ← Data destinasi
│   ├── regions.json       ← Data region/daerah
│   ├── users.json         ← Data pengguna (auto-generated)
│   └── api-keys.json      ← API keys untuk client
├── package.json
└── README.md
```

## Credentials Default

| Username | Password | Role |
|---|---|---|
| admin | admin2026 | admin |
| editor | editor2026 | editor |
| viewer | viewer2026 | viewer |

## Contributing

Praktikum Rekayasa API — Universitas Tadulako, Kelompok 7

**Anggota:**
- Linolian (F5512520060)
- Abdul Aziz (F5512520065)
- Abdullah Hanif (F5512520055)
- Ryan Prasetya (F5512520053)
- Yusuf Satrio Yudho (F5512520070)

## License

MIT
