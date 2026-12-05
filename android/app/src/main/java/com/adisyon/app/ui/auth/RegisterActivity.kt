package com.adisyon.app.ui.auth

import android.content.Intent
import android.os.Bundle
import android.view.View
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.lifecycle.lifecycleScope
import com.adisyon.app.databinding.ActivityRegisterBinding
import com.adisyon.app.repository.FirebaseRepository
import com.adisyon.app.ui.main.MainActivity
import kotlinx.coroutines.launch

class RegisterActivity : AppCompatActivity() {

    private lateinit var binding: ActivityRegisterBinding
    private val repo = FirebaseRepository()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityRegisterBinding.inflate(layoutInflater)
        setContentView(binding.root)

        binding.btnKayit.setOnClickListener { kayitOl() }
        binding.tvGirisYap.setOnClickListener { finish() }
    }

    private fun kayitOl() {
        val email  = binding.etEmail.text.toString().trim()
        val sifre  = binding.etSifre.text.toString().trim()
        val sifre2 = binding.etSifreTekrar.text.toString().trim()

        when {
            email.isEmpty() || sifre.isEmpty() ->
                Toast.makeText(this, "Tüm alanları doldurun", Toast.LENGTH_SHORT).show()
            sifre != sifre2 ->
                Toast.makeText(this, "Şifreler eşleşmiyor", Toast.LENGTH_SHORT).show()
            sifre.length < 6 ->
                Toast.makeText(this, "Şifre en az 6 karakter olmalı", Toast.LENGTH_SHORT).show()
            else -> {
                yukleniyorGoster(true)
                lifecycleScope.launch {
                    val sonuc = repo.kayitOl(email, sifre)
                    yukleniyorGoster(false)
                    if (sonuc.isSuccess) {
                        Toast.makeText(this@RegisterActivity, "Kayıt başarılı!", Toast.LENGTH_SHORT).show()
                        startActivity(Intent(this@RegisterActivity, MainActivity::class.java))
                        finishAffinity()
                    } else {
                        val hata = sonuc.exceptionOrNull()?.localizedMessage ?: "Kayıt başarısız"
                        Toast.makeText(this@RegisterActivity, hata, Toast.LENGTH_LONG).show()
                    }
                }
            }
        }
    }

    private fun yukleniyorGoster(goster: Boolean) {
        binding.progressBar.visibility = if (goster) View.VISIBLE else View.GONE
        binding.btnKayit.isEnabled = !goster
    }
}
