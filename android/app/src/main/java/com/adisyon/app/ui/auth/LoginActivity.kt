package com.adisyon.app.ui.auth

import android.content.Intent
import android.os.Bundle
import android.view.View
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.adisyon.app.databinding.ActivityLoginBinding
import com.adisyon.app.repository.FirebaseRepository
import com.adisyon.app.ui.main.MainActivity
import kotlinx.coroutines.launch

class LoginActivity : AppCompatActivity() {

    private lateinit var binding: ActivityLoginBinding
    private val repo = FirebaseRepository()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Zaten giriş yapılmışsa direkt ana ekrana git
        if (repo.mevcutKullanici() != null) {
            anaEkranaGit()
            return
        }

        binding = ActivityLoginBinding.inflate(layoutInflater)
        setContentView(binding.root)

        binding.btnGiris.setOnClickListener { girisYap() }
        binding.tvKayitOl.setOnClickListener {
            startActivity(Intent(this, RegisterActivity::class.java))
        }
    }

    private fun girisYap() {
        val email = binding.etEmail.text.toString().trim()
        val sifre = binding.etSifre.text.toString().trim()

        if (email.isEmpty() || sifre.isEmpty()) {
            Toast.makeText(this, "E-posta ve şifre boş olamaz", Toast.LENGTH_SHORT).show()
            return
        }

        yukleniyorGoster(true)

        lifecycleScope.launch {
            val sonuc = repo.girisYap(email, sifre)
            yukleniyorGoster(false)

            if (sonuc.isSuccess) {
                anaEkranaGit()
            } else {
                val hata = sonuc.exceptionOrNull()?.localizedMessage ?: "Giriş başarısız"
                Toast.makeText(this@LoginActivity, hata, Toast.LENGTH_LONG).show()
            }
        }
    }

    private fun yukleniyorGoster(goster: Boolean) {
        binding.progressBar.visibility = if (goster) View.VISIBLE else View.GONE
        binding.btnGiris.isEnabled = !goster
    }

    private fun anaEkranaGit() {
        startActivity(Intent(this, MainActivity::class.java))
        finish()
    }
}
