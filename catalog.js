(function(){
  const client=window.PZOrders;
  if(!client) return;
  let file=decodeURIComponent(location.pathname.split('/').pop()||'index.html').toLowerCase();
  try{if(window.parent!==window){const embedded=decodeURIComponent(window.parent.location.hash.slice(1));if(embedded)file=(embedded.endsWith('.html')?embedded:embedded+'.html').toLowerCase()}}catch(_){}
  const money=value=>Number(value).toLocaleString('ar-EG',{maximumFractionDigits:2})+' جنيه';
  const validImage=value=>typeof value==='string'&&/^https:\/\//i.test(value);
  const getCart=()=>{try{const x=JSON.parse(localStorage.getItem('powerZoneCart')||'[]');return Array.isArray(x)?x:[]}catch(_){return[]}};
  const putCart=x=>localStorage.setItem('powerZoneCart',JSON.stringify(x));
  function updateExisting(card,item){
    card.dataset.catalogId=item.id;card.dataset.catalogSlug=item.slug;
    const heading=card.querySelector('h2,h3,h4');if(heading)heading.textContent=item.name;
    let p=card.querySelector('.price');if(item.price===null||item.price===undefined){if(p)p.textContent='السعر عند الطلب'}else{if(!p){p=document.createElement('div');p.className='price';(card.querySelector('.info,.product-info')||card).append(p)}p.textContent=money(item.price)}
    const img=card.querySelector('img');if(img&&validImage(item.image_url)){img.src=item.image_url;img.alt=item.name}
    card.hidden=!item.active;
  }
  function makeCard(item){
    const card=document.createElement('article');card.className='product';card.dataset.catalogId=item.id;card.dataset.catalogSlug=item.slug;
    const img=document.createElement('img');img.alt=item.name;img.loading='lazy';img.src=validImage(item.image_url)?item.image_url:'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="500" height="300"><rect width="100%" height="100%" fill="#1d3b44"/><text x="50%" y="50%" fill="#a6e3cf" font-size="26" text-anchor="middle" dominant-baseline="middle">POWER ZONE</text></svg>');
    const info=document.createElement('div');info.className='info';const title=document.createElement('h3');title.textContent=item.name;const price=document.createElement('div');price.className='price';price.textContent=item.price===null?'السعر عند الطلب':money(item.price);
    const qty=document.createElement('input');qty.type='number';qty.min='1';qty.step='1';qty.value='1';qty.className='quantity';qty.setAttribute('aria-label','الكمية المطلوبة من '+item.name);
    const button=document.createElement('button');button.type='button';button.className='add-btn';button.textContent='إضافة إلى السلة 🛒';
    const msg=document.createElement('p');msg.className='message';msg.setAttribute('aria-live','polite');info.append(title,price,qty,button,msg);card.append(img,info);return card;
  }
  function addToCart(button){
    const card=button.closest('.product,.product-card');const item=card?.__catalogItem;if(!item)return;
    const q=Number(card.querySelector('input.quantity,input[type=number]')?.value||1),msg=card.querySelector('.message');
    if(!Number.isSafeInteger(q)||q<1){if(msg)msg.textContent='اكتب كمية صحيحة';return}
    const color=card.querySelector('.color-options input:checked')?.value||'';
    if(card.querySelector('.color-options input[type=radio]')&&!color){if(msg)msg.textContent='من فضلك اختر اللون';return}
    const cart=getCart();let line=cart.find(x=>(x.catalog_id===item.id||(!x.catalog_id&&x.name===item.name))&&(x.color||'')===color);
    if(line)line.quantity=Number(line.quantity||line.qty||0)+q;else{line={catalog_id:item.id,name:item.name,price:item.price,image:validImage(item.image_url)?item.image_url:(card.querySelector('img')?.src||''),quantity:q,color};cart.push(line)}
    line.name=item.name;line.price=item.price;line.image=validImage(item.image_url)?item.image_url:(line.image||'');delete line.qty;putCart(cart);
    const count=document.getElementById('cartCount')||document.getElementById('pzCount');if(count)count.textContent=cart.reduce((s,x)=>s+Number(x.quantity||1),0);
    if(msg)msg.textContent='تمت إضافة المنتج إلى السلة بنجاح ✅';
  }
  document.addEventListener('click',event=>{
    const button=event.target.closest('button');if(!button)return;const card=button.closest('.product,.product-card');
    if(card?.__catalogItem){event.preventDefault();event.stopImmediatePropagation();addToCart(button)}
  },true);
  async function sync(){
    let catalog;try{catalog=await client.listCatalog()}catch(error){console.warn(error.message);return}
    const cats=catalog.categories,products=catalog.products;
    document.querySelectorAll('.pz-names a[href]').forEach(a=>{
      const href=a.getAttribute('href');const c=cats.find(x=>x.page_path===href);if(!c)return;
      a.hidden=!c.active;if(c.active)a.textContent=c.name;
    });
    const category=cats.find(c=>c.page_path.toLowerCase()===file);
    if(category){
      const categoryProducts=category.active?products.filter(p=>p.category_slug===category.slug&&p.active):[];
      const cards=[...document.querySelectorAll('.product,.product-card')];
      const known=new Set();
      cards.forEach(card=>{const h=card.querySelector('h2,h3,h4');if(!h)return;const product=products.find(p=>p.category_slug===category.slug&&(p.slug===card.dataset.catalogSlug||p.name===h.textContent.trim()));if(product){card.__catalogItem=product;updateExisting(card,product);card.hidden=!category.active||!product.active;known.add(product.id)}});
      const container=document.querySelector('.products')||document.querySelector('.container');
      categoryProducts.filter(p=>!known.has(p.id)).forEach(p=>{const card=makeCard(p);card.__catalogItem=p;container?.append(card)});
      const heading=document.querySelector('.hero h1,.pz-title');if(heading)heading.textContent='منتجات '+category.name;
      const sectionHeading=document.querySelector('.section-heading h2');if(sectionHeading)sectionHeading.textContent='قسم '+category.name;
      if(!category.active){const notice=document.createElement('p');notice.textContent='هذا القسم غير متاح حاليًا.';notice.className='catalog-unavailable';document.querySelector('main,section')?.prepend(notice)}
    }
    const byId=new Map(products.map(p=>[p.id,p]));const byName=new Map(products.map(p=>[p.name,p]));
    const cart=getCart();let changed=false;const retained=[];
    cart.forEach(line=>{const p=byId.get(line.catalog_id)||byName.get(line.name);if(!p){retained.push(line);return}if(!p.active){changed=true;return}line.catalog_unavailable=false;line.catalog_id=p.id;if(line.name!==p.name||line.price!==p.price||validImage(p.image_url)&&line.image!==p.image_url){line.name=p.name;line.price=p.price;if(validImage(p.image_url))line.image=p.image_url;changed=true}retained.push(line)});
    if(changed){putCart(retained);if(typeof window.renderCart==='function')window.renderCart()}
    window.PZCatalog={categories:cats,products,refresh:sync};
  }
  sync();
})();
