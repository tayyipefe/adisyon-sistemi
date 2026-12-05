package com.adisyon.app.ui.siparisler

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.Toast
import androidx.fragment.app.Fragment
import androidx.lifecycle.lifecycleScope
import com.adisyon.app.databinding.FragmentSiparislerBinding
import com.adisyon.app.model.Siparis
import com.adisyon.app.repository.FirebaseRepository
import kotlinx.coroutines.flow.launchIn
import kotlinx.coroutines.flow.onEach
import kotlinx.coroutines.launch

class SiparislerFragment : Fragment() {

    private var _binding: FragmentSiparislerBinding? = null
    private val binding get() = _binding!!
    private val repo = FirebaseRepository()

    override fun onCreateView(inflater: LayoutInflater, container: ViewGroup?, savedInstanceState: Bundle?): View {
        _binding = FragmentSiparislerBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)
        aktifSiparislereDinle()
    }

    private fun aktifSiparislereDinle() {
        repo.aktifSiparislerDinle()
            .onEach { siparisler ->
                listeyiGuncelle(siparisler)
            }
            .launchIn(viewLifecycleOwner.lifecycleScope)
    }

    private fun listeyiGuncelle(siparisler: List<Siparis>) {
        binding.tvAktifSayi.text = "${siparisler.size} Aktif Sipariş"

        if (siparisler.isEmpty()) {
            binding.tvBos.visibility  = View.VISIBLE
            binding.rvSiparisler.visibility = View.GONE
        } else {
            binding.tvBos.visibility  = View.GONE
            binding.rvSiparisler.visibility = View.VISIBLE

            val adapter = SiparisAdapter(
                siparisler   = siparisler,
                onTamamla    = { siparis -> siparisIslemi(siparis, tamamla = true) },
                onIptal      = { siparis -> siparisIslemi(siparis, tamamla = false) }
            )
            binding.rvSiparisler.adapter = adapter
        }
    }

    private fun siparisIslemi(siparis: Siparis, tamamla: Boolean) {
        lifecycleScope.launch {
            val sonuc = if (tamamla) {
                repo.siparisTamamla(siparis.id, siparis.masaId)
            } else {
                repo.siparisIptalEt(siparis.id, siparis.masaId)
            }
            if (sonuc.isFailure) {
                Toast.makeText(requireContext(), "İşlem başarısız", Toast.LENGTH_SHORT).show()
            }
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
