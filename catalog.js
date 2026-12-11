(function(){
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