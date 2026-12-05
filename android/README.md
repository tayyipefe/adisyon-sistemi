# 📱 Adisyon — Kafe Yönetim Uygulaması

Android tabanlı, gerçek zamanlı kafe & restoran sipariş yönetim sistemi.

---

## 🗂️ Proje Yapısı

```
AdisyonApp/
├── app/
│   ├── src/main/
│   │   ├── java/com/adisyon/app/
│   │   │   ├── model/
│   │   │   │   └── Models.kt               ← Masa, Urun, Siparis veri modelleri
│   │   │   ├── repository/
│   │   │   │   └── FirebaseRepository.kt   ← Tüm Firebase işlemleri
│   │   │   └── ui/
│   │   │       ├── auth/
│   │   │       │   ├── LoginActivity.kt
│   │   │       │   └── RegisterActivity.kt
│   │   │       ├── main/
│   │   │       │   └── MainActivity.kt     ← BottomNavigation ana ekran
│   │   │       ├── masalar/
│   │   │       │   ├── MasalarFragment.kt  ← Gerçek zamanlı masa görünümü
│   │   │       │   └── MasaAdapter.kt
│   │   │       ├── siparis/
│   │   │       │   ├── SiparisEkraniActivity.kt ← Sepet + sipariş verme
│   │   │       │   └── Adapters.kt         ← Ürün, Kategori, Sepet adaptörleri
│   │   │       ├── siparisler/
│   │   │       │   ├── SiparislerFragment.kt ← Aktif sipariş listesi (canlı)
│   │   │       │   └── SiparisAdapter.kt
│   │   │       ├── satislar/
│   │   │       │   ├── SatislarFragment.kt ← Günlük/haftalık ciro analizi
│   │   │       │   └── EnCokSatanAdapter.kt
│   │   │       └── ayarlar/
│   │   │           └── AyarlarFragment.kt  ← Kullanıcı bilgisi + çıkış
│   │   ├── res/
│   │   │   ├── layout/                     ← Tüm ekran XML layout'ları
│   │   │   ├── drawable/                   ← Vector ikonlar + arka planlar
│   │   │   ├── color/                      ← State-aware renk seçiciler
│   │   │   ├── menu/
│   │   │   │   └── bottom_nav_menu.xml
│   │   │   └── values/
│   │   │       ├── colors.xml
│   │   │       ├── strings.xml
│   │   │       └── themes.xml
│   │   └── AndroidManifest.xml
│   ├── build.gradle                        ← Bağımlılıklar burada
│   └── proguard-rules.pro
├── build.gradle
├── settings.gradle
├── gradle.properties
├── FIREBASE_KURULUM.md                     ← Adım adım kurulum rehberi
└── README.md
```

---

## 🚀 Kurulum Adımları

### 1. Firebase Kurulumu
`FIREBASE_KURULUM.md` dosyasını takip et — sadece 5 adım.

### 2. Android Studio'da Aç
```
File → Open → AdisyonApp klasörünü seç → OK
```
Gradle sync otomatik başlar (~1-2 dakika).

### 3. `google-services.json` Dosyası
Firebase Console'dan indirdiğin dosyayı `app/` klasörüne koy.
Bu dosya **olmadan uygulama çalışmaz.**

### 4. Çalıştır
Emülatör veya gerçek telefon bağla → ▶ Run

---

## ⚙️ Kullanılan Teknolojiler

| Teknoloji | Kullanım Amacı |
|---|---|
| **Kotlin** | Ana programlama dili |
| **Android Studio** | Geliştirme ortamı |
| **Firebase Authentication** | E-posta/şifre ile giriş |
| **Firebase Firestore** | Gerçek zamanlı veritabanı |
| **Coroutines + Flow** | Asenkron işlemler |
| **ViewBinding** | XML ↔ Kotlin bağlantısı |
| **Material Components** | UI bileşenleri |
| **RecyclerView** | Liste ekranları |

---

## 🔥 Firebase Veri Yapısı

```
firestore/
├── masalar/{masaId}
│     numara, alan, dolu, aktifSiparisId
│
├── urunler/{urunId}
│     ad, fiyat, kategori, aktif
│
└── siparisler/{siparisId}
      masaId, masaNumarasi, masaAlani,
      urunler[], toplam, durum,
      olusturulmaTarihi, kullaniciEmail
```

---

## 📱 Ekranlar

| Ekran | Açıklama |
|---|---|
| **Login** | E-posta/şifre ile giriş |
| **Kayıt** | Yeni hesap oluşturma |
| **Masalar** | Salon/Bahçe/Kapı Önü sekmeleri, dolu/boş renk kodlaması |
| **Sipariş Ekranı** | Kategori filtreli ürün seçimi, sepet yönetimi |
| **Siparişler** | Gerçek zamanlı aktif sipariş listesi |
| **Satışlar** | Günlük/haftalık ciro, en çok satanlar |
| **Ayarlar** | Kullanıcı bilgisi, çıkış |

---

## 🔄 Gerçek Zamanlı Çalışma

Uygulama **Firestore SnapshotListener** kullanır:
- Masalar ekranı → anlık dolu/boş güncelleme
- Siparişler ekranı → yeni sipariş gelince otomatik listelenir
- Bir cihazdaki değişiklik **tüm cihazlarda** anında yansır

---

## 📦 Yayınlama

```
Build → Generate Signed Bundle / APK
→ Android App Bundle (AAB) seç
→ Keystore oluştur / mevcut olanı kullan
→ Google Play Console'a yükle
```

---

## 🛠️ Geliştirme Notları

- **minSdk 26** (Android 8.0 ve üzeri)
- ViewBinding aktif — `findViewById` kullanılmıyor
- Repository Pattern — UI doğrudan Firebase'e erişmiyor
- Coroutines `lifecycleScope` ile kullanılıyor — bellek sızıntısı yok
- Fragment'larda `_binding = null` onDestroyView'da temizleniyor
