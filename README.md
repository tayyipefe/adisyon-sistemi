# Adisyon Sistemi — Kafe ve Restoran Sipariş Yönetimi

![Kotlin](https://img.shields.io/badge/Kotlin-7F52FF?style=flat-square&logo=kotlin&logoColor=white) ![Android](https://img.shields.io/badge/Android-3DDC84?style=flat-square&logo=android&logoColor=white) ![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=flat-square&logo=firebase&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=white) ![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=flat-square&logo=supabase&logoColor=white) ![PWA](https://img.shields.io/badge/PWA-5A0FC8?style=flat-square&logo=pwa&logoColor=white)

Kafe ve restoranlarda masa, sipariş ve ciro takibi için üç farklı yolla geliştirdiğim adisyon sistemi:
bir Android uygulaması, bir web kasa ekranı ve çevrimdışı çalışan bir PWA prototipi.

| Klasör | Ne | Teknoloji |
|---|---|---|
| [`android/`](android) | Garson ve kasa için Android uygulaması | Kotlin, Firebase Auth, Cloud Firestore |
| [`web/`](web) | Tarayıcıda çalışan kasa (POS) ekranı | HTML, CSS, JavaScript, Supabase |
| [`pwa/`](pwa) | Telefona kurulabilen masa/adisyon prototipi | PWA, Service Worker |

## Android uygulaması

- Giriş ve kayıt (Firebase Authentication)
- Masaların durumunu gerçek zamanlı gösteren masa ekranı
- Kategori, ürün ve sepet ile sipariş verme
- Aktif siparişlerin canlı listesi
- Günlük ve haftalık ciro, en çok satan ürünler
- Android 8.0 (API 26) ve üzeri; Firebase kurulumu: [android/FIREBASE_KURULUM.md](android/FIREBASE_KURULUM.md)

## Web kasa ekranı

- Masa, ürün ve sipariş yönetimi; kullanıcı rolleri
- Supabase veritabanı: `web/database-schema.sql`, örnek veri: `web/seed-data.sql`
- Kurulum: [web/README.md](web/README.md)

## PWA prototipi

- İnternet olmadan da açılan, telefona eklenebilen masa ve adisyon ekranı
- Çalıştırma: `pwa` klasöründe `python -m http.server 5500`, sonra `http://localhost:5500`

---
Geliştiren: [Tayyip Efe Güneş](https://github.com/tayyipefe) · Bilgisayar Programcısı
