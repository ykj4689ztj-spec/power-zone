(function () {
  const config = window.POWER_ZONE_SUPABASE || {};
  let client;

  function getClient() {
    if (client) return client;
    if (!config.url || !config.publishableKey || !window.supabase?.createClient) {
      throw new Error("تعذر تحميل خدمة الطلبات. حدّث الصفحة وحاول مرة أخرى.");
    }
    client = window.supabase.createClient(config.url, config.publishableKey, {
      auth: { persistSession: false, autoRefreshToken: true, detectSessionInUrl: true }
    });
    return client;
  }

  function cleanText(value, maxLength) {
    return String(value ?? "").trim().slice(0, maxLength);
  }

  function prepareOrder(input) {
    const customerName = cleanText(input.name, 120);
    const customerPhone = cleanText(input.phone, 30).replace(/[\s-]/g, "");
    const customerAddress = cleanText(input.address, 500);
    const customerNotes = cleanText(input.notes, 1000);
    const cart = Array.isArray(input.items) ? input.items : [];

    if (customerName.length < 2) throw new Error("اكتب الاسم بالكامل.");
    if (!/^01[0125][0-9]{8}$/.test(customerPhone)) throw new Error("أدخل رقم موبايل مصري صحيح.");
    if (customerAddress.length < 5) throw new Error("اكتب عنوان التوصيل بالتفصيل.");
    if (cart.length < 1 || cart.length > 50) throw new Error("عدد المنتجات المختلفة في الطلب غير صحيح (الحد الأقصى 50 منتجًا).");

    const items = cart.map((item) => {
      const name = cleanText(item.name, 160);
      const color = cleanText(item.color, 60);
      const quantity = Number(item.quantity ?? item.qty ?? 1);
      const price = Number(item.price);
      if (!name || !Number.isSafeInteger(quantity) || quantity < 1) {
        throw new Error("يوجد منتج أو كمية غير صحيحة في السلة.");
      }
      return {
        name,
        color,
        quantity,
        unit_price: Number.isFinite(price) && price > 0 ? Math.min(price, 10000000) : null
      };
    });

    const total = items.every((item) => item.unit_price !== null)
      ? Math.round(items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0) * 100) / 100
      : 0;
    if (!Number.isFinite(total)) throw new Error("قيمة الطلب كبيرة جدًا. قسّم الكمية على أكثر من طلب.");

    return {
      customer_name: customerName,
      customer_phone: customerPhone,
      customer_address: customerAddress,
      customer_notes: customerNotes,
      items,
      total
    };
  }

  async function submitOrder(input) {
    const payload = prepareOrder(input);
    const random = crypto.getRandomValues(new Uint8Array(32));
    const trackingToken = Array.from(random, (byte) => byte.toString(16).padStart(2, "0")).join("");
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(trackingToken));
    const trackingTokenHash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
    const { error } = await getClient().from("orders").insert({ ...payload, tracking_token_hash: trackingTokenHash });
    if (error) throw new Error("لم يتم حفظ الطلب. " + (error.message || "حاول مرة أخرى."));
    return trackingToken;
  }

  async function trackOrder(trackingToken) {
    const token = cleanText(trackingToken, 64).toLowerCase();
    if (!/^[a-f0-9]{64}$/.test(token)) throw new Error("اكتب رمز متابعة صحيحًا مكوّنًا من 64 خانة.");
    const { data, error } = await getClient().rpc("track_powerzone_order", { p_tracking_token: token });
    if (error) throw new Error("تعذر التحقق من الرمز الآن. حاول مرة أخرى.");
    if (!Array.isArray(data) || !data.length) throw new Error("لم نعثر على طلب بهذا الرمز. راجع الرمز وحاول مرة أخرى.");
    return { status: data[0].order_status, createdAt: data[0].order_created_at };
  }

  async function signIn(email, password) {
    const { data, error } = await getClient().auth.signInWithPassword({
      email: cleanText(email, 254).toLowerCase(), password
    });
    if (error) throw new Error("تعذر تسجيل الدخول. راجع البريد وكلمة المرور.");
    const { data: allowed, error: permissionError } = await getClient().rpc("is_powerzone_admin");
    if (permissionError || allowed !== true) {
      await getClient().auth.signOut();
      throw new Error("هذا الحساب غير مصرح له بعرض الطلبات.");
    }
    return data.user;
  }

  async function signUpAdmin(email, password) {
    let redirectTo = window.location.href.split('#')[0];
    if (window.parent !== window) {
      try { redirectTo = new URL('order-admin.html', window.parent.location.href).href; } catch (_) {}
    }
    const { data, error } = await getClient().auth.signUp({
      email: cleanText(email, 254).toLowerCase(), password,
      options: { emailRedirectTo: redirectTo }
    });
    if (error) throw new Error("تعذر إنشاء الحساب. تحقق من البريد وكلمة المرور وإعداد تأكيد البريد.");
    if (!data.session) return { needsConfirmation: true };
    const { data: allowed, error: permissionError } = await getClient().rpc("is_powerzone_admin");
    if (permissionError || allowed !== true) {
      await getClient().auth.signOut();
      throw new Error("تم إنشاء الحساب، لكن هذا البريد غير مصرح له كمسؤول.");
    }
    return { needsConfirmation: false, user: data.user };
  }

  async function updatePassword(password) {
    if (typeof password !== "string" || password.length < 12) throw new Error("اختر كلمة مرور لا تقل عن 12 حرفًا.");
    const { data: sessionData, error: sessionError } = await getClient().auth.getSession();
    if (sessionError || !sessionData.session) throw new Error("سجّل الدخول أولًا لتغيير كلمة المرور.");
    const { error } = await getClient().auth.updateUser({ password });
    if (error) throw new Error("تعذر تغيير كلمة المرور. جرّب كلمة أخرى أو سجّل الدخول مجددًا.");
  }

  async function sendPasswordReset(email) {
    const address = cleanText(email, 254).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) throw new Error("اكتب بريدًا إلكترونيًا صحيحًا أولًا.");
    const redirectTo = "https://ykj4689ztj-spec.github.io/power-zone/order-admin.html?recovery=1";
    const { error } = await getClient().auth.resetPasswordForEmail(address, { redirectTo });
    if (error) throw new Error("تعذر إرسال رابط التغيير. تأكد من إعداد رابط الاستعادة وحاول مرة أخرى.");
  }

  async function getSession() {
    const { data, error } = await getClient().auth.getSession();
    if (error) throw error;
    return data.session;
  }

  async function isAdmin() {
    const { data: sessionData, error: sessionError } = await getClient().auth.getSession();
    if (sessionError || !sessionData.session) return false;
    const { data, error } = await getClient().rpc("is_powerzone_admin");
    return !error && data === true;
  }

  async function listOrders() {
    const { data, error } = await getClient().from("orders")
      .select("id,customer_name,customer_phone,customer_address,customer_notes,items,total,status,created_at")
      .order("created_at", { ascending: false }).limit(100);
    if (error) throw new Error("تعذر تحميل الطلبات. تأكد أن حسابك مصرح له.");
    return data || [];
  }

  async function updateStatus(id, status) {
    const allowed = ["new", "processing", "completed", "cancelled"];
    if (!allowed.includes(status)) throw new Error("حالة الطلب غير صالحة.");
    const { error } = await getClient().from("orders").update({ status }).eq("id", id);
    if (error) throw new Error("تعذر تحديث حالة الطلب.");
  }

  async function deleteOrder(id) {
    const { error } = await getClient().from("orders").delete().eq("id", id);
    if (error) throw new Error("تعذر حذف الطلب. تأكد من صلاحية المسؤول وحاول مرة أخرى.");
  }

  async function signOut() {
    const { error } = await getClient().auth.signOut();
    if (error) throw error;
  }

  window.PZOrders = { submitOrder, trackOrder, signIn, signUpAdmin, updatePassword, sendPasswordReset, getSession, isAdmin, listOrders, updateStatus, deleteOrder, signOut };
})();
