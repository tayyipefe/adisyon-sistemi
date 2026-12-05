package com.adisyon.app.ui.siparis

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.RecyclerView
import com.adisyon.app.databinding.ItemKategoriBinding
import com.adisyon.app.databinding.ItemSecilenUrunBinding
import com.adisyon.app.databinding.ItemUrunBinding
import com.adisyon.app.model.SiparisUrun
import com.adisyon.app.model.Urun

// ── Ürün Adapter ─────────────────────────────────────────────────────────────
class UrunAdapter(
    private val urunler: List<Urun>,
    private val onEkle: (Urun) -> Unit
) : RecyclerView.Adapter<UrunAdapter.VH>() {

    inner class VH(val binding: ItemUrunBinding) : RecyclerView.ViewHolder(binding.root)

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int) =
        VH(ItemUrunBinding.inflate(LayoutInflater.from(parent.context), parent, false))

    override fun onBindViewHolder(holder: VH, position: Int) {
        val urun = urunler[position]
        with(holder.binding) {
            tvUrunAd.text    = urun.ad
            tvFiyat.text     = "₺%.2f".format(urun.fiyat)
            tvKategori.text  = urun.kategori
            btnEkle.setOnClickListener { onEkle(urun) }
        }
    }

    override fun getItemCount() = urunler.size
}

// ── Kategori Adapter ──────────────────────────────────────────────────────────
class KategoriAdapter(
    private val kategoriler: List<String>,
    private val onSec: (String) -> Unit
) : RecyclerView.Adapter<KategoriAdapter.VH>() {

    private var secilenIndex = 0

    inner class VH(val binding: ItemKategoriBinding) : RecyclerView.ViewHolder(binding.root)

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int) =
        VH(ItemKategoriBinding.inflate(LayoutInflater.from(parent.context), parent, false))

    override fun onBindViewHolder(holder: VH, position: Int) {
        val kategori = kategoriler[position]
        with(holder.binding) {
            btnKategori.text = kategori
            btnKategori.isSelected = (position == secilenIndex)
            btnKategori.setOnClickListener {
                val eskiIndex = secilenIndex
                secilenIndex = position
                notifyItemChanged(eskiIndex)
                notifyItemChanged(secilenIndex)
                onSec(kategori)
            }
        }
    }

    override fun getItemCount() = kategoriler.size
}

// ── Seçilen Ürün (Sepet) Adapter ──────────────────────────────────────────────
class SecilenUrunAdapter(
    private val sepet: List<SiparisUrun>,
    private val onCikar: (String) -> Unit
) : RecyclerView.Adapter<SecilenUrunAdapter.VH>() {

    inner class VH(val binding: ItemSecilenUrunBinding) : RecyclerView.ViewHolder(binding.root)

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int) =
        VH(ItemSecilenUrunBinding.inflate(LayoutInflater.from(parent.context), parent, false))

    override fun onBindViewHolder(holder: VH, position: Int) {
        val kalem = sepet[position]
        with(holder.binding) {
            tvAd.text     = kalem.urunAdi
            tvAdet.text   = "x${kalem.adet}"
            tvToplam.text = "₺%.2f".format(kalem.toplamFiyat)
            btnCikar.setOnClickListener { onCikar(kalem.urunId) }
        }
    }

    override fun getItemCount() = sepet.size
}
