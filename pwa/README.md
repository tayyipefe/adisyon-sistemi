# Adisyo Prototip

Bu klasor, kafe ve restoranlar icin masa ve adisyon yonetimi prototipidir.

## VS Code ile calistirma

1. VS Code ile `work/adisyon-app` klasorunu ac.
2. `index.html` dosyasini tarayicida ac.
3. Daha iyi PWA denemesi icin klasorde yerel sunucu baslat:

```powershell
python -m http.server 5500
```

Sonra tarayicida `http://localhost:5500` adresine gir.

## Demo girisleri

- Yonetici: `demo` / `1234`
- Garson: `demo` / `1111`

## Bu surumde olanlar

- Masa acma ve masa durumlari
- Siparis ekleme, adet artirma ve azaltma
- Hesap bekliyor ve hesabi kapatma
- Masa birlestirme
- Menu kategori ve urun yonetimi
- Garson ve yonetici hesaplari
- Gunluk, haftalik, aylik raporlar

## Sonraki teknik adim

Bu prototip veriyi tarayicinin `localStorage` alaninda tutar. Gercek urune gecis icin
bir sonraki adim Supabase veya PostgreSQL ile veritabani, kullanici girisi ve
multi-tenant veri ayrimini eklemektir.
