// ══════════════════════════════════════════════
// SUPABASE INIT
// ══════════════════════════════════════════════
const { createClient } = supabase;
const sb = createClient(
  'https://PROJE-ADIN.supabase.co',
  'sb_publishable_kpgRyuBWIqmVTxhOZyRLdw_S4k-qF7c'
);

// ══════════════════════════════════════════════
// STATE
// ══════════════════════════════════════════════
let state = {
  salons: [],
  tables: [],
  categories: [],
  products: [],
  orders: [],
  activeSalonId: null,
  activeTableId: null,
  activeOrderId: null,
  cart: {},           // { productId: quantity }
  payInput: '',
  payDiscount: 0,
  orderFilter: 'active',
  settingsTab: 'kategoriler',
  screenHistory: [],
  currentScreen: 'login',
  gelirOpen: true,
  currentUser: null,  // { id, email, role, name }
  selectedRole: 'admin',
};

// ══════════════════════════════════════════════
// UTILS
// ══════════════════════════════════════════════
function fmt(n){
  return '₺' + Number(n||0).toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2});
}
function fmtDate(d){
  return new Date(d).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});
}
function toast(msg, type='info'){
  const c=document.getElementById('toastContainer');
  const t=document.createElement('div');
  t.className=`toast ${type}`;
  const icons={success:'✅',error:'❌',info:'ℹ️'};
  t.textContent=`${icons[type]||''} ${msg}`;
  c.prepend(t);
  setTimeout(()=>t.remove(),3200);
}
function showScreen(name){
  document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));
  document.getElementById('screen-'+name).classList.add('active');
  state.currentScreen=name;
  // nav highlights
  document.querySelectorAll('.nav-item').forEach(b=>b.classList.remove('active'));
  // load data on switch
  if(name==='masalar') { loadMasalar(); updateBottomNavActive('masalar'); }
  if(name==='siparisler') { loadOrders(); updateBottomNavActive('siparisler'); }
  if(name==='satislar') { initSalesDate(); loadSales(); updateBottomNavActive('satislar'); }
  if(name==='ayarlar') { loadSettingsTab(state.settingsTab); updateBottomNavActive('ayarlar'); }
}
function updateBottomNavActive(name){
  const map={masalar:0,siparisler:1,satislar:2,ayarlar:3};
  document.querySelectorAll('#screen-'+state.currentScreen+' .nav-item').forEach((b,i)=>{
    b.classList.toggle('active', i===map[name]);
  });
}
function goBack(){
  if(state.screenHistory.length){
    const prev=state.screenHistory.pop();
    showScreen(prev);
  } else {
    showScreen('masalar');
  }
}
function pushScreen(name){
  state.screenHistory.push(state.currentScreen);
  showScreen(name);
}

// ══════════════════════════════════════════════
// MASALAR
// ══════════════════════════════════════════════
async function loadMasalar(){
  const [s1,s2]=await Promise.all([
    sb.from('salons').select('*').order('name'),
    sb.from('tables').select('*').order('name')
  ]);
  state.salons=s1.data||[];
  state.tables=s2.data||[];
  if(!state.activeSalonId && state.salons.length) state.activeSalonId=state.salons[0].id;
  renderSalonTabs();
  renderTables();
}
function renderSalonTabs(){
  const el=document.getElementById('salonTabs');
  el.innerHTML=state.salons.map(s=>{
    const occ=state.tables.filter(t=>t.salon_id===s.id&&t.status==='occupied').length;
    return `<button class="salon-tab ${s.id===state.activeSalonId?'active':''}" onclick="selectSalon('${s.id}')">${s.name} (${occ})</button>`;
  }).join('');
}
function selectSalon(id){
  state.activeSalonId=id;
  renderSalonTabs();
  renderTables();
}
function renderTables(){
  const el=document.getElementById('tableGrid');
  const filtered=state.tables.filter(t=>t.salon_id===state.activeSalonId);
  if(!filtered.length){
    el.innerHTML='<div style="grid-column:span 3;padding:40px 0;text-align:center;color:var(--muted);font-size:13px">Bu salonda masa yok</div>';
    return;
  }
  el.innerHTML=filtered.map(t=>{
    const occ=t.status==='occupied', res=t.status==='reserved';
    return `<div class="table-card ${occ?'occupied':res?'reserved':''}" onclick="openTable('${t.id}','${t.name}')">
      <span class="table-name">${t.name}</span>
      ${occ?`<div class="table-badge"><div class="dot" style="background:#22c55e"></div><span style="color:#16a34a">Dolu</span></div>`
        :res?`<div class="table-badge"><span style="color:#d97706">Rezerve</span></div>`
        :`<div class="table-add"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></div>`}
    </div>`;
  }).join('');
}
async function refreshMasalar(){
  toast('Yenileniyor...','info');
  await loadMasalar();
  toast('Güncellendi','success');
}
async function openTable(tableId, tableName){
  state.activeTableId=tableId;
  state.cart={};
  state.activeOrderId=null;
  document.getElementById('orderTableName').textContent=tableName;
  document.getElementById('orderWaiter').textContent='Garson';
  // check existing active order
  const {data:orders}=await sb.from('orders').select('*,items:order_items(*,product:products(*))').eq('table_id',tableId).eq('status','active');
  if(orders&&orders.length){
    const o=orders[0];
    state.activeOrderId=o.id;
    if(o.items) o.items.forEach(i=>{ state.cart[i.product_id]=(state.cart[i.product_id]||0)+i.quantity; });
  }
  await loadCategories();
  await loadProducts();
  renderProductGrid();
  updateCartCount();
  state.screenHistory.push('masalar');
  showScreen('siparis');
}

// ══════════════════════════════════════════════
// SİPARİŞ / ÜRÜNLER
// ══════════════════════════════════════════════
let allProducts=[];
let activeCatId=null;

async function loadCategories(){
  const {data}=await sb.from('categories').select('*').order('sort_order');
  state.categories=data||[];
  if(state.categories.length) activeCatId=state.categories[0].id;
  renderCatGrid();
}
async function loadProducts(){
  const {data}=await sb.from('products').select('*,category:categories(*)').eq('is_active',true).order('name');
  allProducts=data||[];
  state.products=allProducts;
}
function renderCatGrid(){
  const el=document.getElementById('catGrid');
  el.innerHTML=state.categories.map(c=>`
    <button class="cat-btn ${c.id===activeCatId?'active':''}" onclick="selectCat('${c.id}')">${c.name.toUpperCase()}</button>
  `).join('');
}
function selectCat(id){
  activeCatId=id;
  document.getElementById('productSearch').value='';
  renderCatGrid();
  renderProductGrid();
}
function filterProducts(){
  renderProductGrid();
}
function renderProductGrid(){
  const q=document.getElementById('productSearch').value.toLowerCase();
  let prods=q ? allProducts.filter(p=>p.name.toLowerCase().includes(q)) : allProducts.filter(p=>p.category_id===activeCatId);
  const el=document.getElementById('prodGrid');
  el.innerHTML=prods.map(p=>{
    const qty=state.cart[p.id]||0;
    const inCart=qty>0;
    return `<div class="prod-card ${inCart?'in-cart':''}" onclick="${inCart?'':` addToCart('${p.id}')`}">
      <p class="prod-name">${p.name}</p>
      <p class="prod-price">${fmt(p.price)}</p>
      ${inCart?`<div class="qty-overlay">
        <button class="qty-btn" onclick="event.stopPropagation();changeQty('${p.id}',1)">+</button>
        <span class="qty-num">${qty}</span>
        <button class="qty-btn" onclick="event.stopPropagation();changeQty('${p.id}',-1)">−</button>
      </div>`:''}
    </div>`;
  }).join('');
  if(!prods.length) el.innerHTML='<div style="grid-column:span 3;padding:30px 0;text-align:center;color:var(--muted);font-size:12px">Ürün bulunamadı</div>';
}
function addToCart(productId){
  state.cart[productId]=(state.cart[productId]||0)+1;
  renderProductGrid();
  updateCartCount();
}
function changeQty(productId, delta){
  const n=(state.cart[productId]||0)+delta;
  if(n<=0) delete state.cart[productId];
  else state.cart[productId]=n;
  renderProductGrid();
  updateCartCount();
}
function updateCartCount(){
  const total=Object.values(state.cart).reduce((a,b)=>a+b,0);
  const el=document.getElementById('cartCount');
  el.textContent=total;
  el.style.display=total>0?'flex':'none';
}
function toggleCart(){
  // show cart summary
  const prods=allProducts.filter(p=>state.cart[p.id]);
  if(!prods.length){toast('Sepet boş','info');return;}
  let body=`<div style="display:flex;flex-direction:column;gap:8px;margin-bottom:16px">`;
  let total=0;
  prods.forEach(p=>{
    const qty=state.cart[p.id];
    const sub=p.price*qty;
    total+=sub;
    body+=`<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;background:var(--bg);border-radius:12px">
      <div><p style="font-weight:700;font-size:13px">${p.name}</p><p style="font-size:11px;color:var(--muted)">${fmt(p.price)} × ${qty}</p></div>
      <strong style="font-size:14px">${fmt(sub)}</strong>
    </div>`;
  });
  body+=`</div><div style="display:flex;justify-content:space-between;padding:12px 0;border-top:1px solid var(--border)"><strong>Toplam</strong><strong style="font-size:18px;color:var(--primary)">${fmt(total)}</strong></div>`;
  openModal('Sepet',body);
}

async function saveOrder(){
  const entries=Object.entries(state.cart);
  if(!entries.length){toast('Sepet boş','error');return;}
  const total=entries.reduce((s,[id,q])=>{const p=allProducts.find(x=>x.id===id);return s+(p?p.price*q:0);},0);
  try {
    if(state.activeOrderId){
      await sb.from('orders').update({total_price:total}).eq('id',state.activeOrderId);
      await sb.from('order_items').delete().eq('order_id',state.activeOrderId);
      await sb.from('order_items').insert(entries.map(([pid,qty])=>({order_id:state.activeOrderId,product_id:pid,quantity:qty,price:allProducts.find(p=>p.id===pid)?.price||0})));
    } else {
      const {data:o}=await sb.from('orders').insert({table_id:state.activeTableId,status:'active',total_price:total}).select().single();
      if(o){
        state.activeOrderId=o.id;
        await sb.from('order_items').insert(entries.map(([pid,qty])=>({order_id:o.id,product_id:pid,quantity:qty,price:allProducts.find(p=>p.id===pid)?.price||0})));
        await sb.from('tables').update({status:'occupied'}).eq('id',state.activeTableId);
      }
    }
    toast('Sipariş kaydedildi','success');
  } catch(e){ toast('Hata: '+e.message,'error'); }
}
async function goToPayment(){
  if(!Object.keys(state.cart).length&&!state.activeOrderId){toast('Önce sipariş ekleyin','error');return;}
  if(!state.activeOrderId) await saveOrder();
  initPayScreen();
  state.screenHistory.push('siparis');
  showScreen('odeme');
}
async function quickPay(){
  if(!Object.keys(state.cart).length){toast('Sepet boş','error');return;}
  if(!state.activeOrderId) await saveOrder();
  initPayScreen();
  state.screenHistory.push('siparis');
  showScreen('odeme');
}

// ══════════════════════════════════════════════
// ÖDEME
// ══════════════════════════════════════════════
function initPayScreen(){
  state.payInput='';
  state.payDiscount=0;
  const total=Object.entries(state.cart).reduce((s,[id,q])=>{const p=allProducts.find(x=>x.id===id);return s+(p?p.price*q:0);},0);
  document.getElementById('payTotal').textContent=fmt(total);
  document.getElementById('payRemaining').textContent=fmt(total);
  document.getElementById('payDiscount').textContent=fmt(0);
  document.getElementById('payFinal').textContent=fmt(total);
}
function numPress(key){
  const totalEl=document.getElementById('payTotal').textContent.replace('₺','').replace('.','').replace(',','.');
  const total=parseFloat(totalEl)||0;
  if(key>='0'&&key<='9'||key==='.'){
    state.payInput+=key;
    const val=parseFloat(state.payInput)||0;
    document.getElementById('payFinal').textContent=fmt(val);
    return;
  }
  if(key==='del'){ state.payInput=state.payInput.slice(0,-1); const v=parseFloat(state.payInput)||0; document.getElementById('payFinal').textContent=fmt(v||total-state.payDiscount); return; }
  if(key==='indirim'){
    const v=parseFloat(state.payInput)||0;
    state.payDiscount=Math.min(v,total);
    state.payInput='';
    document.getElementById('payDiscount').textContent=fmt(state.payDiscount);
    document.getElementById('payRemaining').textContent=fmt(total-state.payDiscount);
    document.getElementById('payFinal').textContent=fmt(total-state.payDiscount);
    toast('İndirim uygulandı: '+fmt(state.payDiscount),'success');
    return;
  }
  if(key==='ode'){ completePayment('cash'); return; }
  if(key==='1/n'){ toast('Hesap bölme aktif','info'); return; }
  if(key==='parcali'){ toast('Tutar girin, sonra ödeme türü seçin','info'); return; }
}
async function completePayment(type){
  if(!state.activeOrderId){toast('Sipariş bulunamadı','error');return;}
  const totalTxt=document.getElementById('payTotal').textContent.replace('₺','').replace(/\./g,'').replace(',','.');
  const total=parseFloat(totalTxt)||0;
  const payable=total-state.payDiscount;
  try {
    await sb.from('payments').insert({order_id:state.activeOrderId,amount:payable,payment_type:type});
    await sb.from('orders').update({status:'paid',total_price:payable}).eq('id',state.activeOrderId);
    await sb.from('tables').update({status:'empty'}).eq('id',state.activeTableId);
    state.cart={};
    state.activeOrderId=null;
    const typeNames={cash:'Nakit',credit_card:'Kart',mixed:'Karma'};
    toast(`${typeNames[type]} ödeme alındı: ${fmt(payable)}`,'success');
    setTimeout(()=>{ state.screenHistory=[]; showScreen('masalar'); },1000);
  } catch(e){ toast('Ödeme hatası','error'); }
}

// ══════════════════════════════════════════════
// SİPARİŞLER
// ══════════════════════════════════════════════
async function loadOrders(){
  let q=sb.from('orders').select('*,table:tables(name,salon:salons(name)),items:order_items(*,product:products(name))').order('created_at',{ascending:false}).limit(60);
  if(state.orderFilter!=='all') q=q.eq('status',state.orderFilter);
  const {data}=await q;
  state.orders=data||[];
  renderOrdersList();
}
function filterOrders(f,btn){
  state.orderFilter=f;
  document.querySelectorAll('.ftab').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  loadOrders();
}
function renderOrdersList(){
  const el=document.getElementById('ordersList');
  if(!state.orders.length){
    el.innerHTML='<div class="empty-state"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 3h2l.4 2M7 13h10l4-8H5.4"/><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/></svg><p>Sipariş bulunamadı</p></div>';
    return;
  }
  const badges={active:'badge-active',paid:'badge-paid',cancelled:'badge-cancelled'};
  const labels={active:'Aktif',paid:'Ödendi',cancelled:'İptal'};
  el.innerHTML=state.orders.map(o=>{
    const itemCount=o.items?o.items.reduce((s,i)=>s+i.quantity,0):0;
    const tags=o.items?o.items.slice(0,3).map(i=>`<span class="order-tag">${i.quantity}x ${i.product?.name||'?'}</span>`).join(''):'';
    const more=o.items&&o.items.length>3?`<span class="order-tag">+${o.items.length-3}</span>`:'';
    return `<div class="order-item" ${o.status==='active'?`onclick="goToOrderEdit('${o.table_id}','${o.table?.name||'Masa'}')"`:''}}>
      <div class="order-item-header">
        <div><strong>${o.table?.name||'Masa'}</strong><div class="order-meta">${o.table?.salon?.name||''} · ${itemCount} ürün · ${fmtDate(o.created_at)}</div></div>
        <div style="text-align:right"><span class="order-badge ${badges[o.status]}">${labels[o.status]}</span><div class="order-price">${fmt(o.total_price)}</div></div>
      </div>
      <div class="order-tags">${tags}${more}</div>
    </div>`;
  }).join('');
}
async function goToOrderEdit(tableId, tableName){
  await openTable(tableId, tableName);
}

// ══════════════════════════════════════════════
// SATIŞLAR
// ══════════════════════════════════════════════
function initSalesDate(){
  const today=new Date();
  const tomorrow=new Date(today); tomorrow.setDate(tomorrow.getDate()+1);
  const fmt=d=>d.toISOString().split('T')[0];
  if(!document.getElementById('dateStart').value) document.getElementById('dateStart').value=fmt(today);
  if(!document.getElementById('dateEnd').value) document.getElementById('dateEnd').value=fmt(tomorrow);
}
async function loadSales(){
  const s=document.getElementById('dateStart').value;
  const e=document.getElementById('dateEnd').value;
  if(!s||!e) return;
  const start=new Date(s); const end=new Date(e); end.setHours(23,59,59);
  const [{data:paid},{data:active},{data:cancelled},{data:payments}]=await Promise.all([
    sb.from('orders').select('total_price').eq('status','paid').gte('created_at',start.toISOString()).lte('created_at',end.toISOString()),
    sb.from('orders').select('total_price').eq('status','active').gte('created_at',start.toISOString()).lte('created_at',end.toISOString()),
    sb.from('orders').select('total_price').eq('status','cancelled').gte('created_at',start.toISOString()).lte('created_at',end.toISOString()),
    sb.from('payments').select('amount').gte('created_at',start.toISOString()).lte('created_at',end.toISOString()),
  ]);
  const tahsil=payments?payments.reduce((s,p)=>s+p.amount,0):0;
  const bekliyor=active?active.reduce((s,o)=>s+o.total_price,0):0;
  const iptal=cancelled?cancelled.reduce((s,o)=>s+o.total_price,0):0;
  const sipAdedi=paid?paid.length:0;
  document.getElementById('statNetKazanc').textContent=fmt(tahsil);
  document.getElementById('statSiparisAdedi').textContent=sipAdedi;
  document.getElementById('statIndirim').textContent=fmt(0);
  document.getElementById('statIptal').textContent=fmt(iptal);
  document.getElementById('gelirTahsil').textContent=fmt(tahsil);
  document.getElementById('gelirTahsilmemis').textContent=fmt(bekliyor);
  document.getElementById('gelirToplam').textContent=fmt(tahsil+bekliyor);
}
function toggleGelir(){
  state.gelirOpen=!state.gelirOpen;
  const body=document.getElementById('gelirBody');
  const icon=document.getElementById('gelirToggleIcon');
  body.style.display=state.gelirOpen?'flex':'none';
  icon.innerHTML=state.gelirOpen
    ?'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>'
    :'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5"><polyline points="18 15 12 9 6 15"/></svg>';
}

// ══════════════════════════════════════════════
// AYARLAR — CRUD
// ══════════════════════════════════════════════
async function switchSettingsTab(tab, btn){
  state.settingsTab=tab;
  document.querySelectorAll('.stab').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  await loadSettingsTab(tab);
}
async function loadSettingsTab(tab){
  const el=document.getElementById('settingsContent');
  if(tab==='kategoriler') await renderKategoriler(el);
  if(tab==='urunler') await renderUrunler(el);
  if(tab==='salonlar') await renderSalonlar(el);
  if(tab==='masalar') await renderMasalarSettings(el);
  if(tab==='kullanicilar') await renderKullanicilar(el);
}

// Kategoriler CRUD
async function renderKategoriler(el){
  const {data}=await sb.from('categories').select('*').order('sort_order');
  el.innerHTML=`
    <div class="crud-header">
      <h3>Kategoriler (${(data||[]).length})</h3>
      <button class="btn btn-primary" style="flex:unset;padding:8px 14px;font-size:12px" onclick="openAddCategory()">+ Ekle</button>
    </div>
    ${(data||[]).map(c=>`
      <div class="crud-item">
        <div class="crud-item-info">
          <p>${c.name}</p>
          <span>Sıra: ${c.sort_order}</span>
        </div>
        <button class="icon-btn-sm edit-btn" onclick="openEditCategory('${c.id}','${c.name}',${c.sort_order})">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4z"/></svg>
        </button>
        <button class="icon-btn-sm del-btn" onclick="deleteCategory('${c.id}')">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>
        </button>
      </div>`).join('')}
  `;
}
function openAddCategory(){
  openModal('Yeni Kategori',`
    <div class="form-group"><label>Kategori Adı</label><input id="fCatName" placeholder="örn: Sıcak İçecekler"></div>
    <div class="form-group"><label>Sıra No</label><input id="fCatOrder" type="number" placeholder="1" value="10"></div>
    <div class="form-actions">
      <button class="btn btn-gray" onclick="closeModal()">İptal</button>
      <button class="btn btn-primary" onclick="addCategory()">Kaydet</button>
    </div>`);
}
async function addCategory(){
  const name=document.getElementById('fCatName').value.trim();
  const order=parseInt(document.getElementById('fCatOrder').value)||10;
  if(!name){toast('Ad boş bırakılamaz','error');return;}
  const {error}=await sb.from('categories').insert({name,sort_order:order});
  if(!error){toast('Kategori eklendi','success');closeModal();await loadSettingsTab('kategoriler');}
  else toast('Hata: '+error.message,'error');
}
function openEditCategory(id,name,order){
  openModal('Kategori Düzenle',`
    <div class="form-group"><label>Kategori Adı</label><input id="fEditCatName" value="${name}"></div>
    <div class="form-group"><label>Sıra No</label><input id="fEditCatOrder" type="number" value="${order}"></div>
    <div class="form-actions">
      <button class="btn btn-gray" onclick="closeModal()">İptal</button>
      <button class="btn btn-primary" onclick="updateCategory('${id}')">Güncelle</button>
    </div>`);
}
async function updateCategory(id){
  const name=document.getElementById('fEditCatName').value.trim();
  const order=parseInt(document.getElementById('fEditCatOrder').value)||0;
  if(!name){toast('Ad boş','error');return;}
  await sb.from('categories').update({name,sort_order:order}).eq('id',id);
  toast('Güncellendi','success');closeModal();await loadSettingsTab('kategoriler');
}
async function deleteCategory(id){
  if(!confirm('Bu kategoriyi silmek istediğinize emin misiniz?')) return;
  await sb.from('categories').delete().eq('id',id);
  toast('Silindi','success');await loadSettingsTab('kategoriler');
}

// Ürünler CRUD
async function renderUrunler(el){
  const [{data:prods},{data:cats}]=await Promise.all([
    sb.from('products').select('*,category:categories(name)').order('name'),
    sb.from('categories').select('*').order('sort_order')
  ]);
  el.innerHTML=`
    <div class="crud-header">
      <h3>Ürünler (${(prods||[]).length})</h3>
      <button class="btn btn-primary" style="flex:unset;padding:8px 14px;font-size:12px" onclick='openAddProduct(${JSON.stringify(cats||[])})'>+ Ekle</button>
    </div>
    ${(prods||[]).map(p=>`
      <div class="crud-item" style="${!p.is_active?'opacity:.55':''}">
        <div class="status-dot" style="background:${p.is_active?'#22c55e':'#9ca3af'}"></div>
        <div class="crud-item-info">
          <p>${p.name}</p>
          <span>${p.category?.name||'—'} · ${fmt(p.price)}</span>
        </div>
        <button class="icon-btn-sm edit-btn" onclick='openEditProduct(${JSON.stringify(p)},${JSON.stringify(cats||[])})'>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4z"/></svg>
        </button>
        <button class="icon-btn-sm del-btn" onclick="deleteProduct('${p.id}')">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/></svg>
        </button>
      </div>`).join('')}
  `;
}
function openAddProduct(cats){
  const opts=cats.map(c=>`<option value="${c.id}">${c.name}</option>`).join('');
  openModal('Yeni Ürün',`
    <div class="form-group"><label>Ürün Adı</label><input id="fProdName" placeholder="örn: Latte"></div>
    <div class="form-group"><label>Fiyat (₺)</label><input id="fProdPrice" type="number" step="0.5" placeholder="0.00"></div>
    <div class="form-group"><label>Kategori</label><select id="fProdCat">${opts}</select></div>
    <div class="form-group"><label style="display:flex;align-items:center;gap:8px"><input type="checkbox" id="fProdActive" checked style="width:16px;height:16px"> Aktif</label></div>
    <div class="form-actions">
      <button class="btn btn-gray" onclick="closeModal()">İptal</button>
      <button class="btn btn-primary" onclick="addProduct()">Kaydet</button>
    </div>`);
}
async function addProduct(){
  const name=document.getElementById('fProdName').value.trim();
  const price=parseFloat(document.getElementById('fProdPrice').value)||0;
  const cat=document.getElementById('fProdCat').value;
  const active=document.getElementById('fProdActive').checked;
  if(!name||!cat){toast('Tüm alanları doldurun','error');return;}
  await sb.from('products').insert({name,price,category_id:cat,is_active:active,image:null});
  toast('Ürün eklendi','success');closeModal();await loadSettingsTab('urunler');
}
function openEditProduct(p,cats){
  const opts=cats.map(c=>`<option value="${c.id}" ${c.id===p.category_id?'selected':''}>${c.name}</option>`).join('');
  openModal('Ürün Düzenle',`
    <div class="form-group"><label>Ürün Adı</label><input id="fEditProdName" value="${p.name}"></div>
    <div class="form-group"><label>Fiyat (₺)</label><input id="fEditProdPrice" type="number" step="0.5" value="${p.price}"></div>
    <div class="form-group"><label>Kategori</label><select id="fEditProdCat">${opts}</select></div>
    <div class="form-group"><label style="display:flex;align-items:center;gap:8px"><input type="checkbox" id="fEditProdActive" ${p.is_active?'checked':''} style="width:16px;height:16px"> Aktif</label></div>
    <div class="form-actions">
      <button class="btn btn-gray" onclick="closeModal()">İptal</button>
      <button class="btn btn-primary" onclick="updateProduct('${p.id}')">Güncelle</button>
    </div>`);
}
async function updateProduct(id){
  const name=document.getElementById('fEditProdName').value.trim();
  const price=parseFloat(document.getElementById('fEditProdPrice').value)||0;
  const cat=document.getElementById('fEditProdCat').value;
  const active=document.getElementById('fEditProdActive').checked;
  if(!name){toast('Ad boş','error');return;}
  await sb.from('products').update({name,price,category_id:cat,is_active:active}).eq('id',id);
  toast('Güncellendi','success');closeModal();await loadSettingsTab('urunler');
}
async function deleteProduct(id){
  if(!confirm('Ürünü silmek istediğinize emin misiniz?')) return;
  await sb.from('products').delete().eq('id',id);
  toast('Silindi','success');await loadSettingsTab('urunler');
}

// Salonlar CRUD
async function renderSalonlar(el){
  const {data}=await sb.from('salons').select('*').order('name');
  el.innerHTML=`
    <div class="crud-header">
      <h3>Salonlar (${(data||[]).length})</h3>
      <button class="btn btn-primary" style="flex:unset;padding:8px 14px;font-size:12px" onclick="openAddSalon()">+ Ekle</button>
    </div>
    ${(data||[]).map(s=>`
      <div class="crud-item">
        <div class="crud-item-info"><p>${s.name}</p></div>
        <button class="icon-btn-sm edit-btn" onclick="openEditSalon('${s.id}','${s.name}')">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4z"/></svg>
        </button>
        <button class="icon-btn-sm del-btn" onclick="deleteSalon('${s.id}')">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/></svg>
        </button>
      </div>`).join('')}
  `;
}
function openAddSalon(){ openModal('Yeni Salon',`<div class="form-group"><label>Salon Adı</label><input id="fSalonName" placeholder="örn: Bahçe"></div><div class="form-actions"><button class="btn btn-gray" onclick="closeModal()">İptal</button><button class="btn btn-primary" onclick="addSalon()">Kaydet</button></div>`); }
async function addSalon(){ const n=document.getElementById('fSalonName').value.trim(); if(!n){toast('Ad boş','error');return;} await sb.from('salons').insert({name:n}); toast('Salon eklendi','success');closeModal();await loadSettingsTab('salonlar'); }
function openEditSalon(id,name){ openModal('Salon Düzenle',`<div class="form-group"><label>Salon Adı</label><input id="fEditSalonName" value="${name}"></div><div class="form-actions"><button class="btn btn-gray" onclick="closeModal()">İptal</button><button class="btn btn-primary" onclick="updateSalon('${id}')">Güncelle</button></div>`); }
async function updateSalon(id){ const n=document.getElementById('fEditSalonName').value.trim(); if(!n){toast('Ad boş','error');return;} await sb.from('salons').update({name:n}).eq('id',id); toast('Güncellendi','success');closeModal();await loadSettingsTab('salonlar'); }
async function deleteSalon(id){ if(!confirm('Salonu silmek istediğinize emin misiniz?')) return; await sb.from('salons').delete().eq('id',id); toast('Silindi','success');await loadSettingsTab('salonlar'); }

// Masalar CRUD
async function renderMasalarSettings(el){
  const [{data:tables},{data:salons}]=await Promise.all([
    sb.from('tables').select('*,salon:salons(name)').order('name'),
    sb.from('salons').select('*').order('name')
  ]);
  const statusLabel={empty:'Boş',occupied:'Dolu',reserved:'Rezerve'};
  const statusColor={empty:'#9ca3af',occupied:'#22c55e',reserved:'#f59e0b'};
  el.innerHTML=`
    <div class="crud-header">
      <h3>Masalar (${(tables||[]).length})</h3>
      <button class="btn btn-primary" style="flex:unset;padding:8px 14px;font-size:12px" onclick='openAddTable(${JSON.stringify(salons||[])})'>+ Ekle</button>
    </div>
    ${(tables||[]).map(t=>`
      <div class="crud-item">
        <div class="status-dot" style="background:${statusColor[t.status]}"></div>
        <div class="crud-item-info">
          <p>${t.name}</p>
          <span>${t.salon?.name||'—'} · ${statusLabel[t.status]}</span>
        </div>
        <button class="icon-btn-sm edit-btn" onclick='openEditTable(${JSON.stringify(t)},${JSON.stringify(salons||[])})'>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4z"/></svg>
        </button>
        <button class="icon-btn-sm del-btn" onclick="deleteTable('${t.id}')">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/></svg>
        </button>
      </div>`).join('')}
  `;
}
function openAddTable(salons){
  const opts=salons.map(s=>`<option value="${s.id}">${s.name}</option>`).join('');
  openModal('Yeni Masa',`
    <div class="form-group"><label>Masa Adı</label><input id="fTableName" placeholder="örn: Ayna yanı"></div>
    <div class="form-group"><label>Salon</label><select id="fTableSalon">${opts}</select></div>
    <div class="form-actions"><button class="btn btn-gray" onclick="closeModal()">İptal</button><button class="btn btn-primary" onclick="addTable()">Kaydet</button></div>`);
}
async function addTable(){ const n=document.getElementById('fTableName').value.trim(),s=document.getElementById('fTableSalon').value; if(!n||!s){toast('Tüm alanları doldurun','error');return;} await sb.from('tables').insert({name:n,salon_id:s,status:'empty'}); toast('Masa eklendi','success');closeModal();await loadSettingsTab('masalar'); }
function openEditTable(t,salons){
  const opts=salons.map(s=>`<option value="${s.id}" ${s.id===t.salon_id?'selected':''}>${s.name}</option>`).join('');
  openModal('Masa Düzenle',`
    <div class="form-group"><label>Masa Adı</label><input id="fEditTableName" value="${t.name}"></div>
    <div class="form-group"><label>Salon</label><select id="fEditTableSalon">${opts}</select></div>
    <div class="form-group"><label>Durum</label><select id="fEditTableStatus"><option value="empty" ${t.status==='empty'?'selected':''}>Boş</option><option value="occupied" ${t.status==='occupied'?'selected':''}>Dolu</option><option value="reserved" ${t.status==='reserved'?'selected':''}>Rezerve</option></select></div>
    <div class="form-actions"><button class="btn btn-gray" onclick="closeModal()">İptal</button><button class="btn btn-primary" onclick="updateTable('${t.id}')">Güncelle</button></div>`);
}
async function updateTable(id){ const n=document.getElementById('fEditTableName').value.trim(),s=document.getElementById('fEditTableSalon').value,st=document.getElementById('fEditTableStatus').value; if(!n){toast('Ad boş','error');return;} await sb.from('tables').update({name:n,salon_id:s,status:st}).eq('id',id); toast('Güncellendi','success');closeModal();await loadSettingsTab('masalar'); }
async function deleteTable(id){ if(!confirm('Masayı silmek istediğinize emin misiniz?')) return; await sb.from('tables').delete().eq('id',id); toast('Silindi','success');await loadSettingsTab('masalar'); }

// Kullanıcılar CRUD
async function renderKullanicilar(el){
  const {data}=await sb.from('users').select('*').order('name');
  el.innerHTML=`
    <div class="crud-header">
      <h3>Kullanıcılar (${(data||[]).length})</h3>
      <button class="btn btn-primary" style="flex:unset;padding:8px 14px;font-size:12px" onclick="openAddUser()">+ Ekle</button>
    </div>
    ${(data||[]).map(u=>`
      <div class="crud-item">
        <div style="width:36px;height:36px;background:var(--bg);border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;color:var(--primary);flex-shrink:0">${(u.name||'?')[0].toUpperCase()}</div>
        <div class="crud-item-info">
          <p>${u.name}</p>
          <span>${u.email}</span>
        </div>
        <span style="font-size:10px;font-weight:700;padding:3px 8px;border-radius:6px;${u.role==='admin'?'background:#ede9fe;color:#7c3aed':'background:#dbeafe;color:#1d4ed8'}">${u.role==='admin'?'Admin':'Garson'}</span>
        <button class="icon-btn-sm del-btn" onclick="deleteUser('${u.id}')">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/></svg>
        </button>
      </div>`).join('')}
  `;
}
function openAddUser(){
  openModal('Yeni Kullanıcı',`
    <div class="form-group"><label>Ad Soyad</label><input id="fUserName" placeholder="Mehmet Yılmaz"></div>
    <div class="form-group"><label>E-posta</label><input id="fUserEmail" type="email" placeholder="mehmet@cafe.com"></div>
    <div class="form-group"><label>Şifre</label><input id="fUserPass" type="password" placeholder="••••••••"></div>
    <div class="form-group"><label>Rol</label><select id="fUserRole"><option value="garson">Garson</option><option value="admin">Admin / Yönetici</option></select></div>
    <div class="form-actions"><button class="btn btn-gray" onclick="closeModal()">İptal</button><button class="btn btn-primary" onclick="addUser()">Kaydet</button></div>`);
}
async function addUser(){
  const name=document.getElementById('fUserName').value.trim();
  const email=document.getElementById('fUserEmail').value.trim();
  const pass=document.getElementById('fUserPass').value;
  const role=document.getElementById('fUserRole').value;
  if(!name||!email||!pass){toast('Tüm alanları doldurun','error');return;}
  const {data:auth,error:ae}=await sb.auth.signUp({email,password:pass});
  if(ae){toast('Auth hatası: '+ae.message,'error');return;}
  if(auth?.user){
    await sb.from('users').insert({id:auth.user.id,name,email,role});
    toast('Kullanıcı eklendi','success');closeModal();await loadSettingsTab('kullanicilar');
  }
}
async function deleteUser(id){
  if(!confirm('Kullanıcıyı silmek istediğinize emin misiniz?')) return;
  await sb.from('users').delete().eq('id',id);
  toast('Silindi','success');await loadSettingsTab('kullanicilar');
}

// ══════════════════════════════════════════════
// MODAL
// ══════════════════════════════════════════════
function openModal(title, body){
  document.getElementById('modalTitle').textContent=title;
  document.getElementById('modalBody').innerHTML=body;
  document.getElementById('modalBg').classList.add('open');
}
function closeModal(){ document.getElementById('modalBg').classList.remove('open'); }
function closeModalOnBg(e){ if(e.target===document.getElementById('modalBg')) closeModal(); }

// ══════════════════════════════════════════════
// REALTIME
// ══════════════════════════════════════════════
function setupRealtime(){
  sb.channel('pos-realtime')
    .on('postgres_changes',{event:'*',schema:'public',table:'tables'},()=>{ if(state.currentScreen==='masalar') loadMasalar(); })
    .on('postgres_changes',{event:'*',schema:'public',table:'orders'},()=>{
      if(state.currentScreen==='siparisler') loadOrders();
      if(state.currentScreen==='satislar') loadSales();
    })
    .on('postgres_changes',{event:'*',schema:'public',table:'payments'},()=>{ if(state.currentScreen==='satislar') loadSales(); })
    .subscribe();
}

// ══════════════════════════════════════════════
// LOGIN & AUTH
// ══════════════════════════════════════════════
function selectRole(role) {
  state.selectedRole = role;
  document.querySelectorAll('.role-btn').forEach(btn => {
    if (btn.getAttribute('onclick').includes(`'${role}'`)) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
}

async function handleLogin() {
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  
  if (!email || !password) {
    toast('Email ve şifreyi girin', 'error');
    return;
  }

  // Supabase'de giriş yap
  const { data: authData, error: authError } = await sb.auth.signInWithPassword({
    email,
    password,
  });

  if (authError) {
    console.error('Auth Hatası:', authError);
    toast('Giriş başarısız: ' + authError.message + ' (Code: ' + authError.status + ')', 'error');
    return;
  }

  // User bilgilerini database'den al
  const { data: userData, error: userError } = await sb
    .from('users')
    .select('*')
    .eq('id', authData.user.id)
    .single();

  if (userError || !userData) {
    toast('Kullanıcı bilgisi bulunamadı', 'error');
    return;
  }

  // State'e kaydet
  state.currentUser = {
    id: authData.user.id,
    email: authData.user.email,
    name: userData.name,
    role: userData.role,
  };

  // Rol kontrolü
  updateUIByRole();
  
  // Sayfaya git
  showScreen('masalar');
  toast(`Hoşgeldiniz ${userData.name}!`, 'success');
  
  // Verileri yükle
  loadMasalar();
  setupRealtime();
}

async function handleRegister() {
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  const role = state.selectedRole;

  if (!email || !password) {
    toast('Email ve şifreyi girin', 'error');
    return;
  }

  // Supabase'de kayıt ol
  const { data: authData, error: authError } = await sb.auth.signUp({
    email,
    password,
  });

  if (authError) {
    toast('Kayıt hatası: ' + authError.message, 'error');
    return;
  }

  // Veritabanına kayıt ekle
  if (authData?.user) {
    const { error: insertError } = await sb.from('users').insert({
      id: authData.user.id,
      email,
      name: email.split('@')[0], // Email'den ad türet
      role,
    });

    if (insertError) {
      toast('Kullanıcı kaydı hatası: ' + insertError.message, 'error');
      return;
    }

    toast('Hesap oluşturuldu! Lütfen giriş yapın.', 'success');
    document.getElementById('loginEmail').value = '';
    document.getElementById('loginPassword').value = '';
  }
}

function updateUIByRole() {
  const role = state.currentUser?.role;
  
  // Garson için Satışlar ve Ayarlar gizle
  if (role === 'garson') {
    document.getElementById('nav-satislar')?.style.setProperty('display', 'none', 'important');
    document.getElementById('nav-ayarlar')?.style.setProperty('display', 'none', 'important');
    document.getElementById('nav-satislar-2')?.style.setProperty('display', 'none', 'important');
    document.getElementById('nav-ayarlar-2')?.style.setProperty('display', 'none', 'important');
    document.getElementById('nav-satislar-3')?.style.setProperty('display', 'none', 'important');
    document.getElementById('nav-ayarlar-3')?.style.setProperty('display', 'none', 'important');
    document.getElementById('nav-satislar-4')?.style.setProperty('display', 'none', 'important');
    document.getElementById('nav-ayarlar-4')?.style.setProperty('display', 'none', 'important');
  } else {
    // Admin'de hepsini göster
    document.getElementById('nav-satislar')?.style.setProperty('display', 'flex');
    document.getElementById('nav-ayarlar')?.style.setProperty('display', 'flex');
    document.getElementById('nav-satislar-2')?.style.setProperty('display', 'flex');
    document.getElementById('nav-ayarlar-2')?.style.setProperty('display', 'flex');
    document.getElementById('nav-satislar-3')?.style.setProperty('display', 'flex');
    document.getElementById('nav-ayarlar-3')?.style.setProperty('display', 'flex');
    document.getElementById('nav-satislar-4')?.style.setProperty('display', 'flex');
    document.getElementById('nav-ayarlar-4')?.style.setProperty('display', 'flex');
  }
}

async function logout() {
  await sb.auth.signOut();
  state.currentUser = null;
  document.getElementById('loginEmail').value = '';
  document.getElementById('loginPassword').value = '';
  showScreen('login');
  toast('Çıkış yapıldı', 'success');
}

// ══════════════════════════════════════════════
// INIT
// ══════════════════════════════════════════════
// Sayfa açılırsa session kontrol et
document.addEventListener('DOMContentLoaded', async () => {
  const { data: { session } } = await sb.auth.getSession();
  if (session) {
    const { data: userData } = await sb
      .from('users')
      .select('*')
      .eq('id', session.user.id)
      .single();

    if (userData) {
      state.currentUser = {
        id: session.user.id,
        email: session.user.email,
        name: userData.name,
        role: userData.role,
      };
      updateUIByRole();
      showScreen('masalar');
      loadMasalar();
      setupRealtime();
    }
  } else {
    // Giriş yapılmamış, login ekranında kal
    showScreen('login');
  }
});
