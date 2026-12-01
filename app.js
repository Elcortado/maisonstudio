const $=s=>document.querySelector(s),p2=n=>String(n).padStart(2,"0");
const key=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`;
const MES=["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const today=new Date();today.setHours(0,0,0,0);
const maxD=new Date(today);maxD.setDate(maxD.getDate()+CONFIG.diasAdelante);
let SERVICIOS=CONFIG.servicios,PROS=CONFIG.profesionales;
const CATEGORIAS_OFICIALES=CONFIG.servicios.map(s=>s.n);
const catalogoDeServiciosValido=servicios=>servicios.length===CATEGORIAS_OFICIALES.length&&CATEGORIAS_OFICIALES.every(nombre=>servicios.some(s=>s.n===nombre));
const proDe=id=>PROS.find(p=>p.id===id)||PROS[0];
let view=new Date(today.getFullYear(),today.getMonth(),1),selD=null,selE=null;
const demo=firebaseConfig.apiKey.startsWith("TU_");
let db,F,fbReady=null;

$("#waFlot").href="https://wa.me/"+CONFIG.whatsapp;
const SERVICE_IMAGES={facial:"assets/limpiezaBasica.jpg",manos:"assets/manicura.jpeg",pies:"assets/pedicuraPie.jpeg",depilacion:"assets/depilacionMenton.jpg"};
const slugServicio=s=>s.slug||String(s.n).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-");
const renderServices=()=>$("#cats").innerHTML=SERVICIOS.map((s,i)=>{const description=(s.items||[]).filter(Boolean).join(" "),slug=slugServicio(s),image=s.imagen||SERVICE_IMAGES[slug]||"assets/logo.png";return`<article class="service"><div class="tile photo"><img src="${image}" alt="${s.n}: servicio de Maison Studio" loading="lazy" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><a hidden href="${slug}.html">Ver fotografía de ${s.n} ↗</a></div><div class="body"><h3>${s.n}</h3><p>${description}</p><a href="${slug}.html">Ver tratamientos y precios ↗</a><a class="btn outline" href="#reservas">Solicitar Cita</a></div></article>`}).join("");
renderServices();

/* Menú responsive */
const navToggle=$("#navToggle"),mainNav=$("#mainNav");
if(navToggle&&mainNav){
 const closeMenu=()=>{navToggle.classList.remove("is-open");mainNav.classList.remove("is-open");navToggle.setAttribute("aria-expanded","false");navToggle.setAttribute("aria-label","Abrir menú")};
 navToggle.onclick=()=>{const open=!mainNav.classList.contains("is-open");navToggle.classList.toggle("is-open",open);mainNav.classList.toggle("is-open",open);navToggle.setAttribute("aria-expanded",String(open));navToggle.setAttribute("aria-label",open?"Cerrar menú":"Abrir menú")};
 mainNav.querySelectorAll("a").forEach(a=>a.addEventListener("click",closeMenu));
 document.addEventListener("keydown",e=>{if(e.key==="Escape")closeMenu()});
}

/* Contadores que comienzan al entrar en pantalla */
const counters=[...document.querySelectorAll(".counter")];
function animateCounter(el){
 const target=Number(el.dataset.target||0),prefix=el.dataset.prefix||"",suffix=el.dataset.suffix||"",duration=1500,start=performance.now();
 const draw=now=>{const progress=Math.min((now-start)/duration,1),ease=1-Math.pow(1-progress,3),value=Math.round(target*ease);el.textContent=prefix+(value>=1000?value.toLocaleString("es-AR"):value)+suffix;if(progress<1)requestAnimationFrame(draw)};
 requestAnimationFrame(draw);
}
if("IntersectionObserver" in window){
 const counterObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){animateCounter(entry.target);counterObserver.unobserve(entry.target)}}),{threshold:.35});
 counters.forEach(el=>counterObserver.observe(el));
}else counters.forEach(animateCounter);

/* Carrusel de trabajos: preparado para imágenes verticales en assets/ */
const BOOKSY_URL="https://booksy.com/es-es/180259_maison-studio-nails_salon-de-unas_37969_fuensalida";
const TRABAJOS=[
 {src:"https://d375139ucebi94.cloudfront.net/region2/es/180259/service_photos/d3cdbf62e2e84cbbbb252d8c3b0b3d4a.jpeg",alt:"Trabajo de Manos publicado en Booksy",category:"Manos"},
 {src:"https://d375139ucebi94.cloudfront.net/region2/es/180259/service_photos/233dc00dc0854addb08b2c56dff48e26.jpeg",alt:"Trabajo de Pies publicado en Booksy",category:"Pies"},
 {src:"https://d375139ucebi94.cloudfront.net/region2/es/180259/service_photos/9ab22ca7023e44c790faca8dffcd4377.jpeg",alt:"Trabajo de Manos publicado en Booksy",category:"Manos"},
 {src:"https://d375139ucebi94.cloudfront.net/region2/es/180259/service_photos/3a75a3431ed344f1ae8c5ba14298c6df.jpeg",alt:"Trabajo de Pies publicado en Booksy",category:"Pies"},
];
const renderWorks=()=>{const gallery=$("#gallery"),track=$("#workTrack");if(gallery){gallery.innerHTML=TRABAJOS.map(work=>`<figure><div class="tile photo"><img src="${work.src}" alt="${work.alt}" loading="lazy" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><a hidden href="${BOOKSY_URL}" target="_blank" rel="noopener">Ver fotografía en Booksy ↗</a></div><figcaption>${work.category} · <a class="gallery-link" href="${BOOKSY_URL}" target="_blank" rel="noopener">Portafolio Booksy ↗</a></figcaption></figure>`).join("");return}if(track)track.innerHTML=TRABAJOS.map(work=>`<figure class="work-card"><div class="work-card__media"><img src="${work.src}" alt="${work.alt}" loading="lazy" onerror="this.remove();this.parentElement.classList.add('is-missing')"><span class="work-card__placeholder">Carga una imagen vertical</span></div></figure>`).join("")};
renderWorks();
const workCarousel=$("#workCarousel"),workTrack=$("#workTrack"),workPrev=$("#workPrev"),workNext=$("#workNext"),workDots=$("#workDots");
if(workCarousel&&workTrack){
 const workCards=[...workTrack.children],reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)");
 let workIndex=0,workTimer=null;
 const visibleWorks=()=>window.innerWidth<=600?1:window.innerWidth<=940?2:4;
 const maxWorkIndex=()=>Math.max(0,workCards.length-visibleWorks());
 const updateDots=()=>{
  const total=maxWorkIndex()+1;
  if(workIndex>=total)workIndex=total-1;
  workDots.innerHTML=Array.from({length:total},(_,i)=>`<button type="button" role="tab" aria-label="Ir al grupo ${i+1}" aria-selected="${i===workIndex}" data-slide="${i}"></button>`).join("");
  workDots.querySelectorAll("button").forEach(dot=>dot.onclick=()=>{workIndex=Number(dot.dataset.slide);updateCarousel();startWorkAuto()});
 };
 const updateCarousel=()=>{
  const cardWidth=workCards[0]?.getBoundingClientRect().width||0,gap=parseFloat(getComputedStyle(workTrack).gap)||20;
  workIndex=Math.min(workIndex,maxWorkIndex());workTrack.style.transform=`translate3d(-${workIndex*(cardWidth+gap)}px,0,0)`;
  workPrev.disabled=workIndex===0;workNext.disabled=workIndex===maxWorkIndex();
  workDots.querySelectorAll("button").forEach((dot,i)=>dot.setAttribute("aria-selected",String(i===workIndex)));
 };
 const goToWork=index=>{const max=maxWorkIndex();workIndex=index>max?0:index<0?max:index;updateCarousel()};
 const startWorkAuto=()=>{clearInterval(workTimer);workTimer=null;if(!reduceMotion.matches&&maxWorkIndex()>0)workTimer=setInterval(()=>goToWork(workIndex+1),5000)};
 workPrev.onclick=()=>{goToWork(workIndex-1);startWorkAuto()};workNext.onclick=()=>{goToWork(workIndex+1);startWorkAuto()};
 workCarousel.addEventListener("mouseenter",()=>clearInterval(workTimer));workCarousel.addEventListener("mouseleave",startWorkAuto);workCarousel.addEventListener("focusin",()=>clearInterval(workTimer));workCarousel.addEventListener("focusout",e=>{if(!workCarousel.contains(e.relatedTarget))startWorkAuto()});
 updateDots();updateCarousel();startWorkAuto();
 window.addEventListener("resize",()=>{updateDots();updateCarousel();startWorkAuto()});
}

/* Consulta personalizada por WhatsApp */
const consultaForm=$("#consultaForm");
if(consultaForm){
 const consultaStatus=$("#consultaStatus");
 consultaForm.onsubmit=e=>{
  e.preventDefault();
  const data=Object.fromEntries(new FormData(e.target));
  const msg=`Hola Maison Studio! Quiero hacer una consulta personalizada:\n\nNombre: ${data.nombre.trim()}\nTeléfono: ${data.telefono.trim()}\nConsulta: ${data.mensaje.trim()}`;
  const url=`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
  consultaStatus.textContent="Abrimos WhatsApp para que puedas enviar tu consulta.";
  consultaStatus.classList.remove("hide");
  e.target.reset();
  window.open(url,"_blank","noopener");
 };
}

const legalDialog=$("#legal");
if(legalDialog){
 const legalTitle=$("#legalTitle"),legalText=$("#legalText"),closeLegal=$("#closeLegal");
 document.querySelectorAll("[data-legal]").forEach(link=>link.onclick=e=>{
  e.preventDefault();
  const privacy=link.dataset.legal==="privacy";
  legalTitle.textContent=privacy?"Privacidad de la demo":"Información legal pendiente";
  legalText.textContent=privacy?"Este prototipo no envía ni almacena los datos del formulario en un servidor y no incorpora analítica ni cookies propias. Los enlaces externos tienen sus propias políticas.":"Antes de publicar la web comercial deben añadirse los datos del titular, aviso legal, política de privacidad y condiciones de contratación aplicables, revisados por el negocio.";
  legalDialog.showModal();
 });
 if(closeLegal)closeLegal.onclick=()=>legalDialog.close();
}

const toM=t=>{const[a,b]=t.split(":");return a*60+ +b};
function slotsDe(d,p){const h=(p.horarios||CONFIG.horarios)[d.getDay()];if(!h)return[];const o=[];for(let m=toM(h[0]);m+CONFIG.duracion<=toM(h[1]);m+=CONFIG.duracion)o.push(p2(m/60|0)+":"+p2(m%60));return o}
const fmtF=f=>f.split("-").reverse().join("/");
const prosDe=(e,dt)=>PROS.filter(p=>(!p.esp||p.esp.includes(e))&&slotsDe(dt,p).length);
const espsDe=dt=>SERVICIOS.map(s=>s.n).filter(e=>prosDe(e,dt).length);

function cal(){
 const y=view.getFullYear(),m=view.getMonth();
 $("#mes").textContent=MES[m]+" "+y;
 let h=["L","M","M","J","V","S","D"].map(x=>`<b>${x}</b>`).join("");
 h+="<i></i>".repeat((new Date(y,m,1).getDay()+6)%7);
 for(let d=1,n=new Date(y,m+1,0).getDate();d<=n;d++){
  const dt=new Date(y,m,d),k=key(dt),ok=dt>=today&&dt<=maxD&&PROS.some(p=>slotsDe(dt,p).length);
  h+=`<button class="day${k===selD?" sel":""}${+dt===+today?" hoy":""}" data-d="${k}" ${ok?"":"disabled"}>${d}</button>`;
 }
 $("#grid").innerHTML=h;
 $("#prev").disabled=view<=new Date(today.getFullYear(),today.getMonth(),1);
 $("#next").disabled=new Date(y,m+1,1)>maxD;
}
function slots(){
 if(!selD)return;
 const[y,m,d]=selD.split("-").map(Number),dt=new Date(y,m-1,d),es=espsDe(dt);
 if(selE&&!es.includes(selE)){selE=null;$("#formBox").classList.add("hide")}
 const chips=(a,k,sel)=>a.map(x=>`<button type="button" class="${x.id===sel?"on":""}" data-${k}="${x.id}">${x.n}</button>`).join("");
 $("#slotHint").classList.add("hide");$("#fechaTxt").classList.remove("hide");
 $("#fechaTxt").textContent=dt.toLocaleDateString("es-AR",{weekday:"long",day:"numeric",month:"long"});
 $("#espBox").classList.remove("hide");
 $("#esps").innerHTML=es.length?chips(es.map(n=>({id:n,n})),"e",selE):'<p class="hint" style="margin:0">No hay atención ese día.</p>';
}
function refresh(){
 cal();slots();
}
function limpiarSel(){
 selD=selE=null;$("#formBox").classList.add("hide");$("#slotHint").classList.remove("hide");
 ["#fechaTxt","#espBox"].forEach(s=>$(s).classList.add("hide"));
}

/* El calendario solo permite elegir días de atención; el horario se coordina después por WhatsApp. */
function escuchar(){
 refresh();
}
async function guardar(id,rec){
 if(demo)return;
 await fbReady;
 const b=F.writeBatch(db);
 b.set(F.doc(db,"turnos",id),{...rec,creado:F.serverTimestamp()});
 await b.commit();
}
if(!demo){
 const FB="https://www.gstatic.com/firebasejs/10.12.2/";
 fbReady=Promise.all([import(FB+"firebase-app.js"),import(FB+"firebase-firestore.js")]).then(([a,f])=>{F=f;db=f.getFirestore(a.initializeApp(firebaseConfig))});
}

$("#grid").onclick=e=>{const b=e.target.closest(".day");if(!b)return;selD=b.dataset.d;selE=null;$("#formBox").classList.add("hide");$("#okBox").classList.add("hide");refresh()};
$("#esps").onclick=e=>{const b=e.target.closest("[data-e]");if(!b)return;selE=b.dataset.e;$("#okBox").classList.add("hide");$("#formBox").classList.remove("hide");$("#err").classList.add("hide");$("#resumen").textContent="Solicitud de cita para "+selE+": "+fmtF(selD)+". El horario se coordinará por WhatsApp.";slots();$("#formBox").scrollIntoView({behavior:"smooth",block:"nearest"})};
const mover=n=>{view=new Date(view.getFullYear(),view.getMonth()+n,1);limpiarSel();$("#okBox").classList.add("hide");cal();escuchar()};
$("#prev").onclick=()=>mover(-1);$("#next").onclick=()=>mover(1);

$("#form").onsubmit=async e=>{
 e.preventDefault();
 const f=Object.fromEntries(new FormData(e.target)),btn=$("#enviar"),err=$("#err"),id=`solicitud_${Date.now()}_${Math.random().toString(36).slice(2,8)}`;
 const rec={nombre:f.nombre.trim(),telefono:f.telefono.trim(),servicio:selE,comentario:(f.comentario||"").trim(),fecha:selD,hora:"A confirmar",pro:"Sin asignar",estado:"pendiente"};
 btn.disabled=true;btn.textContent="Enviando…";err.classList.add("hide");
 try{await guardar(id,rec)}
 catch(x){
  err.textContent="No pudimos guardar la solicitud. Revisa tu conexión e inténtalo de nuevo.";
  err.classList.remove("hide");btn.disabled=false;btn.textContent="Solicitar cita";
  return;
 }
 const msg=`Hola Maison Studio! Quiero solicitar una cita:\n\nNombre: ${rec.nombre}\nTeléfono: ${rec.telefono}\nServicio: ${rec.servicio}\nDía solicitado: ${fmtF(rec.fecha)}\nHorario: a coordinar\n`+(rec.comentario?`Comentarios: ${rec.comentario}\n`:"")+`\nQuedo pendiente de confirmación.`;
 const url=`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
 $("#waLink").href=url;
 $("#formBox").classList.add("hide");$("#okBox").classList.remove("hide");
 e.target.reset();btn.disabled=false;btn.textContent="Solicitar cita";
 selE=null;refresh();
 window.open(url,"_blank");
};
const bookingForm=$("#booking"),bookingService=$("#service"),bookingResult=$("#result");
const renderBookingOptions=()=>{
 if(!bookingService)return;
 const current=bookingService.value;
 bookingService.innerHTML='<option value="">Selecciona un tratamiento</option>'+SERVICIOS.map(s=>`<option value="${s.n}">${s.n}</option>`).join("");
 if([...bookingService.options].some(option=>option.value===current))bookingService.value=current;
};
renderBookingOptions();
if(bookingForm){
 const dateInput=$("#date");
 if(dateInput)dateInput.min=key(today);
 bookingForm.onsubmit=async e=>{
  e.preventDefault();
  const f=Object.fromEntries(new FormData(e.target)),id=`solicitud_${Date.now()}_${Math.random().toString(36).slice(2,8)}`;
  const rec={nombre:String(f.name||"").trim(),telefono:String(f.phone||"").trim(),servicio:String(f.service||"").trim(),comentario:String(f.notes||"").trim(),fecha:String(f.date||""),hora:String(f.time||""),pro:"Sin asignar",estado:"pendiente"};
  bookingResult.hidden=false;bookingResult.textContent="Preparando tu solicitud…";
  try{await guardar(id,rec)}catch(x){bookingResult.textContent="No pudimos guardar la solicitud. Revisa tu conexión e inténtalo de nuevo.";return}
  const msg=`Solicitud de cita Maison Studio\nTratamiento: ${rec.servicio}\nFecha: ${fmtF(rec.fecha)}\nHora preferida: ${rec.hora}\nNombre: ${rec.nombre}\nTeléfono: ${rec.telefono}\nComentarios: ${rec.comentario||"—"}`;
  const url=`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
  bookingResult.replaceChildren();
  const heading=document.createElement("strong"),copy=document.createElement("p"),link=document.createElement("a");
  heading.textContent="Solicitud de cita pendiente de confirmación";
  copy.textContent="Envía tu solicitud por WhatsApp. Te confirmaremos la disponibilidad por ese medio.";
  link.className="btn";link.href=url;link.target="_blank";link.rel="noopener";link.textContent="Enviar por WhatsApp ↗";
  bookingResult.append(heading,copy,link);
 };
}
$("#otro").onclick=()=>$("#okBox").classList.add("hide");

async function cargarCatalogoPublico(){
 if(demo)return;
 try{
  await fbReady;
  const snap=await F.getDoc(F.doc(db,"config","catalogo"));
  if(!snap.exists())return;
  const data=snap.data();
  if(Array.isArray(data.servicios)){
   const serviciosRemotos=data.servicios.filter(s=>s&&s.n).map(s=>({n:String(s.n),p:String(s.p||""),items:Array.isArray(s.items)?s.items.filter(Boolean).map(String):[]}));
   SERVICIOS=catalogoDeServiciosValido(serviciosRemotos)?serviciosRemotos:CONFIG.servicios;
  }
  if(Array.isArray(data.profesionales))PROS=data.profesionales.filter(p=>p&&p.id&&p.n).map(p=>{const clean={id:String(p.id),n:String(p.n)};if(Array.isArray(p.esp)&&p.esp.length)clean.esp=p.esp.filter(Boolean).map(String);return clean});
  renderServices();renderBookingOptions();refresh();
 }catch(e){/* Se mantiene el catálogo local si Firebase no permite lectura pública. */}
}

cal();escuchar();cargarCatalogoPublico();
