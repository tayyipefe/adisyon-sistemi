# La Mondes Cafe POS - Kurulum Rehberi

## 📋 Proje Yapısı

```
cafe adısyo/
├─ cafe-pos.html          # Ana HTML (temiz, sadece struktur)
├─ styles.css             # Tüm CSS stilleri
├─ app.js                 # Tüm JavaScript kodu
├─ database-schema.sql    # Veritabanı şeması
├─ seed-data.sql          # Menü ve demo verileri
└─ README.md             # Bu dosya
```

## 🚀 Hızlı Başlangıç

### 1. Supabase Projesi Ayarla

1. **Supabase Dashboard**'a gidin: https://app.supabase.com
2. Yeni bir proje oluşturun veya mevcut projeyi kullanın
3. **SQL Editor**'a git ve `database-schema.sql` dosyasının içeriğini kopyalayarak çalıştır
4. Ardından `seed-data.sql` dosyasının içeriğini çalıştır

### 2. Supabase Kimlik Bilgilerini Doğrula

`app.js` dosyasında aşağıdaki satırı kontrol et (Satır ~5):

```javascript
const sb = createClient(
  'https://PROJE-ADIN.supabase.co',
  'sb_publishable_kpgRyuBWIqmVTxhOZyRLdw_S4k-qF7c'
);
```

**Not:** Eğer kendi Supabase projenizi kullanıyorsanız, bu kimlik bilgilerini güncelleyin.

### 3. Yerel Sunucu Başlat

```bash
# Python 3 ile basit HTTP sunucusu
python -m http.server 8000

# Veya Node.js'i yüklü ise
npx http-server -p 8000

# Veya PowerShell'de
python -m http.server 8000
```

### 4. Tarayıcıda Aç

```
http://localhost:8000/cafe-pos.html
```

## 📱 Uygulama Ekranları

### 1. **Masalar Ekranı** (Ana Sayfa)
- Salonlar ve masaları göster
- Masaya tıkla → Sipariş ekranına git

### 2. **Sipariş Ekranı**
- Ürün kategorilerini seç
- Ürün ara ve ekle
- Sepete ekle ve miktarını değiştir

### 3. **Ödeme Ekranı**
- Numpad ile tutar gir
- İndirim ve parçalı ödeme seçenekleri
- Nakit/Kart/Karma ödeme seçenekleri

### 4. **Siparişler Ekranı**
- Tüm siparişleri listele
- Filtrele (Aktif, Ödendi, İptal)

### 5. **Satışlar Ekranı**
- Günlük/Haftalık satış istatistikleri
- Gelir detayları
- Tarih aralığı seçimi

### 6. **Ayarlar Ekranı**
- Kategoriler yönet
- Ürünler yönet
- Salonlar yönet
- Masalar yönet
- Kullanıcılar yönet

## 🗄️ Veritabanı Şeması

### Tablolar

| Tablo | Amaç |
|-------|------|
| `salons` | Café salonları (Tuvalet, Dış Mekan, vb.) |
| `tables` | Masa bilgileri |
| `categories` | Ürün kategorileri (İçecekler, Waffle, vb.) |
| `products` | Menü ürünleri |
| `orders` | Siparişler |
| `order_items` | Sipariş kalemerleri |
| `payments` | Ödeme bilgileri |
| `users` | Çalışan bilgileri |

## 📊 Menü İçeriği

### Sıcak İçecekler (17 adet)
- Çay (50₺)
- Türk Kahvesi (120₺)
- Espresso (120₺)
- Latte (160₺)
- Ve 13 diğer içecek...

### Soğuk İçecekler (5 adet)
- Ice Americano (155₺)
- Ice Latte (160₺)
- Ice Cappuccino (165₺)
- Ve 2 diğer...

### Waffle Menüsü (20 adet)
- Sade Waffles (85₺ - 200₺)
- Klasik Waffles (140₺ - 190₺)
- Kampanyalı Waffles (220₺ - 240₺)
- Cup & Double Waffles

## 🔑 Ana Fonksiyonlar

### app.js İçeriği
- **Supabase Bağlantısı:** Güvenli veritabanı erişimi
- **State Management:** Uygulama durumunu yönet
- **Navigation:** 6 ekran arasında gezinti
- **Real-time Updates:** Veritabanı değişiklikleri otomatik yükle
- **CRUD Operasyonları:** Tüm veri yönetimi
- **Ödeme Sistemi:** Nakit, Kart, Karma ödeme

## 🎨 Stil Sistemi (styles.css)

- **Mobile-first Design:** 480px max-width
- **CSS Variables:** Renk ve boyut yönetimi
- **Responsive Grid:** Ürün ve masa gösterileri
- **Smooth Animations:** Transitions ve keyframes
- **Toast Notifications:** Bildirim sistemi

## 🔒 Güvenlik Notları

1. **Publishable Key Güvenlidir:** Frontend'de kullanılacak şekilde tasarlanmıştır
2. **Secret Key Sakla:** `app.js` dosyasında sadece publishable key var
3. **Row Level Security (RLS):** Supabase panelinde tablolar için etkinleştir
4. **CORS:** Supabase otomatik olarak yönetir

## 🛠️ Sorun Giderme

### "Cannot read property 'createClient'"
→ Supabase JS CDN yüklenmedi. `cafe-pos.html` kontrol et

### Veritabanı bağlantısı hatası
→ Supabase kimlik bilgilerini `app.js` satır 5'te kontrol et

### Ürünler gösterilmiyor
→ `seed-data.sql` çalıştırdığını kontrol et

### Stil yüklenmedi
→ Sunucudan `styles.css` dosyasının erişilebilir olduğunu kontrol et

## 📝 Notlar

- **HTML:** Tam semantik, CSS/JS ayırılmış
- **CSS:** 500+ satır, mobile-optimized
- **JavaScript:** 1100+ satır, modüler fonksiyonlar
- **Supabase:** PostgreSQL gücü ile gerçek veritabanı

## 📄 Lisans

La Mondes Cafe - POS Sistemi
