package com.adisyon.app.ui.ayarlar

import android.content.Intent
import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.appcompat.app.AlertDialog
import androidx.fragment.app.Fragment
import com.adisyon.app.databinding.FragmentAyarlarBinding
import com.adisyon.app.repository.FirebaseRepository
import com.adisyon.app.ui.auth.LoginActivity

class AyarlarFragment : Fragment() {

    private var _binding: FragmentAyarlarBinding? = null
    private val binding get() = _binding!!
    private val repo = FirebaseRepository()

    override fun onCreateView(inflater: LayoutInflater, container: ViewGroup?, savedInstanceState: Bundle?): View {
        _binding = FragmentAyarlarBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        // Kullanıcı bilgisini göster
        val kullanici = repo.mevcutKullanici()
        binding.tvEmail.text    = kullanici?.email ?: "—"
        binding.tvKullaniciId.text = "ID: ${kullanici?.uid?.take(8)}..."

        binding.btnCikis.setOnClickListener { cikisOnay() }
    }

    private fun cikisOnay() {
        AlertDialog.Builder(requireContext())
            .setTitle("Çıkış Yap")
            .setMessage("Hesabınızdan çıkış yapmak istediğinize emin misiniz?")
            .setPositiveButton("Çıkış Yap") { _, _ ->
                repo.cikisYap()
                startActivity(Intent(requireContext(), LoginActivity::class.java))
                requireActivity().finishAffinity()
            }
            .setNegativeButton("İptal", null)
            .show()
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
