

const products = [
  {
    id: 1,
    name: "Cute Canva Templates",
    thai: "เทมเพลต Canva สุดคิ้วท์",
    price: 99,
    icon: "🎀"
  },
  {
    id: 2,
    name: "Pastel Digital Planner",
    thai: "แพลนเนอร์ดิจิทัลพาสเทล",
    price: 129,
    icon: "🌷"
  },
  {
    id: 3,
    name: "Lovely Sticker Pack",
    thai: "สติกเกอร์ดิจิทัล",
    price: 59,
    icon: "🧸"
  },
  {
    id: 4,
    name: "Cute E-book",
    thai: "หนังสืออิเล็กทรอนิกส์",
    price: 159,
    icon: "📖"
  }
];

let cart = [];
let language = "th";

const $ = id => document.getElementById(id);

function renderProducts() {
  $("products").innerHTML = products.map(p => `
    <article class="product-card">
      <div class="product-image">${p.icon}</div>
      <h3>${language === "th" ? p.thai : p.name}</h3>
      <p>${language === "th" ? "สินค้าดิจิทัลดาวน์โหลด" : "Digital Download"}</p>
      <div class="product-price">฿${p.price}</div>
      <button onclick="addToCart(${p.id})">
        ${language === "th" ? "เพิ่มลงตะกร้า ♡" : "Add to Cart ♡"}
      </button>
    </article>
  `).join("");
}

function addToCart(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;

  cart.push(product);
  renderCart();
}

function removeFromCart(index) {
  cart.splice(index, 1);
  renderCart();
}

function renderCart() {
  $("cartCount").textContent = cart.length;

  $("cartItems").innerHTML = cart.length
    ? cart.map((p, i) => `
      <div class="cart-row">
        <span>${p.icon} ${language === "th" ? p.thai : p.name}
        - ฿${p.price}</span>
        <button onclick="removeFromCart(${i})">✕</button>
      </div>
    `).join("")
    : (language === "th" ? "ยังไม่มีสินค้า ♡" : "Your cart is empty ♡");

  const total = cart.reduce((sum, p) => sum + p.price, 0);
  $("cartTotal").textContent =
    (language === "th" ? "รวม " : "Total ") +
    "฿" + total.toLocaleString("th-TH");
}

$("cartBtn").addEventListener("click", () => {
  $("cartModal").classList.remove("hidden");
});

$("closeCart").addEventListener("click", () => {
  $("cartModal").classList.add("hidden");
});

$("languageBtn").addEventListener("click", () => {
  language = language === "th" ? "en" : "th";

  $("languageBtn").textContent = language === "th" ? "EN" : "TH";

  document.documentElement.lang = language;

  document.querySelectorAll("[data-th]").forEach(el => {
    el.textContent =
      el.getAttribute(language === "th" ? "data-th" : "data-en");
  });

  renderProducts();
  renderCart();
});

$("themeBtn").addEventListener("click", () => {
  document.body.classList.toggle("dark");

  $("themeBtn").textContent =
    document.body.classList.contains("dark") ? "☀️" : "🌙";
});

$("musicBtn").addEventListener("click", async () => {
  const music = $("lofiMusic");

  if (music.paused) {
    try {
      await music.play();
      $("musicBtn").textContent = "♫ ON";
    } catch {
      alert("ไม่สามารถเปิดเพลงได้ กรุณาตรวจสอบไฟล์เพลง");
    }
  } else {
    music.pause();
    $("musicBtn").textContent = "♫";
  }
});

$("checkoutBtn").addEventListener("click", () => {
  const email = $("customerEmail").value.trim();

  if (cart.length === 0) {
    alert("กรุณาเลือกสินค้าก่อนนะคะ ♡");
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    alert("กรุณากรอกอีเมลให้ถูกต้องค่ะ");
    return;
  }

  // ขั้นตอนถัดไปจะเชื่อมระบบหลังบ้าน
  // เพื่อสร้างคำสั่งซื้อและ PromptPay QR
  alert("เตรียมเชื่อมต่อระบบชำระเงินในบทถัดไปค่ะ ♡");
});

renderProducts();
renderCart();

});

$("themeBtn").addEventListener("click", () => {
  document.body.classList.toggle("dark");

  $("themeBtn").textContent =
    document.body.classList.contains("dark") ? "☀️" : "🌙";
});

$("musicBtn").addEventListener("click", async () => {
  const music = $("lofiMusic");

  if (music.paused) {
    try {
      await music.play();
      $("musicBtn").textContent = "♫ ON";
    } catch {
      alert("ไม่สามารถเปิดเพลงได้ กรุณาตรวจสอบไฟล์เพลง");
    }
  } else {
    music.pause();
    $("musicBtn").textContent = "♫";
  }
});


$("checkoutBtn").addEventListener("click", () => {
  const email = $("customerEmail").value.trim();

  if (cart.length === 0) {
    alert("กรุณาเลือกสินค้าก่อนนะคะ ♡");
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    alert("กรุณากรอกอีเมลให้ถูกต้องค่ะ");
    return;
  }

  const total = cart.reduce((sum, p) => sum + p.price, 0);

  const items = cart.map(p =>
    language === "th" ? p.thai : p.name
  ).join(", ");

  const params = new URLSearchParams({
    amount: total,
    items: items,
    email: email
  });

  window.location.href =
    "payment.html" + params.toString();
});

