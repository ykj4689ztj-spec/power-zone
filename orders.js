(function () {
  const config = window.POWER_ZONE_SUPABASE || {};
  let client;

  function getClient() {
    if (client) return client;
    if (!config.url || !config.publishableKey || !window.supabase?.createClient) {
      throw new Error("تعذر تحميل خدمة الطلبات. حدّث الصفحة وحاول مرة أخرى.");
    }
    client = window.supabase.createClient(config.url, config.publishableKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
    return client;
  }

  function cleanText(value, maxLength) { return String(value ?? "").trim().slice(0, maxLength); }
  function normalizeTrackingToken(value) { const text = cleanText(value, 160).normalize("NFKC").replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x0660)).replace(/[\u06f0-\u06f9]/g, d => String(d.charCodeAt(0) - 0x06f0)); const digits = text.replace(/[^0-9]/g, ""); return digits.length === 24 ? digits : text.toLowerCase().replace(/[^a-f0-9]/g, ""); }
  function generateTrackingToken() {
    let digits = "";
    while (digits.length < 24) {
      const bytes = crypto.getRandomValues(new Uint8Array(32));
      for (let i = 0; i < bytes.length && digits.length < 24; i++) {
        if (bytes[i] < 250) digits += String(bytes[i] % 10);
      }
    }
    return digits;
  }
  function prepareOrder(input) {
    const customerName=cleanText(input.name,120), customerPhone=cleanText(input.phone,30).replace(/[\s-]/g,""), customerAddress=cleanText(input.address,500), customerNotes=cleanText(input.notes,1000), cart=Array.isArray(input.items)?input.items:[];
    if(customerName.length<2) throw new Error("اكتب الاسم بالكامل.");
    if(!/^01[0125][0-9]{8}$/.test(customerPhone)) throw new Error("أدخل رقم موبايل مصري صحيح.");
    if(customerAddress.length<5) throw new Error("اكتب عنوان التوصيل بالتفصيل.");
    if(cart.length<1||cart.length>50) throw new Error("عدد المنتجات المختلفة في الطلب غير صحيح (الحد الأقصى 50 منتجًا).");
    const items=cart.map(item=>{const name=cleanText(item.name,160),color=cleanText(item.color,60),quantity=Number(item.quantity??item.qty??1),price=Number(item.price);if(!name||!Number.isSafeInteger(quantity)||quantity<1)throw new Error("يوجد منتج أو كمية غير صحيحة في السلة.");return{name,color,quantity,unit_price:Number.isFinite(price)&&price>0?Math.min(price,10000000):null};});
    const total=items.every(item=>item.unit_price!==null)?Math.round(items.reduce((sum,item)=>sum+item.unit_price*item.quantity,0)*100)/100:0;
    if(!Number.isFinite(total))throw new Error("قيمة الطلب كبيرة جدًا. قسّم الكمية على أكثر من طلب.");
    return{customer_name:customerName,customer_phone:customerPhone,customer_address:customerAddress,customer_notes:customerNotes,items,total};
  }
  async function submitOrder(input){const payload=prepareOrder(input),trackingToken=generateTrackingToken(),digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(trackingToken)),trackingTokenHash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");const{error}=await getClient().from("orders").insert({...payload,tracking_token_hash:trackingTokenHash});if(error)throw new Error("لم يتم حفظ الطلب. "+(error.message||"حاول مرة أخرى."));return trackingToken;}
  async function trackOrder(token){token=normalizeTrackingToken(token);if(!/^(?:[0-9]{24}|[a-f0-9]{32}|[a-f0-9]{64})$/.test(token))throw new Error("اكتب الرمز الجديد المكوّن من 24 رقمًا، أو الصق رمزًا قديمًا.");const{data,error}=await getClient().rpc("track_powerzone_order",{p_tracking_token:token});if(error)throw new Error("تعذر التحقق من الرمز الآن. حاول مرة أخرى.");if(!Array.isArray(data)||!data.length)throw new Error("لم نعثر على طلب بهذا الرمز. راجع الرمز وحاول مرة أخرى.");return{status:data[0].order_status,createdAt:data[0].order_created_at};}
  async function getRole(){const c=getClient(),{data:session,error:sessionError}=await c.auth.getSession();if(sessionError||!session?.session)return"none";const{data:isAdmin,error:adminError}=await c.rpc("is_powerzone_admin");if(!adminError&&isAdmin===true)return"admin";const{data:isStaff,error:staffError}=await c.rpc("is_powerzone_staff");return!staffError&&isStaff===true?"staff":"none";}
  async function signIn(identifier,password){const c=getClient(),value=cleanText(identifier,254).toLowerCase();let user;if(value.includes("@")){const{data,error}=await c.auth.signInWithPassword({email:value,password});if(error)throw new Error("تعذر تسجيل الدخول. راجع اسم المستخدم وكلمة المرور.");user=data.user;}else{if(!/^[a-z0-9][a-z0-9_-]{2,31}$/.test(value))throw new Error("اكتب اسم المستخدم الإنجليزي بشكل صحيح.");const{data,error}=await c.functions.invoke("staff-login",{body:{username:value,password}});if(error||!data?.session){let message="اسم المستخدم أو كلمة المرور غير صحيحة.";try{const response=error?.context;if(response){const details=await response.json();message=details.error||message;}}catch(_){}throw new Error(message);}const{data:sessionData,error:setError}=await c.auth.setSession({access_token:data.session.access_token,refresh_token:data.session.refresh_token});if(setError)throw new Error("تعذر بدء جلسة العامل. حاول مرة أخرى.");user=sessionData.user;}const role=await getRole();if(role==="none"){await c.auth.signOut();throw new Error("هذا الحساب غير مصرح له بدخول لوحة الطلبات.");}if(role==="admin"){try{localStorage.setItem("pz_admin_visible_until",String(Date.now()+8*60*60*1000));}catch(_){}}return{user,role};}
  async function signUpAdmin(email,password){let redirectTo=window.location.href.split('#')[0];if(window.parent!==window){try{redirectTo=new URL('order-admin.html',window.parent.location.href).href;}catch(_){}}const{data,error}=await getClient().auth.signUp({email:cleanText(email,254).toLowerCase(),password,options:{emailRedirectTo:redirectTo}});if(error)throw new Error("تعذر إنشاء الحساب. تحقق من البريد وكلمة المرور وإعداد تأكيد البريد.");if(!data.session)return{needsConfirmation:true};const{data:allowed,error:permissionError}=await getClient().rpc("is_powerzone_admin");if(permissionError||allowed!==true){await getClient().auth.signOut();throw new Error("تم إنشاء الحساب، لكن هذا البريد غير مصرح له كمسؤول.");}return{needsConfirmation:false,user:data.user};}
  async function updatePassword(password){if(typeof password!=="string"||password.length<12)throw new Error("اختر كلمة مرور لا تقل عن 12 حرفًا.");const{data,error}=await getClient().auth.getSession();if(error||!data.session)throw new Error("سجّل الدخول أولًا لتغيير كلمة المرور.");const{error:updateError}=await getClient().auth.updateUser({password});if(updateError)throw new Error("تعذر تغيير كلمة المرور. جرّب كلمة أخرى أو سجّل الدخول مجددًا.");}
  async function sendPasswordReset(email){const address=cleanText(email,254).toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address))throw new Error("اكتب بريدًا إلكترونيًا صحيحًا أولًا.");const{error}=await getClient().auth.resetPasswordForEmail(address,{redirectTo:"https://ykj4689ztj-spec.github.io/power-zone/order-admin.html?recovery=1"});if(error)throw new Error("تعذر إرسال رابط التغيير. تأكد من إعداد رابط الاستعادة وحاول مرة أخرى.");}
  async function getSession(){const{data,error}=await getClient().auth.getSession();if(error)throw error;return data.session;}
  async function isAdmin(){const{data:s,error:sErr}=await getClient().auth.getSession();if(sErr||!s.session)return false;const{data,error}=await getClient().rpc("is_powerzone_admin");return!error&&data===true;}
  async function listOrders(){const{data,error}=await getClient().from("orders").select("id,customer_name,customer_phone,customer_address,customer_notes,items,total,status,created_at").order("created_at",{ascending:false}).limit(100);if(error)throw new Error("تعذر تحميل الطلبات. تأكد أن حسابك مصرح له.");return data||[];}
  async function updateStatus(id,status){if(!["new","confirmed","processing","preparing","shipped","delivered","completed","cancelled"].includes(status))throw new Error("حالة الطلب غير صالحة.");const{error}=await getClient().from("orders").update({status}).eq("id",id);if(error)throw new Error("تعذر تحديث حالة الطلب.");}
  async function deleteOrder(id){if(!(await isAdmin()))throw new Error("حذف الطلبات متاح للمسؤول فقط.");const{error}=await getClient().from("orders").delete().eq("id",id);if(error)throw new Error("تعذر حذف الطلب. تأكد من صلاحية المسؤول وحاول مرة أخرى.");}
  async function manageStaff(action,payload={}){const{data,error}=await getClient().functions.invoke("staff-management",{body:{action,...payload}});if(error){let message=error.message||"تعذر إدارة حساب العامل.";try{const response=error.context;if(response){const details=await response.json();message=details.error||message;}}catch(_){}throw new Error(message);}if(data?.error)throw new Error(data.error);return data;}
  async function listStaff(){const data=await manageStaff("list");return data.accounts||[];}
  async function requireAdmin(){if(!(await isAdmin()))throw new Error("يجب تسجيل الدخول بحساب مسؤول معتمد لإدارة الكتالوج.");}
  async function listCatalog(){const[c,p]=await Promise.all([getClient().from("catalog_categories").select("slug,name,page_path,sort_order,active").order("sort_order"),getClient().from("catalog_products").select("id,slug,name,category_slug,price,image_url,active").order("name")]);if(c.error||p.error)throw new Error("تعذر تحميل كتالوج المتجر. حدّث الصفحة.");return{categories:c.data||[],products:p.data||[]};}
  async function saveCategory(row){await requireAdmin();const payload={slug:cleanText(row.slug,80).toLowerCase(),name:cleanText(row.name,100),page_path:cleanText(row.page_path,100),sort_order:Number(row.sort_order)||0,active:!!row.active,updated_at:new Date().toISOString()};const{error}=await getClient().from("catalog_categories").upsert(payload);if(error)throw new Error("تعذر حفظ القسم: "+error.message);return payload;}
  async function saveProduct(row){await requireAdmin();const payload={slug:cleanText(row.slug,100).toLowerCase(),name:cleanText(row.name,160),category_slug:cleanText(row.category_slug,80),price:row.price===""||row.price==null?null:Number(row.price),image_url:row.image_url||null,active:!!row.active,updated_at:new Date().toISOString()};if(!payload.name||!payload.slug||!payload.category_slug||payload.price!==null&&(!Number.isFinite(payload.price)||payload.price<0))throw new Error("راجع الاسم والقسم والسعر؛ السعر يجب أن يكون صفرًا أو أكبر.");const{error}=await getClient().from("catalog_products").upsert(payload,{onConflict:"slug"});if(error)throw new Error("تعذر حفظ الصنف: "+error.message);return payload;}
  async function deleteProduct(id){await requireAdmin();const{error}=await getClient().from("catalog_products").delete().eq("id",id);if(error)throw new Error("تعذر حذف الصنف.");}
  async function uploadCatalogImage(file){await requireAdmin();if(!file||!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>5*1024*1024)throw new Error("اختر صورة JPG أو PNG أو WEBP بحجم لا يتجاوز 5 ميجابايت.");const ext={"image/jpeg":"jpg","image/png":"png","image/webp":"webp"}[file.type],path=crypto.randomUUID()+"."+ext,{error}=await getClient().storage.from("catalog-images").upload(path,file,{contentType:file.type,upsert:false});if(error)throw new Error("تعذر رفع الصورة: "+error.message);return getClient().storage.from("catalog-images").getPublicUrl(path).data.publicUrl;}
  async function signOut(){const{error}=await getClient().auth.signOut();if(error)throw error;try{localStorage.removeItem("pz_admin_visible_until");}catch(_){}}
  window.PZOrders={submitOrder,trackOrder,signIn,signUpAdmin,updatePassword,sendPasswordReset,getSession,isAdmin,getRole,listOrders,updateStatus,deleteOrder,manageStaff,listStaff,listCatalog,saveCategory,saveProduct,deleteProduct,uploadCatalogImage,signOut};
})();
