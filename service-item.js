const SERVICE_LABELS = {
  facial: "Facial",
  manos: "Manos",
  pies: "Pies",
  depilacion: "Depilación",
};
const SERVICE_PAGES = {
  facial: "facial.html",
  manos: "manos.html",
  pies: "pies.html",
  depilacion: "depilacion.html",
};
const slugItem = (value) =>
  String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      })[char],
  );
const service = document.body.dataset.service;
const itemSlug = document.body.dataset.item;
const item = (SERVICE_WORKS[service] || []).find(
  (entry) => slugItem(entry.name) === itemSlug,
);
const label = SERVICE_LABELS[service] || "Servicio";
const categoryPage = SERVICE_PAGES[service] || "index.html#servicios";
const whatsapp =
  (typeof CONFIG !== "undefined" && CONFIG.whatsapp) || "34645973258";
if (item) {
  const message = encodeURIComponent(
    "Hola Maison Studio! Quiero reservar el servicio: " +
      item.name +
      ". ¿Qué disponibilidad tienen?",
  );
  document.title = item.name + " | Maison Studio";
  document.querySelector("#serviceItem").innerHTML =
    '<header class="service-detail__hero service-item__hero"><div class="wrap"><a class="back-link" href="' +
    categoryPage +
    '">← Volver a ' +
    label.toLowerCase() +
    '</a><p class="eyebrow">Maison Studio · ' +
    label +
    " en Fuensalida, Toledo</p><h1>" +
    escapeHtml(item.name) +
    "</h1><p>" +
    escapeHtml(item.description) +
    '</p><a class="btn w" href="https://wa.me/' +
    whatsapp +
    "?text=" +
    message +
    '" target="_blank" rel="noopener">Reservar este servicio</a></div><div class="service-detail__hero-media" aria-hidden="true"><img src="' +
    item.image +
    '" alt=""></div></header><section class="service-detail__section service-item__section"><div class="wrap service-item__layout"><div class="service-detail__content"><p class="eyebrow">Tu experiencia Maison Studio</p><h2>' +
    escapeHtml(item.name) +
    "</h2><p>" +
    escapeHtml(item.description) +
    '</p><h3>Información del servicio</h3><ul class="service-detail__list"><li>Atención personalizada y asesoramiento antes de comenzar.</li><li>Imagen y acabado elegidos según tu estilo y necesidades.</li><li>Un espacio cuidado para que disfrutes el proceso.</li></ul></div><aside class="service-detail__card"><p class="eyebrow">Precio y duración</p><h2>' +
    escapeHtml(item.meta) +
    '</h2><p>La duración y el precio son orientativos según la información publicada para este servicio.</p><a class="btn" href="https://wa.me/' +
    whatsapp +
    "?text=" +
    message +
    '" target="_blank" rel="noopener">Reservar por WhatsApp</a></aside></div></section><section class="service-item__visual"><div class="wrap"><img src="' +
    item.image +
    '" alt="' +
    escapeHtml(item.name) +
    ' en Maison Studio" loading="lazy"><div><p class="eyebrow">Maison Studio · Fuensalida</p><h2>Un resultado pensado para ti</h2><p>Trabajamos cada detalle con dedicación para que salgas del estudio sintiéndote cómoda, cuidada y feliz con el resultado.</p></div></div></section>';
} else {
  document.querySelector("#serviceItem").innerHTML =
    '<section class="service-detail__section"><div class="wrap"><h1>Servicio no disponible</h1><p>Vuelve a la categoría para consultar los servicios publicados.</p><a class="btn" href="' +
    categoryPage +
    '">Volver</a></div></section>';
}
document.body.insertAdjacentHTML(
  "afterbegin",
  '<nav><div class="wrap nav__wrap"><a class="logo" href="index.html#inicio" aria-label="Maison Studio, volver al inicio">maison.<small>BEAUTY STUDIO</small></a><button class="nav-toggle" id="navToggle" type="button" aria-expanded="false" aria-controls="mainNav" aria-label="Abrir menú"><span></span><span></span><span></span></button><div class="nav__links" id="mainNav"><a href="index.html#servicios">Tratamientos</a><a href="index.html#galeria">Galería</a><a href="index.html#resenas">Reseñas</a><a href="index.html#contacto">Contacto</a><a class="btn w" href="' +
    categoryPage +
    '">Volver al servicio</a></div></div></nav>',
);
document.body.insertAdjacentHTML(
  "beforeend",
  '<footer id="contacto"><div class="foot"><div><a class="logo" href="index.html#inicio">maison.<small>BEAUTY STUDIO</small></a><p>Tu momento. Tu belleza. Tu espacio.</p></div><div><strong>Explora</strong><a href="index.html#servicios">Tratamientos</a><a href="index.html#galeria">Galería</a><a href="index.html#resenas">Reseñas</a><a href="index.html#reservas">Solicitar cita</a></div><div><strong>Información</strong><a href="index.html#contacto">Contacto</a></div></div><hr style="border:0;border-top:1px solid #79695e;margin:30px 0 15px"><small>© 2026 Maison Studio · Desarrollado por <a class="footer-credit-link" href="https://tecnovachaco.vercel.app/tecnova-web.html" target="_blank" rel="noopener">Tecnova Web</a></small></footer><a class="wa" id="waFlot" href="https://wa.me/' +
    whatsapp +
    '" target="_blank" rel="noopener" aria-label="Contactar por WhatsApp"><span>WhatsApp</span></a>',
);
const navToggle = document.querySelector("#navToggle"),
  mainNav = document.querySelector("#mainNav");
if (navToggle && mainNav) {
  navToggle.addEventListener("click", () => {
    const open = !mainNav.classList.contains("is-open");
    mainNav.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  });
  mainNav.querySelectorAll("a").forEach((link) =>
    link.addEventListener("click", () => {
      mainNav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    }),
  );
}
