# 🔥 Firebase Kurulum Rehberi

## 1. Firebase Console'da Proje Oluştur

1. https://console.firebase.google.com adresine git
2. "Proje Ekle" → proje adı: **Adisyon**
3. Google Analytics → isteğe bağlı, "Sonra" diyebilirsin

---

## 2. Android Uygulaması Ekle

1. Sol menü → ⚙️ Proje Ayarları → "Uygulama Ekle" → Android simgesi
2. **Paket adı:** `com.adisyon.app`
3. Uygulama adı: Adisyon
4. **SHA-1 parmak izi** (opsiyonel, şimdilik boş bırak)
5. "Uygulama Kaydet" → **`google-services.json`** dosyasını indir
6. Bu dosyayı projenin **`app/`** klasörüne koy:
   ```
   AdisyonApp/
   └── app/
       ├── google-services.json  ← BURAYA
       ├── build.gradle
       └── src/...
   ```

---

## 3. Firebase Authentication Aç

1. Sol menü → **Authentication** → "Başlayın"
2. **Sign-in method** sekmesi → **E-posta/Şifre** → Etkinleştir → Kaydet

---

## 4. Firestore Database Oluştur

1. Sol menü → **Firestore Database** → "Veritabanı oluştur"
2. Konum: `europe-west1` (Avrupa, Türkiye'ye en yakın)
3. Başlangıç modu: **Test modu** (geliştirme için, 30 gün)

---

## 5. Firestore Güvenlik Kuralları (Yayın öncesi değiştir!)

Firebase Console → Firestore → **Kurallar** sekmesi:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Sadece giriş yapmış kullanıcılar erişebilir
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

---

## 6. Firestore Veri Yapısı

Uygulama ilk açıldığında masaları ve ürünleri otomatik oluşturur.
Ama elle de oluşturabilirsin:

```
📁 masalar/
  📄 {masaId}
    - numara: 1
    - alan: "Salon"       // "Salon" | "Bahçe" | "Kapı Önü"
    - dolu: false
    - aktifSiparisId: ""

📁 urunler/
  📄 {urunId}
    - ad: "Latte"
    - fiyat: 65.0
    - kategori: "Kahve"   // "Kahve" | "İçecek" | "Tatlı" | "Yiyecek"
    - aktif: true

📁 siparisler/
  📄 {siparisId}
    - masaId: "abc123"
    - masaNumarasi: 3
    - masaAlani: "Salon"
    - urunler: [
        { urunId, urunAdi, fiyat, adet }
      ]
    - toplam: 125.0
    - durum: "aktif"      // "aktif" | "tamamlandi" | "iptal"
    - olusturulmaTarihi: 1712345678000   (timestamp ms)
    - kullaniciEmail: "garson@kafe.com"
```

---

## 7. Projeyi Android Studio'da Aç

1. Android Studio → **"Open"** → `AdisyonApp` klasörünü seç
2. Gradle sync otomatik başlar (bekliyorsun)
3. `google-services.json` dosyasının `app/` içinde olduğundan emin ol
4. **Run** ▶ → emülatör veya gerçek telefon

---

## ✅ Kontrol Listesi

- [ ] `google-services.json` → `app/` klasöründe
- [ ] Firebase Authentication → E-posta/Şifre etkin
- [ ] Firestore → Test modunda açık
- [ ] Firestore güvenlik kuralları güncellendi
- [ ] `app/build.gradle` → Firebase BOM bağımlılıkları var
- [ ] `build.gradle` (proje) → `google-services` plugin var
- [ ] Gradle sync hatasız tamamlandı
