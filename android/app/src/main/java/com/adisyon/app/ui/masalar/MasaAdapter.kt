package com.adisyon.app.ui.masalar

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.core.content.ContextCompat
import androidx.recyclerview.widget.RecyclerView
import com.adisyon.app.R
import com.adisyon.app.databinding.ItemMasaBinding
import com.adisyon.app.model.Masa

class MasaAdapter(
    private val masalar: List<Masa>,
    private val onMasaTikla: (Masa) -> Unit
) : RecyclerView.Adapter<MasaAdapter.MasaViewHolder>() {

    inner class MasaViewHolder(val binding: ItemMasaBinding) : RecyclerView.ViewHolder(binding.root)

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): MasaViewHolder {
        val binding = ItemMasaBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return MasaViewHolder(binding)
    }

    override fun onBindViewHolder(holder: MasaViewHolder, position: Int) {
        val masa = masalar[position]
        with(holder.binding) {
            tvMasaNo.text    = "Masa ${masa.numara}"
            tvMasaAlan.text  = masa.alan
            tvDurum.text     = if (masa.dolu) "DOLU" else "BOŞ"

            val renkId = if (masa.dolu) R.color.masa_dolu else R.color.masa_bos
            cardMasa.setCardBackgroundColor(
                ContextCompat.getColor(root.context, renkId)
            )
            tvDurum.setTextColor(
                ContextCompat.getColor(root.context, if (masa.dolu) R.color.white else R.color.masa_bos_yazi)
            )

            root.setOnClickListener { onMasaTikla(masa) }
        }
    }

    override fun getItemCount() = masalar.size
}
