const $=selector=>document.querySelector(selector);
const pad2=value=>String(value).padStart(2,"0");
const key=date=>`${date.getFullYear()}-${pad2(date.getMonth()+1)}-${pad2(date.getDate())}`;
const today=new Date();
today.setHours(0,0,0,0);
const maxDate=new Date(today);
maxDate.setDate(maxDate.getDate()+Number(CONFIG.diasAdelante||60));
let SERVICIOS=CONFIG.servicios;

const WHATSAPP_URL=`https://wa.me/${CONFIG.whatsapp}`;
$("#waFlot").href=WHATSAPP_URL;

const SERVICE_IMAGES={facial:"assets/limpiezaBasica.jpg",manos:"assets/manicura.jpeg",pies:"assets/pedicuraPie.jpeg",depilacion:"assets/depilacionMenton.jpg"};
const slugServicio=service=>service.slug||String(service.n).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-");
const renderServices=()=>{
 const root=$("#cats");
 if(!root)return;
 root.innerHTML=SERVICIOS.map(service=>{
  const description=(service.items||[]).filter(Boolean).join(" ");
  const slug=slugServicio(service),image=service.imagen||SERVICE_IMAGES[slug]||"assets/logo.png";
  return `<article class="service"><div class="tile photo"><img src="${image}" alt="${service.n}: servicio de Maison Studio" loading="lazy" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><a hidden href="${slug}.html">Ver fotografía de ${service.n} ↗</a></div><div class="body"><h3>${service.n}</h3><p>${description}</p><a href="${slug}.html">Ver tratamientos y precios ↗</a><a class="btn outline" href="#reservas">Solicitar Cita</a></div></article>`;
 }).join("");
};
renderServices();

/* Menú responsive */
const navToggle=$("#navToggle"),mainNav=$("#mainNav");
if(navToggle&&mainNav){
 const closeMenu=()=>{navToggle.classList.remove("is-open");mainNav.classList.remove("is-open");navToggle.setAttribute("aria-expanded","false");navToggle.setAttribute("aria-label","Abrir menú")};
 navToggle.onclick=()=>{const open=!mainNav.classList.contains("is-open");navToggle.classList.toggle("is-open",open);mainNav.classList.toggle("is-open",open);navToggle.setAttribute("aria-expanded",String(open));navToggle.setAttribute("aria-label",open?"Cerrar menú":"Abrir menú")};
 mainNav.querySelectorAll("a").forEach(link=>link.addEventListener("click",closeMenu));
 document.addEventListener("keydown",event=>{if(event.key==="Escape")closeMenu()});
}

/* Contadores de la portada */
const counters=[...document.querySelectorAll(".counter")];
function animateCounter(element){
 const target=Number(element.dataset.target||0),prefix=element.dataset.prefix||"",suffix=element.dataset.suffix||"",duration=1500,start=performance.now();
 const draw=now=>{const progress=Math.min((now-start)/duration,1),ease=1-Math.pow(1-progress,3),value=Math.round(target*ease);element.textContent=prefix+(value>=1000?value.toLocaleString("es-AR"):value)+suffix;if(progress<1)requestAnimationFrame(draw)};
 requestAnimationFrame(draw);
}
if("IntersectionObserver" in window){
 const counterObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){animateCounter(entry.target);counterObserver.unobserve(entry.target)}}),{threshold:.35});
 counters.forEach(counter=>counterObserver.observe(counter));
}else counters.forEach(animateCounter);

/* Galería 02 / Inspiración Maison */
const BOOKSY_URL="https://booksy.com/es-es/180259_maison-studio-nails_salon-de-unas_37969_fuensalida";
const TRABAJOS=[
 {src:"https://d375139ucebi94.cloudfront.net/region2/es/180259/service_photos/d3cdbf62e2e84cbbbb252d8c3b0b3d4a.jpeg",alt:"Trabajo de Manos publicado en Booksy",category:"Manos"},
 {src:"https://d375139ucebi94.cloudfront.net/region2/es/180259/service_photos/233dc00dc0854addb08b2c56dff48e26.jpeg",alt:"Trabajo de Pies publicado en Booksy",category:"Pies"},
 {src:"https://d375139ucebi94.cloudfront.net/region2/es/180259/service_photos/9ab22ca7023e44c790faca8dffcd4377.jpeg",alt:"Trabajo de Manos publicado en Booksy",category:"Manos"},
 {src:"https://d375139ucebi94.cloudfront.net/region2/es/180259/service_photos/3a75a3431ed344f1ae8c5ba14298c6df.jpeg",alt:"Trabajo de Pies publicado en Booksy",category:"Pies"},
];
const renderWorks=()=>{
 const gallery=$("#gallery");
 if(!gallery)return;
 gallery.innerHTML=TRABAJOS.map(work=>`<figure><div class="tile photo"><img src="${work.src}" alt="${work.alt}" loading="lazy" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><a hidden href="${BOOKSY_URL}" target="_blank" rel="noopener">Ver fotografía en Booksy ↗</a></div><figcaption>${work.category} · <a class="gallery-link" href="${BOOKSY_URL}" target="_blank" rel="noopener">Portafolio Booksy ↗</a></figcaption></figure>`).join("");
};
renderWorks();

/* Reserva: todos los datos se envían directamente a WhatsApp */
const bookingForm=$("#booking"),bookingService=$("#service"),bookingResult=$("#result");
const renderBookingOptions=()=>{
 if(!bookingService)return;
 bookingService.innerHTML='<option value="">Selecciona un tratamiento</option>'+SERVICIOS.map(service=>`<option value="${service.n}">${service.n}</option>`).join("");
};
renderBookingOptions();
if(bookingForm){
 const dateInput=$("#date");
 if(dateInput){dateInput.min=key(today);dateInput.max=key(maxDate)}
 bookingForm.onsubmit=event=>{
  event.preventDefault();
  const form=Object.fromEntries(new FormData(event.target));
  const record={
   tratamiento:String(form.service||"").trim(),
   fecha:String(form.date||"").trim(),
   hora:String(form.time||"").trim(),
   nombre:String(form.name||"").trim(),
   telefono:String(form.phone||"").trim(),
   comentarios:String(form.notes||"").trim()||"—"
  };
  const message=`Solicitud de cita Maison Studio\nTratamiento: ${record.tratamiento}\nFecha: ${record.fecha}\nHora preferida: ${record.hora}\nNombre: ${record.nombre}\nTeléfono: ${record.telefono}\nComentarios: ${record.comentarios}`;
  const url=`${WHATSAPP_URL}?text=${encodeURIComponent(message)}`;
  bookingResult.hidden=false;
  bookingResult.replaceChildren();
  const heading=document.createElement("strong"),copy=document.createElement("p"),messageBox=document.createElement("div"),link=document.createElement("a"),copyButton=document.createElement("button");
  heading.textContent="Solicitud de cita pendiente de confirmación";
  copy.textContent="Envía tu solicitud por WhatsApp. Te confirmaremos la disponibilidad por ese medio.";
  messageBox.textContent=message;messageBox.style.whiteSpace="pre-wrap";messageBox.style.marginBottom="15px";
  link.className="btn";link.href=url;link.target="_blank";link.rel="noopener";link.textContent="Enviar por WhatsApp ↗";
  copyButton.type="button";copyButton.className="copy-request";copyButton.textContent="Copiar solicitud";
  copyButton.onclick=async()=>{try{await navigator.clipboard.writeText(message)}catch{const helper=document.createElement("textarea");helper.value=message;document.body.append(helper);helper.select();document.execCommand("copy");helper.remove()}copyButton.textContent="Copiado"};
  bookingResult.append(heading,copy,messageBox,link,copyButton);
 };
}
