const shareCard = el("div", "card hidden");
shareCard.id = "share-box";
$("dishes-box").before(shareCard);

function loadQR() {
  return new Promise((resolve, reject) => {
    if (window.QRCode) return resolve();
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/qrcode@1.5.3/build/qrcode.min.js";
    s.onload = resolve;
    s.onerror = reject;
    document.head.append(s);
  });
}

function renderShare(slug) {
  const url = location.origin + "/" + slug;
  shareCard.replaceChildren();
  shareCard.append(el("h2", "", "Mon menu public"));
  const link = el("a", "", url);
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener";
  link.style.cssText = "word-break:break-all;color:var(--primary)";
  shareCard.append(link);
  const open = el("button", "btn", "Voir mon menu");
  open.type = "button";
  open.onclick = () => window.open(url, "_blank");
  const copy = el("button", "btn btn-light", "Copier le lien");
  copy.type = "button";
  copy.onclick = async () => {
    try { await navigator.clipboard.writeText(url); copy.textContent = "Lien copié ✅"; }
    catch (e) { copy.textContent = "Copie impossible"; }
  };
  const box = el("div");
  box.style.cssText = "text-align:center;margin-top:14px";
  shareCard.append(open, copy, box);
  loadQR()
    .then(() => QRCode.toDataURL(url, { width: 600, margin: 2 }))
    .then((dataUrl) => {
      const img = el("img");
      img.src = dataUrl;
      img.alt = "QR code du menu";
      img.style.cssText = "width:220px;height:220px";
      const dl = el("a", "btn", "Télécharger le QR code");
      dl.href = dataUrl;
      dl.download = "qr-" + slug + ".png";
      dl.style.cssText = "display:block;text-align:center;text-decoration:none";
      box.append(img, dl);
    })
    .catch(() => box.append(el("p", "msg", "QR code indisponible pour le moment.")));
}

let lastSlug = null;
setInterval(() => {
  const slug = resto ? resto.slug : null;
  if (slug === lastSlug) return;
  lastSlug = slug;
  shareCard.classList.toggle("hidden", !slug);
  if (slug) renderShare(slug);
}, 700);
