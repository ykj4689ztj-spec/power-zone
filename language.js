(function () {
  'use strict';

  const translations = {
    'الرئيسية': 'Home', 'فينوس': 'Venus', 'سانشي': 'Sanchi', 'كيون': 'Kyon',
    'الخراطيم': 'Hoses', 'الإضاءة': 'Lighting', 'الأسلاك والكابلات': 'Wires & Cables',
    'الأدوات': 'Tools', 'القواطع': 'Breakers', 'ماجنتك ليد': 'Magnetic LED',
    'البروفايل': 'LED Profiles', 'العروض': 'Offers', 'من نحن': 'About Us',
    'اسحب لتحريك المصباح': 'Drag to move the light', 'اسحب لتحريك وحدة الإضاءة': 'Drag to move this light fixture',
    'وحدات إضاءة قابلة للتحريك': 'Draggable lighting fixtures',
    '🛒 السلة (': '🛒 Cart (', 'سلة المشتريات | POWER ZONE': 'Shopping Cart | POWER ZONE',
    'سلة المشتريات 🛒': 'Shopping Cart 🛒', 'راجع منتجاتك وحدد الكميات المطلوبة قبل إرسال طلبك': 'Review your items and quantities before sending your order.',
    'منتجاتك المختارة': 'Selected Items', 'ملخص الطلب': 'Order Summary', 'إجمالي عدد القطع:': 'Total Items:',
    '📋 بيانات التوصيل': '📋 Delivery Details', 'الاسم بالكامل': 'Full Name', 'رقم الموبايل': 'Mobile Number',
    'العنوان بالتفصيل': 'Full Address', 'تجهيز الطلب': 'Prepare Order', 'إرسال الطلب على واتساب 💬': 'Send Order via WhatsApp 💬',
    'متجرك للأدوات الكهربائية ⚡': 'Your Electrical Supplies Store ⚡', '© 2026 - جميع الحقوق محفوظة': '© 2026 - All rights reserved',
    'جميع الحقوق محفوظة ©': 'All rights reserved ©', '© 2026 POWER ZONE - جميع الحقوق محفوظة': '© 2026 POWER ZONE - All rights reserved',
    '- جميع الحقوق محفوظة': '- All rights reserved', 'واتساب 💬': 'WhatsApp 💬', 'تواصل واتساب': 'Contact us on WhatsApp',
    'POWER ZONE | متجر الأدوات الكهربائية': 'POWER ZONE | Electrical Supplies Store',
    'كل احتياجاتك من الأدوات الكهربائية في مكان واحد': 'Everything you need for electrical work in one place',
    'تصفح المنتجات': 'Browse Products', '⚡ متجر الأدوات الكهربائية': '⚡ Electrical Supplies Store', '💡 اطفي النور': '💡 Turn Off the Lights', 'ابحث عن المنتج': 'Search products',
    'أقسام POWER ZONE': 'POWER ZONE Categories', 'الماركات': 'Brands', 'مفاتيح وبرايز فينوس': 'Venus Switches & Sockets',
    'عرض المنتجات ←': 'View Products ←', 'منتجات ومستلزمات سانشي': 'Sanchi Products & Supplies', 'مفاتيح كيون': 'Kyon Switches',
    'مفاتيح كهربائية من كيون': 'Electrical switches by Kyon', 'لمبات وسبوتات ووحدات إضاءة': 'Bulbs, Spotlights & Lighting Fixtures',
    'أنظمة إضاءة ماجنتك': 'Magnetic LED Lighting Systems', 'بروفايلات إضاءة LED': 'LED Lighting Profiles',
    'مستلزمات الكهرباء': 'Electrical Supplies', 'أسلاك وكابلات كهربائية': 'Electrical Wires & Cables',
    'القواطع الكهربائية': 'Electrical Breakers', 'قواطع ومفاتيح حماية': 'Breakers & Protection Switches',
    'خراطيم ومواسير كهرباء': 'Electrical Hoses & Conduits', 'الأدوات الكهربائية': 'Electrical Tools',
    'عدد وأدوات كهربائية': 'Electrical Equipment & Tools', 'لا توجد نتائج مطابقة للبحث.': 'No matching results found.',
    '🔥 عروض POWER ZONE': '🔥 POWER ZONE Offers', 'استنوا عروضنا وخصوماتنا المميزة على المنتجات الكهربائية.': 'Stay tuned for special offers and discounts on electrical products.',
    'عروض قريبًا ⚡': 'Offers Coming Soon ⚡', 'لماذا POWER ZONE؟': 'Why POWER ZONE?', '⚡ منتجات متنوعة': '⚡ Wide Product Range',
    'مجموعة متنوعة من الأدوات الكهربائية.': 'A wide selection of electrical supplies.', '🛒 طلب سهل': '🛒 Easy Ordering',
    'اختار منتجاتك وأضفها إلى السلة.': 'Choose your products and add them to your cart.', '📱 تواصل مباشر': '📱 Direct Contact',
    'تواصل معنا بسهولة عن طريق واتساب.': 'Get in touch with us easily via WhatsApp.',
    'POWER ZONE متجر متخصص في الأدوات والمستلزمات الكهربائية، نوفر مجموعة متنوعة من المنتجات لتلبية احتياجاتك. هدفنا تسهيل اختيار المنتجات وإرسال طلباتك بسهولة.': 'POWER ZONE specializes in electrical tools and supplies, offering a wide range of products to meet your needs. We make it easy to choose products and place orders.',
    'متجر الأدوات الكهربائية ⚡': 'Electrical Supplies Store ⚡', 'كل الحقوق محفوظة ©': 'All rights reserved ©',
    'منتجات فينوس | POWER ZONE': 'Venus Products | POWER ZONE', 'منتجات فينوس': 'Venus Products',
    'اكتشف مجموعة فينوس للمفاتيح والبرايز': 'Explore the Venus switches and sockets collection',
    'جودة مميزة لجميع احتياجاتك الكهربائية': 'Excellent quality for all your electrical needs', 'قسم فينوس': 'Venus Collection',
    'اختر المنتج والكمية المطلوبة وأضفها إلى سلة مشترياتك': 'Choose a product and quantity, then add it to your cart',
    'بريزة فينوس': 'Venus Socket', 'مفتاح فينوس': 'Venus Switch', 'شاسيه فينوس': 'Venus Faceplate',
    '28 جنيه': 'EGP 28', '12 جنيه': 'EGP 12', 'الكمية المطلوبة': 'Quantity', 'الكمية المطلوبة:': 'Quantity:',
    'إضافة إلى السلة 🛒': 'Add to Cart 🛒', '🛒 أضف إلى السلة': '🛒 Add to Cart', 'أضف إلى السلة 🛒': 'Add to Cart 🛒',
    '🛒 إضافة للسلة': '🛒 Add to Cart', 'السعر عند الطلب': 'Price on request', 'السعر حسب سعر اليوم': 'Price varies daily',
    'الأسلاك والكابلات | POWER ZONE': 'Wires & Cables | POWER ZONE', 'أسلاك سويدي وميجا بمقاسات مختلفة': 'Elsewedy and Mega wires in various sizes',
    'منتجات الأسلاك': 'Wire Products', 'اختار الشركة والمقاس والكمية واكتب ملاحظتك لكل صنف': 'Choose the brand, size, and quantity, and add a note for each item',
    '⚡ أولاً: أسلاك السويدي الأصلي': '⚡ 1. Original Elsewedy Wires', '⚡ ثانياً: أسلاك ميجا': '⚡ 2. Mega Wires',
    '📌 أسعار الأسلاك متغيرة حسب سعر اليوم، برجاء التواصل معنا لتأكيد السعر قبل الطلب.': '📌 Wire prices vary daily. Please contact us to confirm the price before ordering.',
    'القواطع الكهربائية | POWER ZONE': 'Electrical Breakers | POWER ZONE', 'مجموعة متنوعة من القواطع ومستلزمات الحماية الكهربائية': 'A wide selection of circuit breakers and electrical protection supplies',
    'منتجاتنا': 'Our Products', 'قاطع أوتوماتيك MCB': 'MCB Circuit Breaker', 'قواطع لحماية الدوائر الكهربائية': 'Breakers for electrical circuit protection',
    'قاطع تسريب أرضي RCCB': 'RCCB Residual Current Breaker', 'للحماية من تيار التسريب الأرضي': 'Protection against earth leakage current',
    'قاطع MCCB': 'MCCB Circuit Breaker', 'قواطع للتيارات والأحمال الأكبر': 'Breakers for higher currents and loads',
    'مفتاح تحويل': 'Changeover Switch', 'للتبديل بين مصادر التغذية الكهربائية': 'Switch between electrical power sources',
    'الماجنتك ليد | POWER ZONE': 'Magnetic LED | POWER ZONE', 'الماجنتك ليد': 'Magnetic LED',
    'أنظمة إضاءة Magnetic LED وإكسسواراتها': 'Magnetic LED lighting systems and accessories', 'اختار المنتج وحدد الكمية المطلوبة': 'Choose a product and select the quantity',
    'منتجات الماجنتك ليد': 'Magnetic LED Products', 'مسار ماجنتك': 'Magnetic Track', 'كشاف ماجنتك': 'Magnetic Spotlight',
    'ماجنتك لاينر': 'Magnetic Linear Light', 'إكسسوارات ماجنتك': 'Magnetic Accessories', 'طلباتي من الماجنتك ليد': 'My Magnetic LED Order',
    'إرسال الطلب عبر واتساب 💬': 'Send Order via WhatsApp 💬', 'فتح واتساب وإرسال الطلب 💬': 'Open WhatsApp and Send Order 💬',
    'قسم الإضاءة': 'Lighting', 'اختار الإضاءة المناسبة لمكانك': 'Choose the right lighting for your space',
    'تشكيلة متنوعة من منتجات الإضاءة العصرية': 'A diverse range of modern lighting products', 'منتجات الإضاءة': 'Lighting Products',
    'حدد المنتج والكمية المطلوبة وأضفها إلى سلة المشتريات': 'Select a product and quantity, then add it to your shopping cart',
    'لمبة LED': 'LED Bulb', 'سبوت لايت': 'Spotlight', 'بانل LED': 'LED Panel', 'نجفة': 'Chandelier',
    'قسم البروفايل': 'LED Profiles', '← الرجوع للرئيسية': '← Back to Home', 'بروفايل إضاءة LED': 'LED Lighting Profile',
    'قسم منتجات البروفايل ومستلزمات الإضاءة.': 'LED profiles and lighting accessories.', 'للاستفسار عن الأنواع والمقاسات المتاحة تواصل معنا.': 'Contact us to ask about available types and sizes.',
    'مفاتيح كيون | POWER ZONE': 'Kyon Switches | POWER ZONE', 'قسم مفاتيح كيون': 'Kyon Switches', 'مفتاح كيون مفرد': 'Single Kyon Switch',
    'مفتاح كيون مزدوج': 'Double Kyon Switch', 'بريزة كيون': 'Kyon Socket', 'للاستفسار عن الأنواع والموديلات المتاحة تواصل معنا.': 'Contact us to ask about available types and models.',
    'الأدوات الكهربائية | POWER ZONE': 'Electrical Tools | POWER ZONE', 'أدوات ومعدات تساعدك في جميع أعمال الكهرباء والصيانة': 'Tools and equipment for electrical work and maintenance',
    'شنيور كهربائي': 'Electric Drill', 'أدوات حفر واستخدامات متعددة': 'Drilling tools for a variety of uses', 'صاروخ تجليخ': 'Angle Grinder',
    'للقطع والتجليخ': 'For cutting and grinding', 'مفك كهربائي': 'Electric Screwdriver', 'لأعمال الفك والتركيب': 'For fastening and assembly',
    'أدوات قياس': 'Measuring Tools', 'أجهزة قياس وفحص كهربائي': 'Electrical testing and measurement devices',
    'الخراطيم والمواسير | POWER ZONE': 'Hoses & Conduits | POWER ZONE', 'الخراطيم والمواسير': 'Hoses & Conduits',
    'كل احتياجاتك من خراطيم ومواسير الكهرباء': 'Everything you need in electrical hoses and conduits', 'جودة عالية ومقاسات متنوعة': 'High quality in a range of sizes',
    'منتجات الخراطيم والمواسير': 'Hoses & Conduits Products', 'خرطوم كهرباء': 'Electrical Hose', 'خرطوم مرن': 'Flexible Hose', 'ماسورة كهرباء': 'Electrical Conduit',
    'POWER ZONE | سانشي SANCHI': 'POWER ZONE | Sanchi', 'SANCHI | سانشي': 'SANCHI', 'اكتشف أدوات سانشي الكهربائية': 'Explore Sanchi electrical tools',
    'جودة وأداء يناسب احتياجاتك': 'Quality and performance to suit your needs', 'منتجات': 'Products', 'شنيور سانشي': 'Sanchi Drill',
    'صاروخ تجليخ سانشي': 'Sanchi Angle Grinder', 'هيلتي سانشي': 'Sanchi Rotary Hammer', 'منشار كهربائي سانشي': 'Sanchi Electric Saw',
    'اطلب منتجات سانشي، وحدد الكمية المطلوبة، والسعر يتم تأكيده عند الطلب.': 'Order Sanchi products and choose the quantity. Price will be confirmed when you order.',
    '💬 تواصل معنا على واتساب': '💬 Contact us on WhatsApp', 'متجر الأدوات الكهربائية': 'Electrical Supplies Store',
    '©': '©', 'ابحث عن المنتج': 'Search for a product', 'اكتب كمية صحيحة': 'Enter a valid quantity', 'من فضلك أدخل كمية صحيحة': 'Please enter a valid quantity',
    'تمت إضافة المنتج إلى السلة بنجاح ✅': 'Product added to cart successfully ✅', 'تعذر حفظ المنتج، حاول مرة أخرى': 'Could not save the product. Please try again.',
    'تفاصيل المنتج': 'Product details', 'إزالة': 'Remove', 'حذف': 'Delete', 'زيادة الكمية': 'Increase quantity', 'تقليل الكمية': 'Decrease quantity',
    'أدخل اسمك': 'Enter your name', 'أدخل رقم هاتفك': 'Enter your phone number', 'أدخل عنوانك': 'Enter your address',
    'أضف ملاحظتك': 'Add a note', 'اكتب ملاحظاتك': 'Write your notes', 'السعر الإجمالي': 'Total Price', 'الإجمالي': 'Total',
    'استمرار التسوق': 'Continue Shopping', 'إفراغ السلة': 'Clear Cart', 'السلة فارغة': 'Your cart is empty', 'إتمام الطلب': 'Place Order',
    'طلبك': 'Your Order', 'المنتج': 'Product', 'الكمية': 'Quantity', 'السعر': 'Price', 'المجموع': 'Subtotal',
    'اسم المنتج': 'Product name', 'رقم الهاتف': 'Phone number', 'العنوان': 'Address', 'ملاحظات': 'Notes',
    'بحث': 'Search', 'كل المنتجات': 'All Products', 'عرض الكل': 'View All', 'اتصل بنا': 'Contact Us'
  };
  const reverse = Object.fromEntries(Object.entries(translations).map(([ar, en]) => [en, ar]));
  let language = 'ar';
  try { language = localStorage.getItem('powerZoneLanguage') || 'ar'; } catch (_) {}
  let changing = false;

  function translateValue(value, map) {
    if (typeof value !== 'string') return value;
    const trimmed = value.trim();
    if (!trimmed) return value;
    const translated = map[trimmed];
    if (!translated) return value;
    const start = value.indexOf(trimmed);
    return value.slice(0, start) + translated + value.slice(start + trimmed.length);
  }

  function applyLanguage() {
    if (changing) return;
    changing = true;
    const english = language === 'en';
    const map = english ? translations : reverse;
    document.documentElement.lang = english ? 'en' : 'ar';
    document.documentElement.dir = english ? 'ltr' : 'rtl';
    document.body.classList.toggle('pz-english', english);

    const title = document.querySelector('title');
    if (title) { const nextTitle = translateValue(title.textContent, map); if (nextTitle !== title.textContent) title.textContent = nextTitle; }

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.parentElement && node.parentElement.closest('script,style,.pz-lang-switch')) continue;
      const nextText = translateValue(node.nodeValue, map);
      if (nextText !== node.nodeValue) node.nodeValue = nextText;
    }
    document.querySelectorAll('input,textarea,button,a,[title],[aria-label]').forEach(el => {
      for (const attr of ['placeholder','title','aria-label','value']) {
        if (el.hasAttribute(attr)) { const value = el.getAttribute(attr); const nextValue = translateValue(value, map); if (nextValue !== value) el.setAttribute(attr, nextValue); }
      }
    });
    const toggle = document.querySelector('.pz-lang-switch');
    if (toggle) { const label = english ? 'العربية' : 'English'; if (toggle.textContent !== label) toggle.textContent = label; }
    changing = false;
  }

  function addButton() {
    const top = document.querySelector('header.pz .pz-top');
    if (!top || document.querySelector('.pz-lang-switch')) return false;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'pz-lang-switch';
    button.setAttribute('aria-label', 'Switch website language');
    button.addEventListener('click', () => {
      language = language === 'ar' ? 'en' : 'ar';
      try { localStorage.setItem('powerZoneLanguage', language); } catch (_) {}
      applyLanguage();
    });
    top.appendChild(button);
    const style = document.createElement('style');
    style.textContent = 'header.pz .pz-top{flex-wrap:wrap}header.pz .pz-lang-switch{flex:none;border:1px solid #ffc400;background:#222222;color:#ffc400;border-radius:22px;padding:7px 13px;font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap}header.pz .pz-lang-switch:hover{background:#ffc400;color:#111111}body.pz-english{direction:ltr}body.pz-english header.pz{text-align:left}body.pz-english .pz-names{direction:ltr}body.pz-english input,body.pz-english textarea{direction:ltr}';
    document.head.appendChild(style);
    applyLanguage();
    return true;
  }

  if (!addButton()) {
    const retry = new MutationObserver(() => { if (addButton()) retry.disconnect(); });
    retry.observe(document.documentElement, { childList: true, subtree: true });
  }

  const observer = new MutationObserver(() => {
    if (language === 'en' && !changing) applyLanguage();
  });
  observer.observe(document.documentElement, { childList: true, characterData: true, subtree: true });
})();
