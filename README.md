# POWER ZONE

متجر POWER ZONE للأدوات والمستلزمات الكهربائية، موقع عربي (RTL) على GitHub Pages مع Supabase للطلبات والكتالوج.

**الموقع:** https://ykj4689ztj-spec.github.io/power-zone/

![رمز QR للموقع](POWERZONE-QR.png)

ملفات الطباعة: [SVG](POWERZONE-QR-standalone.svg) · [PNG](POWERZONE-QR-standalone.png)

## هيكل المشروع

| الملف | الوظيفة |
|---|---|
| `home.html` | الصفحة الرئيسية |
| `Venus.html` `Sanchi.html` `kyon.html` `breakers.html` `cables.html` `hoses.html` `lighting.html` `magnetic-led.html` `tools.html` | صفحات الأقسام |
| `cart.html` `order-track.html` `profile.html` `order-admin.html` | السلة وتتبع الطلب والبروفايل ولوحة الإدارة |
| `orders.js` | الاتصال بـ Supabase (الطلبات، الدخول، الكتالوج) |
| `orders-config.js` | إعدادات Supabase العامة |
| `catalog.js` `language.js` | تحميل الكتالوج وتبديل اللغة |
| `shell.template.html` + `build.py` | قالب الموقع وسكربت البناء |
| `index.html` | **ملف مُولَّد**، لا يُعدَّل يدويًا |
| `supabase/` | قاعدة البيانات والدوال |

## التعديل

الموقع يعمل كصفحة واحدة تحمّل باقي الصفحات داخلها. بعد أي تعديل في الصفحات شغّل:

```
python3 build.py
```

ثم ارفع التغييرات (بما فيها `index.html`).

عند تعديل `orders.js` أو `orders-config.js` غيّر رقم `?v=` في وسوم السكربت (ابحث عن `orders.js?v=`) حتى لا يستخدم المتصفح نسخة قديمة.
