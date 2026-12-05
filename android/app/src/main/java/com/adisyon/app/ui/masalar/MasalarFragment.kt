package com.adisyon.app.ui.masalar

import android.content.Intent
import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.fragment.app.Fragment
import androidx.lifecycle.lifecycleScope
import com.adisyon.app.databinding.FragmentMasalarBinding
import com.adisyon.app.model.Masa
import com.adisyon.app.repository.FirebaseRepository
import com.adisyon.app.ui.siparis.SiparisEkraniActivity
import com.google.android.material.tabs.TabLayout
import kotlinx.coroutines.flow.launchIn
import kotlinx.coroutines.flow.onEach

class MasalarFragment : Fragment() {

    private var _binding: FragmentMasalarBinding? = null
    private val binding get() = _binding!!
    private val repo = FirebaseRepository()

    private val alanlar = listOf("Tümü", "Salon", "Bahçe", "Kapı Önü")
    private var tumMasalar: List<Masa> = emptyList()
    private var secilenAlan = "Tümü"

    override fun onCreateView(inflater: LayoutInflater, container: ViewGroup?, savedInstanceState: Bundle?): View {
        _binding = FragmentMasalarBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)
        tablariOlustur()
        masalariDinle()
    }

    private fun tablariOlustur() {
        alanlar.forEach { alan ->
            binding.tabLayout.addTab(binding.tabLayout.newTab().setText(alan))
        }
        binding.tabLayout.addOnTabSelectedListener(object : TabLayout.OnTabSelectedListener {
            override fun onTabSelected(tab: TabLayout.Tab) {
                secilenAlan = alanlar[tab.position]
                masalariFiltrele()
            }
            override fun onTabUnselected(tab: TabLayout.Tab) {}
            override fun onTabReselected(tab: TabLayout.Tab) {}
        })
    }

    private fun masalariDinle() {
        repo.masalariDinle()
            .onEach { masalar ->
                tumMasalar = masalar
                masalariFiltrele()
            }
            .launchIn(viewLifecycleOwner.lifecycleScope)
    }

    private fun masalariFiltrele() {
        val filtrelenenMasalar = if (secilenAlan == "Tümü") {
            tumMasalar
        } else {
            tumMasalar.filter { it.alan == secilenAlan }
        }
        masaAdapteriniGuncelle(filtrelenenMasalar)
    }

    private fun masaAdapteriniGuncelle(masalar: List<Masa>) {
        val adapter = MasaAdapter(masalar) { masa ->
            val intent = Intent(requireContext(), SiparisEkraniActivity::class.java).apply {
                putExtra(SiparisEkraniActivity.EXTRA_MASA_ID,      masa.id)
                putExtra(SiparisEkraniActivity.EXTRA_MASA_NUMARA,  masa.numara)
                putExtra(SiparisEkraniActivity.EXTRA_MASA_ALAN,    masa.alan)
                putExtra(SiparisEkraniActivity.EXTRA_DOLU,         masa.dolu)
                putExtra(SiparisEkraniActivity.EXTRA_SIPARIS_ID,   masa.aktifSiparisId)
            }
            startActivity(intent)
        }
        binding.rvMasalar.adapter = adapter

        // Özet güncelle
        val doluSayisi = masalar.count { it.dolu }
        binding.tvOzet.text = "${masalar.size} masa  •  $doluSayisi dolu  •  ${masalar.size - doluSayisi} boş"
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
