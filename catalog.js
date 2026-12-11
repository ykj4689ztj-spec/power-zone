(function(){
  // POWER ZONE: إخفاء جميع أصناف المتجر مؤقتًا مع الإبقاء على الأقسام والتصميم.
  // لا يتم حذف سجلات المنتجات أو الطلبات من قاعدة البيانات.
  function clearStoreProducts(){
    document.querySelectorAll('.product:not([data-catalog-slug="item-056ad78ee2fdb660"]), .product-card, .product-item, [data-catalog-product]')
      .forEach(card => card.remove());
    document.querySelectorAll('.products, .product-grid, .products-grid').forEach(container => {
      if(!container.querySelector('.category')) container.replaceChildren();
    });
  }

  // تحسين هدوء الواجهة وتناسق الأزرار على الموبايل والكمبيوتر.
  function applyComfortTheme(){
    if(document.getElementById('pz-comfort-theme')) return;
    const style=document.createElement('style');
    style.id='pz-comfort-theme';
    style.textContent=`
      :root{
        color-scheme:dark;
        --pz-bg:#10232b;
        --pz-surface:#19343c;
        --pz-surface-soft:#1d3b43;
        --pz-mint:#8bd8bd;
        --pz-mint-strong:#70c9a8;
        --pz-ink:#e7f1ee;
        --pz-muted:#b0c2c0;
        --pz-border:rgba(177,211,201,.14);
      }
      html{scroll-behavior:smooth}
      body{
        background:var(--pz-bg)!important;
        color:var(--pz-ink)!important;
        line-height:1.7!important;
        -webkit-font-smoothing:antialiased;
        text-rendering:optimizeLegibility;
      }
      p,small,.muted,.description{color:var(--pz-muted)}
      .product,.product-card,.product-item,.category,.feature,.notice,
      .cart-item,.cart-summary,.product-info,.info{
        background:var(--pz-surface)!important;
        border:1px solid var(--pz-border)!important;
        border-radius:16px!important;
        box-shadow:0 8px 24px rgba(0,0,0,.16)!important;
      }
      button,.add-cart,.add-btn,.send-order,button.add,.main-btn,
      .cart-link,.pz-cart,.whatsapp,input[type=submit]{
        min-height:44px;
        border:1px solid rgba(139,216,189,.24)!important;
        border-radius:12px!important;
        background:linear-gradient(135deg,#268365,#1c7057)!important;
        color:#f5fffb!important;
        font:inherit;
        font-weight:700!important;
        letter-spacing:.1px;
        box-shadow:0 4px 12px rgba(15,95,70,.18);
        transition:transform .18s ease,filter .18s ease,box-shadow .18s ease;
        -webkit-tap-highlight-color:transparent;
      }
      button:hover,.add-cart:hover,.add-btn:hover,.send-order:hover,
      button.add:hover,.main-btn:hover,.cart-link:hover,.pz-cart:hover,
      .whatsapp:hover,input[type=submit]:hover{
        filter:brightness(1.08);
        box-shadow:0 7px 18px rgba(15,95,70,.26);
        transform:translateY(-1px);
      }
      button:active,.add-cart:active,.add-btn:active,.send-order:active,
      button.add:active,.main-btn:active,.cart-link:active,.pz-cart:active,
      .whatsapp:active,input[type=submit]:active{transform:scale(.98)}
      button:focus-visible,a:focus-visible,input:focus-visible,
      select:focus-visible,textarea:focus-visible{
        outline:2px solid var(--pz-mint)!important;
        outline-offset:3px;
      }
      input,select,textarea{
        min-height:44px;
        border-radius:10px!important;
        border:1px solid var(--pz-border)!important;
        background:#122b33!important;
        color:var(--pz-ink)!important;
        padding:10px 12px;
      }
      input::placeholder,textarea::placeholder{color:#91aaa7}
      a{ text-underline-offset:3px }
      .price,.hero-label,.section-heading h2,.section-title{color:var(--pz-mint)!important}
      img{border-radius:10px}
      @media(max-width:600px){
        body{font-size:15px!important}
        header.pz{padding:10px 12px!important}
        .pz-top{gap:8px}
        header.pz .pz-logo{font-size:20px}
        header.pz .pz-cart{padding:9px 12px;font-size:13px}
        .pz-names{gap:7px!important;padding:4px 2px!important}
        header.pz .pz-names a{padding:8px 12px!important;font-size:13px!important}
        section{padding:30px 4%!important}
        .products{gap:12px!important}
        .product,.product-card{border-radius:13px!important}
        .info{padding:12px!important}
        button,.add-cart,.add-btn,.send-order,button.add,.main-btn,
        .cart-link,.pz-cart,input[type=submit]{min-height:46px}
      }
      @media(prefers-reduced-motion:reduce){
        html{scroll-behavior:auto}
        *,*::before,*::after{transition:none!important;animation:none!important}
      }
    `;
    (document.head||document.documentElement).appendChild(style);
  }
  applyComfortTheme();

  // إزالة الأصناف الموجودة في ملفات HTML فورًا، حتى لو تعذر الاتصال بقاعدة البيانات.
  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', clearStoreProducts, {once:true});
  }else{
    clearStoreProducts();
  }

  const client=window.PZOrders;
  if(!client) return;
  let file=decodeURIComponent(location.pathname.split('/').pop()||'index.html').toLowerCase();
  try{if(window.parent!==window){const embedded=decodeURIComponent(window.parent.location.hash.slice(1));if(embedded)file=(embedded.endsWith('.html')?embedded:embedded+'.html').toLowerCase()}}catch(_){}
  async function sync(){
    clearStoreProducts();
    let catalog;
    try{catalog=await client.listCatalog()}catch(error){console.warn(error.message);return}
    // الأصناف مخفية من واجهة المتجر، لكن بياناتها محفوظة في قاعدة البيانات
    // ويمكن إظهارها مجددًا لاحقًا من لوحة الإدارة/بعد إعادة تفعيل العرض.
    const cats=catalog.categories||[];
    document.querySelectorAll('.pz-names a[href]').forEach(a=>{
      const c=cats.find(x=>x.page_path===a.getAttribute('href'));
      if(!c)return;
      a.hidden=!c.active;
      if(c.active)a.textContent=c.name;
    });
    window.PZCatalog={categories:cats,products:[],refresh:sync};
  }
  sync();
})();
