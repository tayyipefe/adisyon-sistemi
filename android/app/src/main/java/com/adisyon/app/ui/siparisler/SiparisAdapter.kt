package com.adisyon.app.ui.siparisler

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.RecyclerView
import com.adisyon.app.databinding.ItemSiparisBinding
import com.adisyon.app.model.Siparis
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class SiparisAdapter(
    private val siparisler: List<Siparis>,
    private val onTamamla: (Siparis) -> Unit,
    private val onIptal:   (Siparis) -> Unit
) : RecyclerView.Adapter<SiparisAdapter.VH>() {

    private val saatFormati = SimpleDateFormat("HH:mm", Locale("tr"))

    inner class VH(val binding: ItemSiparisBinding) : RecyclerView.ViewHolder(binding.root)

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int) =
        VH(ItemSiparisBinding.inflate(LayoutInflater.from(parent.context), parent, false))

    override fun onBindViewHolder(holder: VH, position: Int) {
        val siparis = siparisler[position]
        with(holder.binding) {
            tvMasaBilgi.text = "Masa ${siparis.masaNumarasi}  •  ${siparis.masaAlani}"
            tvToplam.text    = "₺%.2f".format(siparis.toplam)
            tvSaat.text      = saatFormati.format(Date(siparis.olusturulmaTarihi))
            tvUrunOzet.text  = siparis.urunler.joinToString(", ") { "${it.urunAdi} x${it.adet}" }

            btnTamamla.setOnClickListener { onTamamla(siparis) }
            btnIptal.setOnClickListener   { onIptal(siparis) }
        }
    }

    override fun getItemCount() = siparisler.size
}
