package com.adisyon.app.ui.satislar

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.RecyclerView
import com.adisyon.app.databinding.ItemEnCokSatanBinding

class EnCokSatanAdapter(
    private val urunler: List<Map.Entry<String, Int>>
) : RecyclerView.Adapter<EnCokSatanAdapter.VH>() {

    inner class VH(val binding: ItemEnCokSatanBinding) : RecyclerView.ViewHolder(binding.root)

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int) =
        VH(ItemEnCokSatanBinding.inflate(LayoutInflater.from(parent.context), parent, false))

    override fun onBindViewHolder(holder: VH, position: Int) {
        val (urunAd, adet) = urunler[position]
        with(holder.binding) {
            tvSira.text   = "${position + 1}."
            tvUrunAd.text = urunAd
            tvAdet.text   = "$adet adet"
        }
    }

    override fun getItemCount() = urunler.size
}
