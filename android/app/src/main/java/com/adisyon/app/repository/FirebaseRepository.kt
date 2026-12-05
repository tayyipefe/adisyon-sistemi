package com.adisyon.app.repository

import com.adisyon.app.model.*
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.FirebaseUser
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.ktx.toObject
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.tasks.await
import java.util.Calendar

class FirebaseRepository {

    private val auth = FirebaseAuth.getInstance()
    private val db   = FirebaseFirestore.getInstance()

    // ── AUTH ──────────────────────────────────────────────────────────────────

    suspend fun girisYap(email: String, sifre: String): Result<Unit> = runCatching {
        auth.signInWithEmailAndPassword(email, sifre).await()
    }

    suspend fun kayitOl(email: String, sifre: String): Result<Unit> = runCatching {
        auth.createUserWithEmailAndPassword(email, sifre).await()
    }

    fun cikisYap() = auth.signOut()

    fun mevcutKullanici(): FirebaseUser? = auth.currentUser

    // ── MASALAR (Gerçek Zamanlı) ──────────────────────────────────────────────

    fun masalariDinle(): Flow<List<Masa>> = callbackFlow {
        val listener = db.collection("masalar")
            .addSnapshotListener { snapshot, error ->
                if (error != null) { close(error); return@addSnapshotListener }
                val masalar = snapshot?.documents?.mapNotNull { doc ->
                    doc.toObject<Masa>()?.copy(id = doc.id)
                }?.sortedBy { it.numara } ?: emptyList()
                trySend(masalar)
            }
        awaitClose { listener.remove() }
    }

    suspend fun masaGuncelle(masaId: String, dolu: Boolean, siparisId: String = ""): Result<Unit> =
        runCatching {
            db.collection("masalar").document(masaId)
                .update(mapOf("dolu" to dolu, "aktifSiparisId" to siparisId))
                .await()
        }

    /** Uygulamayı ilk açışta örnek masaları Firestore'a yükler */
    suspend fun ornekMasalariOlustur() {
        val alanlar = listOf("Salon", "Bahçe", "Kapı Önü")
        val mevcutMasalar = db.collection("masalar").get().await()
        if (mevcutMasalar.isEmpty) {
            var masaNo = 1
            alanlar.forEach { alan ->
                repeat(4) {
                    val masa = Masa(numara = masaNo++, alan = alan)
                    db.collection("masalar").add(masa).await()
                }
            }
        }
    }

    /** Uygulamayı ilk açışta örnek ürünleri Firestore'a yükler */
    suspend fun ornekUrunleriOlustur() {
        val mevcutUrunler = db.collection("urunler").get().await()
        if (mevcutUrunler.isEmpty) {
            val urunler = listOf(
                Urun(ad = "Espresso",       fiyat = 45.0,  kategori = "Kahve"),
                Urun(ad = "Latte",          fiyat = 65.0,  kategori = "Kahve"),
                Urun(ad = "Cappuccino",     fiyat = 60.0,  kategori = "Kahve"),
                Urun(ad = "Türk Kahvesi",   fiyat = 50.0,  kategori = "Kahve"),
                Urun(ad = "Çay",            fiyat = 25.0,  kategori = "İçecek"),
                Urun(ad = "Ayran",          fiyat = 30.0,  kategori = "İçecek"),
                Urun(ad = "Limonata",       fiyat = 55.0,  kategori = "İçecek"),
                Urun(ad = "Su",             fiyat = 15.0,  kategori = "İçecek"),
                Urun(ad = "Cheesecake",     fiyat = 90.0,  kategori = "Tatlı"),
                Urun(ad = "Brownie",        fiyat = 75.0,  kategori = "Tatlı"),
                Urun(ad = "Tost",           fiyat = 70.0,  kategori = "Yiyecek"),
                Urun(ad = "Sandviç",        fiyat = 85.0,  kategori = "Yiyecek")
            )
            urunler.forEach { db.collection("urunler").add(it).await() }
        }
    }

    // ── SİPARİŞLER ────────────────────────────────────────────────────────────

    fun aktifSiparislerDinle(): Flow<List<Siparis>> = callbackFlow {
        val listener = db.collection("siparisler")
            .whereEqualTo("durum", "aktif")
            .addSnapshotListener { snapshot, error ->
                if (error != null) { close(error); return@addSnapshotListener }
                val siparisler = snapshot?.documents?.mapNotNull { doc ->
                    doc.toObject<Siparis>()?.copy(id = doc.id)
                }?.sortedByDescending { it.olusturulmaTarihi } ?: emptyList()
                trySend(siparisler)
            }
        awaitClose { listener.remove() }
    }

    suspend fun siparisOlustur(siparis: Siparis): Result<String> = runCatching {
        val ref = db.collection("siparisler").add(siparis).await()
        // Masayı dolu olarak işaretle
        masaGuncelle(siparis.masaId, dolu = true, siparisId = ref.id)
        ref.id
    }

    suspend fun siparisTamamla(siparisId: String, masaId: String): Result<Unit> = runCatching {
        db.collection("siparisler").document(siparisId)
            .update("durum", "tamamlandi").await()
        masaGuncelle(masaId, dolu = false)
    }

    suspend fun siparisIptalEt(siparisId: String, masaId: String): Result<Unit> = runCatching {
        db.collection("siparisler").document(siparisId)
            .update("durum", "iptal").await()
        masaGuncelle(masaId, dolu = false)
    }

    suspend fun masayaGoreSiparis(masaId: String): Siparis? = runCatching {
        db.collection("siparisler")
            .whereEqualTo("masaId", masaId)
            .whereEqualTo("durum", "aktif")
            .get().await()
            .documents.firstOrNull()
            ?.let { it.toObject<Siparis>()?.copy(id = it.id) }
    }.getOrNull()

    // ── ÜRÜNLER ───────────────────────────────────────────────────────────────

    suspend fun urunleriGetir(): Result<List<Urun>> = runCatching {
        db.collection("urunler")
            .whereEqualTo("aktif", true)
            .get().await()
            .documents.mapNotNull { it.toObject<Urun>()?.copy(id = it.id) }
            .sortedBy { it.kategori }
    }

    // ── SATIŞLAR ──────────────────────────────────────────────────────────────

    suspend fun gunlukSatislariGetir(): Result<List<Siparis>> = runCatching {
        val bugun = Calendar.getInstance().apply {
            set(Calendar.HOUR_OF_DAY, 0)
            set(Calendar.MINUTE, 0)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
        }.timeInMillis

        db.collection("siparisler")
            .whereEqualTo("durum", "tamamlandi")
            .whereGreaterThanOrEqualTo("olusturulmaTarihi", bugun)
            .get().await()
            .documents.mapNotNull { it.toObject<Siparis>()?.copy(id = it.id) }
    }

    suspend fun haftalikSatislariGetir(): Result<List<Siparis>> = runCatching {
        val haftaOnce = Calendar.getInstance().apply {
            add(Calendar.DAY_OF_YEAR, -7)
            set(Calendar.HOUR_OF_DAY, 0)
            set(Calendar.MINUTE, 0)
            set(Calendar.SECOND, 0)
        }.timeInMillis

        db.collection("siparisler")
            .whereEqualTo("durum", "tamamlandi")
            .whereGreaterThanOrEqualTo("olusturulmaTarihi", haftaOnce)
            .get().await()
            .documents.mapNotNull { it.toObject<Siparis>()?.copy(id = it.id) }
    }
}
