package com.adisyon.app.model

// ── Masa ─────────────────────────────────────────────────────────────────────
data class Masa(
    val id: String = "",
    val numara: Int = 0,
    val alan: String = "Salon",          // "Salon", "Bahçe", "Kapı Önü"
    val dolu: Boolean = false,
    val aktifSiparisId: String = ""
)

// ── Ürün ─────────────────────────────────────────────────────────────────────
data class Urun(
    val id: String = "",
    val ad: String = "",
    val fiyat: Double = 0.0,
    val kategori: String = "Kahve",      // "Kahve", "Tatlı", "İçecek", "Yiyecek"
    val aktif: Boolean = true
)

// ── Sipariş Kalemi ────────────────────────────────────────────────────────────
data class SiparisUrun(
    val urunId: String = "",
    val urunAdi: String = "",
    val fiyat: Double = 0.0,
    var adet: Int = 1
) {
    val toplamFiyat: Double get() = fiyat * adet
}

// ── Sipariş ───────────────────────────────────────────────────────────────────
data class Siparis(
    val id: String = "",
    val masaId: String = "",
    val masaNumarasi: Int = 0,
    val masaAlani: String = "",
    val urunler: List<SiparisUrun> = emptyList(),
    val toplam: Double = 0.0,
    val durum: String = "aktif",         // "aktif", "tamamlandi", "iptal"
    val olusturulmaTarihi: Long = System.currentTimeMillis(),
    val kullaniciEmail: String = ""
)
