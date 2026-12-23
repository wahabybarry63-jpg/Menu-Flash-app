let cats = [];
let dishCount = 0;

function dishRow(x) {
  const row = el("div", "dish");
  const left = el("div");
  left.style.cssText = "display:flex;gap:10px;align-items:flex-start;flex:1";
  if (x.image_url) {
    const img = el("img");
    img.src = x.image_url;
    img.alt = x.name;
    img.loading = "lazy";
    img.style.cssText = "width:64px;height:64px;object-fit:cover;border-radius:8px;flex:none";
    left.append(img);
  }
  const info = el("div");
  info.append(el("strong", "", x.name), el("span", "price", " " + money(x.price)));
  if (x.description) info.append(el("p", "small", x.description));
  left.append(info);
  const del = el("button", "btn-del", "Supprimer");
  del.type = "button";
  del.onclick = async () => {
    if (!confirm("Supprimer ce plat ?")) return;
    await sb.from("dishes").delete().eq("id", x.id);
    if (x.image_url) {
      const p = x.image_url.split("/dish-photos/")[1];
      if (p) await sb.storage.from("dish-photos").remove([p]);
    }
    loadDishes();
  };
  row.append(left, del);
  return row;
}

async function loadDishes() {
  if (!resto) return;
  const c = await sb.from("categories").select("id,name").eq("restaurant_id", resto.id).order("position");
  const d = await sb.from("dishes").select("id,name,description,price,category_id,image_url").eq("restaurant_id", resto.id).order("position");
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

["/photo.js", "/dishform.js", "/share.js"].forEach((src) => {
  const s = document.createElement("script");
  s.src = src;
  s.async = false;
  document.body.append(s);
});
