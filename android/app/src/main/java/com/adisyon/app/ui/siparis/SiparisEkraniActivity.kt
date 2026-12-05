package com.adisyon.app.ui.siparis

import android.os.Bundle
import android.view.View
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.adisyon.app.databinding.ActivitySiparisEkraniBinding
import com.adisyon.app.model.Siparis
import com.adisyon.app.model.SiparisUrun
import com.adisyon.app.model.Urun
import com.adisyon.app.repository.FirebaseRepository
import kotlinx.coroutines.launch

class SiparisEkraniActivity : AppCompatActivity() {

    companion object {
        const val EXTRA_MASA_ID     = "masa_id"
        const val EXTRA_MASA_NUMARA = "masa_numara"
        const val EXTRA_MASA_ALAN   = "masa_alan"
        const val EXTRA_DOLU        = "dolu"
        const val EXTRA_SIPARIS_ID  = "siparis_id"
    }

    private lateinit var binding: ActivitySiparisEkraniBinding
    private val repo = FirebaseRepository()

    private val masaId:     String  by lazy { intent.getStringExtra(EXTRA_MASA_ID) ?: "" }
    private val masaNumara: Int     by lazy { intent.getIntExtra(EXTRA_MASA_NUMARA, 0) }
    private val masaAlan:   String  by lazy { intent.getStringExtra(EXTRA_MASA_ALAN) ?: "" }
    private val masaDolu:   Boolean by lazy { intent.getBooleanExtra(EXTRA_DOLU, false) }
    private val siparisId:  String  by lazy { intent.getStringExtra(EXTRA_SIPARIS_ID) ?: "" }

    private val sepet = mutableListOf<SiparisUrun>()
    private var tumUrunler: List<Urun> = emptyList()
    private var secilenKategori = "Tümü"
    private var mevcutSiparis: Siparis? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivitySiparisEkraniBinding.inflate(layoutInflater)
        setContentView(binding.root)

        baslikAyarla()
        urunleriYukle()
        setupButtons()

        // Eğer masa zaten doluysa mevcut siparişi getir
        if (masaDolu && siparisId.isNotEmpty()) {
            mevcutSiparisiYukle()
        }
    }

    private fun baslikAyarla() {
        binding.tvBaslik.text = "Masa $masaNumara  •  $masaAlan"
        binding.toolbar.setNavigationOnClickListener { finish() }
    }

    private fun urunleriYukle() {
        lifecycleScope.launch {
            val sonuc = repo.urunleriGetir()
            if (sonuc.isSuccess) {
                tumUrunler = sonuc.getOrDefault(emptyList())
                kategorileriOlustur()
                urunleriFiltrele()
            } else {
                Toast.makeText(this@SiparisEkraniActivity, "Ürünler yüklenemedi", Toast.LENGTH_SHORT).show()
            }
        }
    }

    private fun kategorileriOlustur() {
        val kategoriler = listOf("Tümü") + tumUrunler.map { it.kategori }.distinct().sorted()
        val adapter = KategoriAdapter(kategoriler) { kategori ->
            secilenKategori = kategori
            urunleriFiltrele()
        }
        binding.rvKategoriler.adapter = adapter
    }

    private fun urunleriFiltrele() {
        val filtreliUrunler = if (secilenKategori == "Tümü") {
            tumUrunler
        } else {
            tumUrunler.filter { it.kategori == secilenKategori }
        }

        val adapter = UrunAdapter(filtreliUrunler) { urun ->
            sepeteEkle(urun)
        }
        binding.rvUrunler.adapter = adapter
    }

    private fun sepeteEkle(urun: Urun) {
        val mevcutKalem = sepet.find { it.urunId == urun.id }
        if (mevcutKalem != null) {
            mevcutKalem.adet++
        } else {
            sepet.add(SiparisUrun(
                urunId  = urun.id,
                urunAdi = urun.ad,
                fiyat   = urun.fiyat,
                adet    = 1
            ))
        }
        sepetGuncelle()
    }

    private fun sepetteCikar(urunId: String) {
        val kalem = sepet.find { it.urunId == urunId } ?: return
        if (kalem.adet > 1) {
            kalem.adet--
        } else {
            sepet.remove(kalem)
        }
        sepetGuncelle()
    }

    private fun sepetGuncelle() {
        val adapter = SecilenUrunAdapter(sepet) { urunId -> sepetteCikar(urunId) }
        binding.rvSepet.adapter = adapter

        val toplam = sepet.sumOf { it.toplamFiyat }
        binding.tvToplam.text = "Toplam: ₺%.2f".format(toplam)
        binding.btnSiparisOlustur.isEnabled = sepet.isNotEmpty()

        binding.sepetGroup.visibility = if (sepet.isNotEmpty()) View.VISIBLE else View.GONE
    }

    private fun mevcutSiparisiYukle() {
        lifecycleScope.launch {
            mevcutSiparis = repo.masayaGoreSiparis(masaId)
            mevcutSiparis?.let { siparis ->
                // Mevcut ürünleri sepete yükle
                sepet.clear()
                sepet.addAll(siparis.urunler.map { it.copy() })
                sepetGuncelle()
                binding.btnSiparisTamamla.visibility = View.VISIBLE
                binding.btnSiparisIptal.visibility   = View.VISIBLE
            }
        }
    }

    private fun setupButtons() {
        binding.btnSiparisOlustur.setOnClickListener {
            siparisOlusturOnay()
        }
        binding.btnSiparisTamamla.setOnClickListener {
            siparisTamamlaOnay()
        }
        binding.btnSiparisIptal.setOnClickListener {
            siparisIptalOnay()
        }
    }

    private fun siparisOlusturOnay() {
        val toplam = sepet.sumOf { it.toplamFiyat }
        AlertDialog.Builder(this)
            .setTitle("Sipariş Onayla")
            .setMessage("Masa $masaNumara için ₺%.2f tutarında sipariş oluşturulsun mu?".format(toplam))
            .setPositiveButton("Evet") { _, _ -> siparisOlustur() }
            .setNegativeButton("İptal", null)
            .show()
    }

    private fun siparisOlustur() {
        val kullanici = repo.mevcutKullanici()?.email ?: ""
        val siparis = Siparis(
            masaId           = masaId,
            masaNumarasi     = masaNumara,
            masaAlani        = masaAlan,
            urunler          = sepet.toList(),
            toplam           = sepet.sumOf { it.toplamFiyat },
            kullaniciEmail   = kullanici
        )

        lifecycleScope.launch {
            val sonuc = repo.siparisOlustur(siparis)
            if (sonuc.isSuccess) {
                Toast.makeText(this@SiparisEkraniActivity, "Sipariş oluşturuldu ✓", Toast.LENGTH_SHORT).show()
                finish()
            } else {
                Toast.makeText(this@SiparisEkraniActivity, "Hata: ${sonuc.exceptionOrNull()?.message}", Toast.LENGTH_LONG).show()
            }
        }
    }

    private fun siparisTamamlaOnay() {
        val siparis = mevcutSiparis ?: return
        AlertDialog.Builder(this)
            .setTitle("Siparişi Tamamla")
            .setMessage("Masa $masaNumara siparişi tamamlanıp hesap kesilsin mi?")
            .setPositiveButton("Evet") { _, _ ->
                lifecycleScope.launch {
                    val sonuc = repo.siparisTamamla(siparis.id, masaId)
                    if (sonuc.isSuccess) {
                        Toast.makeText(this@SiparisEkraniActivity, "Hesap kesildi ✓", Toast.LENGTH_SHORT).show()
                        finish()
                    }
                }
            }
            .setNegativeButton("İptal", null)
            .show()
    }

    private fun siparisIptalOnay() {
        val siparis = mevcutSiparis ?: return
        AlertDialog.Builder(this)
            .setTitle("Siparişi İptal Et")
            .setMessage("Masa $masaNumara siparişi iptal edilsin mi?")
            .setPositiveButton("İptal Et") { _, _ ->
                lifecycleScope.launch {
                    val sonuc = repo.siparisIptalEt(siparis.id, masaId)
                    if (sonuc.isSuccess) {
                        Toast.makeText(this@SiparisEkraniActivity, "Sipariş iptal edildi", Toast.LENGTH_SHORT).show()
                        finish()
                    }
                }
            }
            .setNegativeButton("Vazgeç", null)
            .show()
    }
}
