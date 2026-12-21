const money = (n) => Number(n).toFixed(2).replace(".", ",") + " €";
let cats = [];
let dishCount = 0;

function dishRow(x) {
  const row = el("div", "dish");
  const info = el("div");
  info.append(el("strong", "", x.name), el("span", "price", " " + money(x.price)));
  if (x.description) info.append(el("p", "small", x.description));
  const del = el("button", "btn-del", "Supprimer");
  del.type = "button";
  del.onclick = async () => {
    if (!confirm("Supprimer ce plat ?")) return;
    await sb.from("dishes").delete().eq("id", x.id);
    loadDishes();
  };
  row.append(info, del);
  return row;
}

async function loadDishes() {
  if (!resto) return;
  const c = await sb.from("categories").select("id,name").eq("restaurant_id", resto.id).order("position");
  const d = await sb.from("dishes").select("id,name,description,price,category_id").eq("restaurant_id", resto.id).order("position");
  cats = c.data || [];
  const dishes = d.data || [];
  dishCount = dishes.length;
  $("cats").replaceChildren(...cats.map((x) => { const o = document.createElement("option"); o.value = x.name; return o; }));
  const box = $("dish-list");
  box.replaceChildren();
  if (!dishes.length) { box.append(el("p", "small", "Aucun plat pour le moment.")); return; }
  cats.forEach((cat) => {
    const list = dishes.filter((x) => x.category_id === cat.id);
    if (!list.length) return;
    box.append(el("h3", "cat", cat.name));
    list.forEach((x) => box.append(dishRow(x)));
  });
}

$("dish-form").onsubmit = async (e) => {
  e.preventDefault();
  $("d-msg").textContent = "";
  const catName = $("d-cat").value.trim();
  let cat = cats.find((c) => c.name.toLowerCase() === catName.toLowerCase());
  if (!cat) {
    const r = await sb.from("categories").insert({ restaurant_id: resto.id, name: catName, position: cats.length }).select().single();
    if (r.error) { $("d-msg").textContent = "Erreur : " + r.error.message; return; }
    cat = r.data;
  }
  const r2 = await sb.from("dishes").insert({
    restaurant_id: resto.id,
    category_id: cat.id,
    name: $("d-name").value.trim(),
    description: $("d-desc").value.trim() || null,
    price: parseFloat($("d-price").value),
    position: dishCount
  });
  if (r2.error) { $("d-msg").textContent = "Erreur : " + r2.error.message; return; }
  $("d-name").value = "";
  $("d-desc").value = "";
  $("d-price").value = "";
  loadDishes();
};
