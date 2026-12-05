package com.adisyon.app.ui.satislar

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.Toast
import androidx.fragment.app.Fragment
import androidx.lifecycle.lifecycleScope
import com.adisyon.app.databinding.FragmentSatislarBinding
import com.adisyon.app.model.Siparis
import com.adisyon.app.repository.FirebaseRepository
import kotlinx.coroutines.launch

class SatislarFragment : Fragment() {

    private var _binding: FragmentSatislarBinding? = null
    private val binding get() = _binding!!
    private val repo = FirebaseRepository()

    override fun onCreateView(inflater: LayoutInflater, container: ViewGroup?, savedInstanceState: Bundle?): View {
        _binding = FragmentSatislarBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        binding.btnGunluk.setOnClickListener  { gunlukSatislariGetir() }
        binding.btnHaftalik.setOnClickListener { haftalikSatislariGetir() }

        // Sayfa açılınca günlük göster
        gunlukSatislariGetir()
    }

    private fun gunlukSatislariGetir() {
        binding.btnGunluk.isSelected   = true
        binding.btnHaftalik.isSelected = false
        lifecycleScope.launch {
            val sonuc = repo.gunlukSatislariGetir()
            if (sonuc.isSuccess) {
                satislariGoster(sonuc.getOrDefault(emptyList()), "Bugün")
            } else {
                hataGoster()
            }
        }
    }

    private fun haftalikSatislariGetir() {
        binding.btnGunluk.isSelected   = false
        binding.btnHaftalik.isSelected = true
        lifecycleScope.launch {
            val sonuc = repo.haftalikSatislariGetir()
            if (sonuc.isSuccess) {
                satislariGoster(sonuc.getOrDefault(emptyList()), "Bu Hafta")
            } else {
                hataGoster()
            }
        }
    }

    private fun satislariGoster(siparisler: List<Siparis>, donem: String) {
        val toplamCiro     = siparisler.sumOf { it.toplam }
        val siparisSayisi  = siparisler.size
        val ortalamaHesap  = if (siparisSayisi > 0) toplamCiro / siparisSayisi else 0.0

        binding.tvDonem.text          = donem
        binding.tvToplamCiro.text     = "₺%.2f".format(toplamCiro)
        binding.tvSiparisSayisi.text  = "$siparisSayisi Sipariş"
        binding.tvOrtalamaHesap.text  = "Ort. ₺%.2f".format(ortalamaHesap)

        // En çok satan ürünler
        val urunSayilari = mutableMapOf<String, Int>()
        siparisler.forEach { siparis ->
            siparis.urunler.forEach { kalem ->
                urunSayilari[kalem.urunAdi] =
                    (urunSayilari[kalem.urunAdi] ?: 0) + kalem.adet
            }
        }

        val enCokSatanlar = urunSayilari.entries
            .sortedByDescending { it.value }
            .take(5)

        val adapter = EnCokSatanAdapter(enCokSatanlar)
        binding.rvEnCokSatan.adapter = adapter

        binding.layoutBos.visibility = if (siparisler.isEmpty()) View.VISIBLE else View.GONE
        binding.layoutIcerik.visibility = if (siparisler.isNotEmpty()) View.VISIBLE else View.GONE
    }

    private fun hataGoster() {
        Toast.makeText(requireContext(), "Veriler yüklenemedi", Toast.LENGTH_SHORT).show()
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
