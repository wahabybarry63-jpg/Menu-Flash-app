const photoLabel = el("label", "", "Photo du plat (facultatif)");
photoLabel.htmlFor = "d-photo";
const photoInput = el("input");
photoInput.id = "d-photo";
photoInput.type = "file";
photoInput.accept = "image/*";
$("d-msg").before(photoLabel, photoInput);

function shrink(file, max) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob((b) => (b ? resolve(b) : reject(new Error("Photo illisible"))), "image/jpeg", 0.8);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Photo illisible")); };
    img.src = url;
  });
}

async function uploadPhoto(file) {
  const blob = await shrink(file, 900);
  const { data } = await sb.auth.getUser();
  const path = data.user.id + "/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + ".jpg";
  const up = await sb.storage.from("dish-photos").upload(path, blob, { contentType: "image/jpeg" });
  if (up.error) throw up.error;
  return sb.storage.from("dish-photos").getPublicUrl(path).data.publicUrl;
}
