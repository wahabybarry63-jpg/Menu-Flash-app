let resto = null;
let slugTouched = false;
let loadedFor = null;

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function slugify(s) {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
}

async function loadResto(user) {
  const { data, error } = await sb.from("restaurants").select("*").eq("owner_id", user.id).limit(1).maybeSingle();
  if (error) { $("r-msg").textContent = "Lecture impossible : " + error.message; return; }
  resto = data;
  if (resto) {
    $("r-name").value = resto.name;
    $("r-slug").value = resto.slug;
    $("r-tag").value = resto.tagline || "";
    $("r-wa").value = resto.whatsapp || "";
    slugTouched = true;
  }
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
    whatsapp: $("r-wa").value.replace(/\D/g, "")
  };
  const q = resto ? sb.from("restaurants").update(row).eq("id", resto.id) : sb.from("restaurants").insert(row);
  const { data, error } = await q.select().single();
  if (error) {
    $("r-msg").textContent = error.code === "23505" ? "Cette adresse est déjà prise, choisis-en une autre." : "Erreur : " + error.message;
    return;
  }
  resto = data;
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
