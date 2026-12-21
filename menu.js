const $ = (id) => document.getElementById(id);
const sb = supabase.createClient(MF_CONFIG.SUPABASE_URL, MF_CONFIG.SUPABASE_KEY);
const slug = decodeURIComponent(location.pathname.replace(/^\/+|\/+$/g, ""));
const cart = {};
let R = null, cats = [], dishes = [], filter = "all";

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function money(n) {
  try {
    return new Intl.NumberFormat("fr-FR", { style: "currency", currency: R.currency || "GNF" }).format(Number(n));
  } catch (e) {
    return Number(n) + " " + R.currency;
  }
}

async function init() {
  const r = await sb.from("restaurants").select("*").eq("slug", slug).maybeSingle();
  if (r.error || !r.data) { $("menu").replaceChildren(el("p", "info", "Menu introuvable.")); return; }
  R = r.data;
  document.title = R.name;
  $("h-name").textContent = R.name;
  $("h-tag").textContent = R.tagline || "";
  const c = await sb.from("categories").select("id,name").eq("restaurant_id", R.id).order("position");
  const d = await sb.from("dishes").select("id,name,description,price,category_id").eq("restaurant_id", R.id).eq("available", true).order("position");
  cats = c.data || [];
  dishes = d.data || [];
  renderTabs();
  renderMenu();
  update();
}

function renderTabs() {
  const nav = $("cats");
  nav.replaceChildren();
  const used = cats.filter((c) => dishes.some((d) => d.category_id === c.id));
  [{ id: "all", name: "Tout" }, ...used].forEach((c) => {
    const b = el("button", "cat-btn" + (filter === c.id ? " active" : ""), c.name);
    b.onclick = () => { filter = c.id; renderTabs(); renderMenu(); };
    nav.append(b);
  });
}

function renderMenu() {
  const box = $("menu");
  box.replaceChildren();
  if (!dishes.length) { box.append(el("p", "info", "Le menu est en préparation.")); return; }
  cats.forEach((c) => {
    if (filter !== "all" && filter !== c.id) return;
    const list = dishes.filter((d) => d.category_id === c.id);
    if (!list.length) return;
    box.append(el("h2", "cat", c.name));
    list.forEach((d) => {
      const row = el("div", "item");
      const info = el("div");
      info.append(el("h3", "", d.name));
      if (d.description) info.append(el("p", "", d.description));
      info.append(el("span", "price", money(d.price)));
      const b = el("button", "btn-add", "Ajouter");
      b.onclick = () => { cart[d.id] = (cart[d.id] || 0) + 1; update(); };
      row.append(info, b);
      box.append(row);
    });
  });
}

function find(id) { return dishes.find((d) => d.id === id); }

function totals() {
  let n = 0, t = 0;
  for (const id in cart) { n += cart[id]; t += cart[id] * Number(find(id).price); }
  return { n, t };
}

function renderCart() {
  const box = $("lines");
  box.replaceChildren();
  for (const id in cart) {
    const d = find(id);
    const row = el("div", "line");
    row.append(el("span", "", cart[id] + " × " + d.name), el("span", "", money(cart[id] * Number(d.price))));
    const b = el("button", "btn-minus", "−");
    b.onclick = () => { if (cart[id] > 1) cart[id]--; else delete cart[id]; update(); };
    row.append(b);
    box.append(row);
  }
  $("mtotal").textContent = money(totals().t);
}

function update() {
  const { n, t } = totals();
  $("count").textContent = n + (n > 1 ? " articles" : " article");
  $("total").textContent = money(t);
  $("bar").classList.toggle("hidden", n === 0);
  if (n === 0) $("modal").classList.add("hidden");
  renderCart();
}

$("open").onclick = () => $("modal").classList.remove("hidden");
$("close").onclick = () => $("modal").classList.add("hidden");
$("modal").onclick = (e) => { if (e.target === $("modal")) $("modal").classList.add("hidden"); };

$("send").onclick = () => {
  const num = (R.whatsapp || "").replace(/\D/g, "");
  if (num.length < 8) { alert("Ce restaurant n'a pas encore de numéro WhatsApp."); return; }
  let msg = "Bonjour, je souhaite commander chez " + R.name + " :\n";
  for (const id in cart) {
    const d = find(id);
    msg += "- " + cart[id] + " × " + d.name + " (" + money(cart[id] * Number(d.price)) + ")\n";
  }
  msg += "Total : " + money(totals().t);
  const who = $("who").value.trim();
  if (who) msg += "\nNom / table : " + who;
  window.open("https://wa.me/" + num + "?text=" + encodeURIComponent(msg), "_blank");
};

init();
