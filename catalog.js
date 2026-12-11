(function(){
  // POWER ZONE: إخفاء جميع أصناف المتجر مؤقتًا مع الإبقاء على الأقسام والتصميم.
  // لا يتم حذف سجلات المنتجات أو الطلبات من قاعدة البيانات.
  function clearStoreProducts(){
    document.querySelectorAll('.product, .product-card, .product-item, [data-catalog-product]')
      .forEach(card => card.remove());
    document.querySelectorAll('.products, .product-grid, .products-grid').forEach(container => {
      if(!container.querySelector('.category')) container.replaceChildren();
    });
  }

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
