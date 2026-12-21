const CURRENCIES = [["GNF", "Franc guinéen (GNF)"], ["XOF", "Franc CFA (XOF)"], ["EUR", "Euro (€)"], ["USD", "Dollar (US$)"]];
let curCode = "GNF";
let resto = null;
let slugTouched = false;
let loadedFor = null;

function money(n) {
  try {
    return new Intl.NumberFormat("fr-FR", { style: "currency", currency: curCode }).format(Number(n));
  } catch (e) {
    return Number(n) + " " + curCode;
  }
}

function applyCurrency(code) {
  curCode = code || "GNF";
  const dec = curCode === "EUR" || curCode === "USD";
  $("d-price").step = dec ? "0.01" : "1";
  document.querySelector('label[for="d-price"]').textContent = "Prix (" + curCode + ")";
}

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function slugify(s) {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
}

const curLabel = el("label", "", "Monnaie des prix");
curLabel.htmlFor = "r-cur";
const curSel = el("select");
curSel.id = "r-cur";
curSel.style.cssText = "width:100%;padding:12px;border:1px solid #ccc;border-radius:8px;font-size:1rem;margin:4px 0 8px;background:#fff";
CURRENCIES.forEach(([c, l]) => { const o = el("option", "", l); o.value = c; curSel.append(o); });
$("r-msg").before(curLabel, curSel);

async function loadResto(user) {
  const { data, error } = await sb.from("restaurants").select("*").eq("owner_id", user.id).limit(1).maybeSingle();
  if (error) { $("r-msg").textContent = "Lecture impossible : " + error.message; return; }
  resto = data;
  if (resto) {
    $("r-name").value = resto.name;
    $("r-slug").value = resto.slug;
    $("r-tag").value = resto.tagline || "";
    $("r-wa").value = resto.whatsapp || "";
    curSel.value = resto.currency || "GNF";
    slugTouched = true;
  }
  applyCurrency(curSel.value);
  $("dishes-box").classList.toggle("hidden", !resto);
  if (resto) loadDishes();
}

$("r-name").oninput = () => { if (!resto && !slugTouched) $("r-slug").value = slugify($("r-name").value); };
$("r-slug").oninput = () => { slugTouched = true; };

$("resto-form").onsubmit = async (e) => {
  e.preventDefault();
  $("r-msg").className = "msg";
  $("r-msg").textContent = "";
  const row = {
    name: $("r-name").value.trim(),
    slug: $("r-slug").value.trim(),
    tagline: $("r-tag").value.trim() || null,
    whatsapp: $("r-wa").value.replace(/\D/g, ""),
    currency: curSel.value
  };
  const q = resto ? sb.from("restaurants").update(row).eq("id", resto.id) : sb.from("restaurants").insert(row);
  const { data, error } = await q.select().single();
  if (error) {
    $("r-msg").textContent = error.code === "23505" ? "Cette adresse est déjà prise, choisis-en une autre." : "Erreur : " + error.message;
    return;
  }
  resto = data;
  applyCurrency(resto.currency);
  $("r-msg").className = "msg ok";
  $("r-msg").textContent = "Enregistré ✅";
  $("dishes-box").classList.remove("hidden");
  loadDishes();
};

function onSession(session) {
  $("resto").classList.toggle("hidden", !session);
  if (!session) { resto = null; loadedFor = null; return; }
  if (session.user.id === loadedFor) return;
  loadedFor = session.user.id;
  loadResto(session.user);
}

sb.auth.onAuthStateChange((_e, s) => setTimeout(() => onSession(s), 0));
sb.auth.getSession().then(({ data }) => onSession(data.session));
