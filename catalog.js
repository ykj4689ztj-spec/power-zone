(function(){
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

      .catalog-placeholder{width:100%;height:190px;display:grid;place-items:center;background:linear-gradient(135deg,#102a3d,#1f5148);color:#8bd8bd;font-size:58px}
      .catalog-empty{grid-column:1/-1;text-align:center;color:#a7bcbd;padding:24px}
      @media(max-width:700px){.catalog-placeholder{height:135px}}
    `;
    (document.head||document.documentElement).appendChild(style);
  }
  applyComfortTheme();

  const client=window.PZOrders;
  if(!client) return;

  function getCurrentFile(){
    let file=decodeURIComponent(location.pathname.split('/').pop()||'index.html').toLowerCase();
    try{
      if(window.parent!==window){
        const route=decodeURIComponent(window.parent.location.hash.slice(1));
        if(route) file=(route.endsWith('.html')?route:route+'.html').toLowerCase();
      }
    }catch(_){}
    return file;
  }

  function clearStaticProducts(){
    document.querySelectorAll('.product:not([data-catalog-slug="item-056ad78ee2fdb660"]), .product-card, .product-item, [data-catalog-product]')
      .forEach(card=>card.remove());
    document.querySelectorAll('.products, .product-grid, .products-grid').forEach(container=>{
      if(!container.querySelector('.category')) container.replaceChildren();
    });
  }

  function updateCategoryNavigation(categories){
    document.querySelectorAll('.pz-names a[href]').forEach(link=>{
      const category=categories.find(item=>String(item.page_path||'').toLowerCase()===String(link.getAttribute('href')||'').toLowerCase());
      if(!category) return;
      link.hidden=!category.active;
      if(category.active) link.textContent=category.name;
    });
  }

  function updateCartCount(){
    let cart=[];
    try{
      const saved=JSON.parse(localStorage.getItem('powerZoneCart')||'[]');
      if(Array.isArray(saved)) cart=saved;
    }catch(_){}
    const count=cart.reduce((sum,item)=>sum+Number(item.quantity||item.qty||0),0);
    ['cartCount','pzCount'].forEach(id=>{
      const element=document.getElementById(id);
      if(element) element.textContent=count;
    });
  }

  function makeProductCard(product){
    const card=document.createElement('article');
    card.className='product';
    card.dataset.catalogSlug=product.slug||'';
    const imageUrl=String(product.image_url||'').trim();
    if(imageUrl){
      const image=document.createElement('img');
      image.src=imageUrl;
      image.alt=product.name;
      image.loading='lazy';
      image.onerror=()=>{const placeholder=document.createElement('div');placeholder.className='catalog-placeholder';placeholder.textContent='⚡';image.replaceWith(placeholder);};
      card.append(image);
    }else{
      const placeholder=document.createElement('div');
      placeholder.className='catalog-placeholder';
      placeholder.textContent='⚡';
      card.append(placeholder);
    }

    const info=document.createElement('div');
    info.className='info';
    const title=document.createElement('h3');
    title.textContent=product.name;
    const price=document.createElement('div');
    price.className='price';
    const hasPrice=product.price!==null&&product.price!==''&&Number.isFinite(Number(product.price));
    price.textContent=hasPrice?Number(product.price).toLocaleString('ar-EG')+' جنيه':'السعر عند الطلب';
    const label=document.createElement('label');
    label.className='quantity-label';
    label.textContent='الكمية المطلوبة';
    const quantity=document.createElement('input');
    quantity.className='quantity';
    quantity.type='number';
    quantity.min='1';
    quantity.step='1';
    quantity.value='1';
    quantity.inputMode='numeric';
    label.append(quantity);
    const button=document.createElement('button');
    button.type='button';
    button.className='add-btn';
    button.textContent='أضف إلى السلة';
    const message=document.createElement('p');
    message.className='message';
    message.setAttribute('role','status');
    button.addEventListener('click',()=>{
      const amount=Number(quantity.value);
      message.textContent='';
      if(!Number.isSafeInteger(amount)||amount<1){
        message.textContent='من فضلك أدخل كمية صحيحة';
        message.style.color='#ff9d9d';
        quantity.focus();
        return;
      }
      let cart=[];
      try{
        const saved=JSON.parse(localStorage.getItem('powerZoneCart')||'[]');
        if(Array.isArray(saved)) cart=saved;
      }catch(_){}
      const existing=cart.find(item=>item.name===product.name&&!item.color);
      const unitPrice=hasPrice?Number(product.price):null;
      if(existing){
        existing.quantity=Number(existing.quantity||existing.qty||0)+amount;
        existing.price=unitPrice;
        if(imageUrl) existing.image=imageUrl;
        delete existing.qty;
      }else{
        cart.push({name:product.name,price:unitPrice,quantity:amount,image:imageUrl||''});
      }
      localStorage.setItem('powerZoneCart',JSON.stringify(cart));
      updateCartCount();
      quantity.value='1';
      message.style.color='#6fd69b';
      message.textContent='تمت إضافة المنتج إلى السلة بنجاح ✅';
    });
    info.append(title,price,label,button,message);
    card.append(info);
    return card;
  }

  function renderProducts(categories,products){
    const file=getCurrentFile();
    const category=categories.find(item=>String(item.page_path||'').toLowerCase()===file);
    if(!category||!category.active) return;
    let containers=[...document.querySelectorAll('.products, .product-grid, .products-grid')];
    if(!containers.length){
      const host=document.querySelector('.container, main, section');
      if(host){
        const grid=document.createElement('div');
        grid.className='products';
        host.append(grid);
        containers=[grid];
      }
    }
    if(!containers.length) return;
    const activeProducts=products.filter(item=>item.active&&item.category_slug===category.slug);
    containers.forEach(container=>container.replaceChildren());
    activeProducts.forEach(product=>{
      let target=containers[0];
      if(containers.length>1&&containers[1].id==='megaProducts'&&/ميجا|mega/i.test(product.name)) target=containers[1];
      target.append(makeProductCard(product));
    });
    if(!activeProducts.length){
      const empty=document.createElement('p');
      empty.className='catalog-empty';
      empty.textContent='لا توجد منتجات مضافة في هذا القسم حاليًا.';
      containers[0].append(empty);
    }
    updateCartCount();
  }

  async function sync(){
    try{
      const catalog=await client.listCatalog();
      const categories=catalog.categories||[];
      const products=catalog.products||[];
      updateCategoryNavigation(categories);
      renderProducts(categories,products);
      window.PZCatalog={categories,products,refresh:sync};
    }catch(error){
      console.warn('تعذر تحميل منتجات POWER ZONE:',error.message);
    }
  }

  function start(){
    clearStaticProducts();
    sync();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();