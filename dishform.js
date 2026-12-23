$("dish-form").onsubmit = async (e) => {
  e.preventDefault();
  const btn = e.target.querySelector("button[type=submit]");
  btn.disabled = true;
  $("d-msg").textContent = "";
  try {
    const catName = $("d-cat").value.trim();
    let cat = cats.find((c) => c.name.toLowerCase() === catName.toLowerCase());
    if (!cat) {
      const r = await sb.from("categories").insert({ restaurant_id: resto.id, name: catName, position: cats.length }).select().single();
      if (r.error) throw r.error;
      cat = r.data;
    }
    let image_url = null;
    const f = photoInput.files[0];
    if (f) { $("d-msg").textContent = "Envoi de la photo…"; image_url = await uploadPhoto(f); }
    const r2 = await sb.from("dishes").insert({
      restaurant_id: resto.id,
      category_id: cat.id,
      name: $("d-name").value.trim(),
      description: $("d-desc").value.trim() || null,
      price: parseFloat($("d-price").value),
      position: dishCount,
      image_url: image_url
    });
    if (r2.error) throw r2.error;
    $("d-name").value = "";
    $("d-desc").value = "";
    $("d-price").value = "";
    photoInput.value = "";
    $("d-msg").textContent = "";
    loadDishes();
  } catch (err) {
    $("d-msg").textContent = "Erreur : " + (err.message || "inconnue");
  }
  btn.disabled = false;
};
