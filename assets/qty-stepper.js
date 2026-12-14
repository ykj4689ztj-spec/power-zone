/* POWER ZONE — under every product: [ − ] [ n ] [ + ]
   The "add to cart" button is removed. Pressing + adds the product to the cart,
   pressing − removes one, and the count shows how many are in the cart.
   Works with static cards and cards rendered by catalog.js. */
(function(){
  var KEY='powerZoneCart';

  function readCart(){
    try{ var c=JSON.parse(localStorage.getItem(KEY)||'[]'); return Array.isArray(c)?c:[]; }
    catch(_){ return []; }
  }
  function writeCart(c){
    localStorage.setItem(KEY, JSON.stringify(c));
    updateBadges(c);
  }
  function qtyOf(c,name){
    var item=c.find(function(i){return i.name===name && !i.color;});
    return item ? Number(item.quantity||item.qty||0) : 0;
  }
  function updateBadges(c){
    var total=c.reduce(function(s,i){return s+Number(i.quantity||i.qty||0);},0);
    ['cartCount','pzCount'].forEach(function(id){
      var el=document.getElementById(id); if(el) el.textContent=String(total);
    });
  }
  function cardName(card){
    var h=card.querySelector('h3'); return h ? h.textContent.trim() : '';
  }
  function cardPrice(card){
    var p=card.querySelector('.price'); if(!p) return null;
    var n=parseFloat(String(p.textContent).replace(/[^\d.]/g,''));
    return isFinite(n) && n>0 ? n : null;
  }
  function cardImage(card){
    var img=card.querySelector('img'); return img ? (img.getAttribute('src')||'') : '';
  }

  function render(input){
    var card=input.closest('.card,.product,.product-card,.product-item') || input.parentNode;
    var name=cardName(card);
    var c=readCart();
    input.value=String(qtyOf(c,name));
    var wrap=input.closest('.qty-stepper');
    if(wrap){
      wrap.querySelector('.qty-minus').disabled = Number(input.value)<=0;
    }
  }

  function enhance(input){
    if(input.dataset.stepper==='1') return;
    input.dataset.stepper='1';
    var card=input.closest('.card,.product,.product-card,.product-item') || input.parentNode;

    // remove the old add-to-cart button and its message
    card.querySelectorAll('button.order,button.add-btn,.add-btn,.add-cart').forEach(function(b){ b.remove(); });
    card.querySelectorAll('p.message').forEach(function(p){ p.remove(); });

    var wrap=document.createElement('span');
    wrap.className='qty-stepper';
    var minus=document.createElement('button');
    minus.type='button'; minus.className='qty-minus'; minus.textContent='−';
    minus.setAttribute('aria-label','إزالة من السلة');
    var plus=document.createElement('button');
    plus.type='button'; plus.className='qty-plus'; plus.textContent='+';
    plus.setAttribute('aria-label','إضافة إلى السلة');
    input.parentNode.insertBefore(wrap,input);
    wrap.append(minus,input,plus);
    input.readOnly=true;
    input.tabIndex=-1;
    render(input);
  }

  function change(input,delta){
    var card=input.closest('.card,.product,.product-card,.product-item') || input.parentNode;
    var name=cardName(card);
    if(!name) return;
    var c=readCart();
    var idx=c.findIndex(function(i){return i.name===name && !i.color;});
    if(delta>0){
      if(idx>=0){
        c[idx].quantity=Number(c[idx].quantity||c[idx].qty||0)+1;
        delete c[idx].qty;
      }else{
        c.push({name:name, price:cardPrice(card), quantity:1, image:cardImage(card)});
      }
    }else if(idx>=0){
      var q=Number(c[idx].quantity||c[idx].qty||0)-1;
      if(q<=0) c.splice(idx,1);
      else { c[idx].quantity=q; delete c[idx].qty; }
    }
    writeCart(c);
    // refresh every stepper for this product name (static and rendered cards)
    document.querySelectorAll('input.quantity').forEach(function(other){
      var oc=other.closest('.card,.product,.product-card,.product-item') || other.parentNode;
      if(cardName(oc)===name) render(other);
    });
  }

  function scan(root){
    var scope=root.querySelectorAll ? root : document;
    scope.querySelectorAll('input.quantity').forEach(enhance);
  }

  document.addEventListener('click',function(e){
    var btn=e.target.closest('.qty-minus,.qty-plus');
    if(!btn || btn.disabled) return;
    var input=btn.closest('.qty-stepper').querySelector('input.quantity');
    if(!input) return;
    e.preventDefault();
    change(input, btn.classList.contains('qty-plus')?1:-1);
  });

  window.addEventListener('storage',function(){
    document.querySelectorAll('input.quantity').forEach(render);
    updateBadges(readCart());
  });

  function init(){
    scan(document);
    updateBadges(readCart());
    new MutationObserver(function(muts){
      muts.forEach(function(m){
        m.addedNodes.forEach(function(n){
          if(n.nodeType!==1) return;
          if(n.matches && n.matches('input.quantity')) enhance(n);
          else scan(n);
        });
      });
    }).observe(document.body,{childList:true,subtree:true});
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);
  else init();
})();
