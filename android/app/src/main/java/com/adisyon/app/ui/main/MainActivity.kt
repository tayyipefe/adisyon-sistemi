package com.adisyon.app.ui.main

import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity
import androidx.fragment.app.Fragment
import com.adisyon.app.R
import com.adisyon.app.databinding.ActivityMainBinding
import com.adisyon.app.repository.FirebaseRepository
import com.adisyon.app.ui.ayarlar.AyarlarFragment
import com.adisyon.app.ui.masalar.MasalarFragment
import com.adisyon.app.ui.satislar.SatislarFragment
import com.adisyon.app.ui.siparisler.SiparislerFragment
import androidx.lifecycle.lifecycleScope
import kotlinx.coroutines.launch

class MainActivity : AppCompatActivity() {

    private lateinit var binding: ActivityMainBinding
    private val repo = FirebaseRepository()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        // İlk açılışta örnek veri yükle (sadece Firestore boşsa)
        lifecycleScope.launch {
            repo.ornekMasalariOlustur()
            repo.ornekUrunleriOlustur()
        }

        // Varsayılan fragment: Masalar
        if (savedInstanceState == null) {
            fragmentYukle(MasalarFragment())
        }

        binding.bottomNav.setOnItemSelectedListener { item ->
            when (item.itemId) {
                R.id.nav_masalar    -> fragmentYukle(MasalarFragment())
                R.id.nav_siparisler -> fragmentYukle(SiparislerFragment())
                R.id.nav_satislar   -> fragmentYukle(SatislarFragment())
                R.id.nav_ayarlar    -> fragmentYukle(AyarlarFragment())
            }
            true
        }
    }

    private fun fragmentYukle(fragment: Fragment) {
        supportFragmentManager.beginTransaction()
            .replace(R.id.fragmentContainer, fragment)
            .commit()
    }
}
