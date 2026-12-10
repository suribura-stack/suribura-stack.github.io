const products = [
  { id: 1, name: "Cute Canva Templates", thai: "เทมเพลต Canva สุดคิ้วท์", price: 99, icon: "🎀" },
  { id: 2, name: "Pastel Digital Planner", thai: "แพลนเนอร์ดิจิทัลพาสเทล", price: 129, icon: "🌷" },
  { id: 3, name: "Lovely Sticker Pack", thai: "สติกเกอร์ดิจิทัล", price: 59, icon: "🧸" },
  { id: 4, name: "Cute E-book", thai: "หนังสืออิเล็กทรอนิกส์", price: 159, icon: "📖" }
];

let cart = [];
let language = STORE_CONFIG.defaultLanguage || "th";
let supabaseClient = null;
let activeOrder = null;
let selectedSlip = null;
const $ = id => document.getElementById(id);
const money = value => `฿${Number(value).toLocaleString("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const t = (th, en) => language === "th" ? th : en;

function initSupabase() {
  if (!STORE_CONFIG.supabaseUrl || !STORE_CONFIG.supabaseAnonKey || !window.supabase) return;
  supabaseClient = window.supabase.createClient(STORE_CONFIG.supabaseUrl, STORE_CONFIG.supabaseAnonKey);
}

function renderProducts() {
  $("products").innerHTML = products.map(p => `
    <article class="product-card">
      <div class="product-image">${p.icon}</div>
      <h3>${language === "th" ? p.thai : p.name}</h3>
      <p>${t("สินค้าดิจิทัลดาวน์โหลด", "Digital Download")}</p>
      <div class="product-price">${money(p.price)}</div>
      <button onclick="addToCart(${p.id})">${t("เพิ่มลงตะกร้า ♡", "Add to Cart ♡")}</button>
    </article>`).join("");
}

function addToCart(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;
  const found = cart.find(item => item.id === id);
  if (found) found.quantity += 1;
  else cart.push({ ...product, quantity: 1 });
  renderCart();
}

function changeQuantity(id, delta) {
  const item = cart.find(p => p.id === id);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) cart = cart.filter(p => p.id !== id);
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter(p => p.id !== id);
  renderCart();
}

function renderCart() {
  const count = cart.reduce((sum, p) => sum + p.quantity, 0);
  $("cartCount").textContent = count;
  $("cartItems").innerHTML = cart.length ? cart.map(p => `
    <div class="cart-row">
      <div class="cart-product"><span>${p.icon} ${language === "th" ? p.thai : p.name}</span><small>${money(p.price)} ${t("/ ชิ้น", "/ item")}</small></div>
      <div class="quantity-control">
        <button aria-label="ลดจำนวน" onclick="changeQuantity(${p.id}, -1)">−</button>
        <strong>${p.quantity}</strong>
        <button aria-label="เพิ่มจำนวน" onclick="changeQuantity(${p.id}, 1)">+</button>
        <button class="remove-item" aria-label="ลบสินค้า" onclick="removeFromCart(${p.id})">✕</button>
      </div>
    </div>`).join("") : t("ยังไม่มีสินค้า ♡", "Your cart is empty ♡");
  const total = cart.reduce((sum, p) => sum + p.price * p.quantity, 0);
  $("cartTotal").textContent = `${t("รวม ", "Total ")}${money(total)}`;
  $("checkoutBtn").disabled = cart.length === 0;
}

function openCart() { $("cartModal").classList.remove("hidden"); }
function closeCart() { $("cartModal").classList.add("hidden"); }

function setStatus(message, type = "info") {
  const el = $("paymentStatus");
  el.textContent = message;
  el.className = `payment-status ${type}`;
  el.classList.remove("hidden");
}

function openPayment(order) {
  activeOrder = order;
  selectedSlip = null;
  $("paymentOrderId").textContent = order.order_number || order.id;
  $("paymentAmount").textContent = money(order.total_amount);
  const qr = $("paymentQr");
  if (STORE_CONFIG.paymentQrImageUrl) {
    qr.src = STORE_CONFIG.paymentQrImageUrl;
    qr.classList.remove("hidden");
    $("qrMissing").classList.add("hidden");
  } else {
    qr.removeAttribute("src");
    qr.classList.add("hidden");
    $("qrMissing").classList.remove("hidden");
  }
  $("paymentModal").classList.remove("hidden");
  $("slipFile").value = "";
  $("slipPreview").classList.add("hidden");
  $("verifySlipBtn").disabled = true;
  $("paymentStatus").classList.add("hidden");
}

async function createOrder() {
  if (!supabaseClient) {
    alert(t("ระบบยังไม่ได้ตั้งค่า Supabase กรุณาตั้งค่า URL และ anon key ใน config.js ก่อนค่ะ", "Supabase is not configured. Add the URL and anon key in config.js first."));
    return;
  }
  const email = $("customerEmail").value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    alert(t("กรุณากรอกอีเมลให้ถูกต้องค่ะ", "Please enter a valid email address."));
    return;
  }
  if (!cart.length) return;
  const button = $("checkoutBtn");
  button.disabled = true;
  button.textContent = t("กำลังสร้างคำสั่งซื้อ...", "Creating order...");
  try {
    const { data, error } = await supabaseClient.functions.invoke("create-order", {
      body: { email, items: cart.map(p => ({ product_id: p.id, quantity: p.quantity })) }
    });
    if (error) throw error;
    if (!data?.order) throw new Error(data?.error || "ไม่สามารถสร้างคำสั่งซื้อได้");
    closeCart();
    openPayment(data.order);
  } catch (error) {
    console.error(error);
    alert(error.message || t("สร้างคำสั่งซื้อไม่สำเร็จค่ะ", "Could not create the order."));
  } finally {
    button.disabled = false;
    button.textContent = t("ดำเนินการชำระเงิน ♡", "Proceed to Payment ♡");
  }
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function verifySlip() {
  if (!supabaseClient || !activeOrder || !selectedSlip) return;
  const button = $("verifySlipBtn");
  button.disabled = true;
  button.textContent = t("กำลังตรวจสอบสลิป...", "Verifying slip...");
  setStatus(t("กำลังตรวจสอบยอดเงินและบัญชีผู้รับ กรุณาอย่าปิดหน้านี้", "Checking payment amount and recipient. Please keep this page open."));
  try {
    const base64 = await fileToBase64(selectedSlip);
    const { data, error } = await supabaseClient.functions.invoke("verify-slip", {
      body: { order_id: activeOrder.id, image_base64: base64, mime_type: selectedSlip.type }
    });
    if (error) throw error;
    if (!data?.success) throw new Error(data?.message || "ตรวจสอบสลิปไม่ผ่าน");
    setStatus(t("ชำระเงินสำเร็จ! ระบบยืนยันยอดแล้วค่ะ ♡", "Payment verified successfully! ♡"), "success");
    $("receiptOrder").textContent = data.order_number || activeOrder.order_number || activeOrder.id;
    $("receiptTotal").textContent = money(activeOrder.total_amount);
    $("receiptPanel").classList.remove("hidden");
    if (data.delivery_links?.length) {
      $("deliveryLinks").innerHTML = data.delivery_links.map(item => `<a class="delivery-link" href="${escapeAttribute(item.url)}" target="_blank" rel="noopener">${escapeHTML(item.name)} ↗</a>`).join("");
      $("deliveryPanel").classList.remove("hidden");
    }
    cart = [];
    renderCart();
    button.textContent = t("ตรวจสอบสำเร็จ ♡", "Verified ♡");
  } catch (error) {
    console.error(error);
    setStatus(error.message || t("ตรวจสอบสลิปไม่สำเร็จ กรุณาลองใหม่ค่ะ", "Slip verification failed. Please try again."), "error");
    button.disabled = false;
    button.textContent = t("ตรวจสอบสลิป ♡", "Verify Slip ♡");
  }
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function escapeAttribute(value) { return escapeHTML(value); }
function printReceipt() { window.print(); }

$("cartBtn").addEventListener("click", openCart);
$("closeCart").addEventListener("click", closeCart);
$("closePayment").addEventListener("click", () => $("paymentModal").classList.add("hidden"));
$("checkoutBtn").addEventListener("click", createOrder);
$("verifySlipBtn").addEventListener("click", verifySlip);
$("slipFile").addEventListener("change", event => {
  const file = event.target.files?.[0];
  selectedSlip = null;
  if (!file) return;
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 4 * 1024 * 1024) {
    alert(t("กรุณาเลือกรูป JPG, PNG หรือ WEBP ขนาดไม่เกิน 4 MB", "Choose a JPG, PNG or WEBP image up to 4 MB."));
    event.target.value = "";
    return;
  }
  selectedSlip = file;
  $("slipPreview").src = URL.createObjectURL(file);
  $("slipPreview").classList.remove("hidden");
  $("verifySlipBtn").disabled = false;
});

$("languageBtn").addEventListener("click", () => {
  language = language === "th" ? "en" : "th";
  $("languageBtn").textContent = language === "th" ? "EN" : "TH";
  document.documentElement.lang = language;
  document.querySelectorAll("[data-th]").forEach(el => {
    el.textContent = el.getAttribute(language === "th" ? "data-th" : "data-en");
  });
  renderProducts(); renderCart();
});

$("themeBtn").addEventListener("click", () => {
  document.body.classList.toggle("dark");
  $("themeBtn").textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
});

$("musicBtn").addEventListener("click", async () => {
  const music = $("lofiMusic");
  if (music.paused) {
    try { await music.play(); $("musicBtn").textContent = "♫ ON"; }
    catch { alert(t("ไม่สามารถเปิดเพลงได้ กรุณาตรวจสอบไฟล์เพลง", "Unable to play the music file.")); }
  } else { music.pause(); $("musicBtn").textContent = "♫"; }
});

initSupabase();
renderProducts();
renderCart();
