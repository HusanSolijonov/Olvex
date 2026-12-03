"use strict";
/* OLVEX storefront — vanilla JS. State is kept in localStorage (demo). */
const $=s=>document.querySelector(s);
let P=getProducts(),C=getCats(),cart=LS("olvex_cart",[]),favs=LS("olvex_favs",[]),recent=LS("olvex_recent",[]),
    user=LS("olvex_user",null),orders=LS("olvex_orders",[]),cur=null;
let F={q:"",cat:"all",sort:"pop",min:"",max:"",offers:false};
/* ---------- Scroll reveal (IntersectionObserver), count-up, theme ---------- */
let ready=false;
const reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
function countUp(el){const to=+el.dataset.count,suf=el.dataset.suf||"",t0=performance.now();
 if(reduce)return el.textContent=to.toLocaleString("ru-RU")+suf;
 (function f(t){const k=Math.min(1,(t-t0)/1500);el.textContent=Math.round(to*(1-Math.pow(1-k,3))).toLocaleString("ru-RU")+suf;if(k<1)requestAnimationFrame(f)})(t0)}
const io="IntersectionObserver" in window?new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;
 e.target.classList.add("in");e.target.querySelectorAll("[data-count]").forEach(countUp);io.unobserve(e.target)}),{rootMargin:"0px 0px -6% 0px",threshold:.06}):null;
function reveal(root=document){if(!ready)return;root.querySelectorAll(".rv:not(.in)").forEach((el,i)=>{el.style.setProperty("--d",(i%8)*60+"ms");
 if(io)io.observe(el);else{el.classList.add("in");el.querySelectorAll("[data-count]").forEach(countUp)}})}
function themeIcon(){$("#themeBtn").firstChild.textContent=document.documentElement.dataset.theme=="dark"?"☀️":"🌙"}
function toggleTheme(){const r=document.documentElement,d=r.dataset.theme=="dark"?"light":"dark";r.dataset.theme=d;try{localStorage.setItem("olvex_theme",d)}catch(e){}themeIcon()}

const disc=p=>Math.round((1-p.price/p.old)*100),
 stars=r=>"★".repeat(Math.round(r))+"☆".repeat(5-Math.round(r)),
 byId=id=>P.find(p=>p.id==id),
 catName=id=>(C.find(c=>c.id==id)||{}).name||id;

/* ---------- UI helpers ---------- */
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove("on"),1800)}
const pic=p=>`<div class="pic" style="--h:${p.id*47%360}">${p.img?`<img src="${p.img}" alt="${p.title}" loading="lazy">`:`<span>${p.emoji||"📦"}</span>`}</div>`;
const card=p=>`<article class="card rv"><button class="fav ${favs.includes(p.id)?"on":""}" data-fav="${p.id}" aria-label="Favorite">♥</button>
 <span class="bdg">-${disc(p)}%</span><div data-view="${p.id}">${pic(p)}</div><div class="cb"><div class="pr"><b>${fmt(p.price)}</b><s>${fmt(p.old)}</s></div>
 <h3 data-view="${p.id}">${p.title}</h3><div class="st">${stars(p.rating)} <small>${p.rating} (${p.sold})</small></div>
 <small class="dl">🚚 Ertaga bepul yetkazamiz</small><button class="add" data-add="${p.id}">Savatga qo'shish</button></div></article>`;
function show(html,cls=""){$("#panel").className="panel "+cls;$("#panel").innerHTML=`<button class="x" data-close aria-label="Close">✕</button>`+html;$("#ov").classList.add("on");reveal($("#panel"))}
const close=()=>{$("#ov").classList.remove("on");cur=null};
function open(fn,live){cur=live?fn:null;fn()}
function badges(){$("#cartN").textContent=$("#cartN2").textContent=cart.reduce((s,i)=>s+i.q,0);$("#favN").textContent=$("#favN2").textContent=favs.length;$("#userBtn span").textContent=user?user.name.split(" ")[0]:"Kirish"}
function refresh(){badges();draw();recentDraw();if(cur&&$("#ov").classList.contains("on"))cur()}

/* ---------- Catalog: filters, sort, render ---------- */
function list(){
 const r=P.filter(p=>(F.cat=="all"||p.cat==F.cat)&&p.title.toLowerCase().includes(F.q.toLowerCase())&&
  (!F.min||p.price>=+F.min)&&(!F.max||p.price<=+F.max)&&(!F.offers||disc(p)>=30));
 return r.sort({asc:(a,b)=>a.price-b.price,desc:(a,b)=>b.price-a.price,pop:(a,b)=>b.sold-a.sold}[F.sort]);
}
function draw(){
 const r=list();$("#count").textContent=r.length+" ta mahsulot";
 $("#grid").innerHTML=r.length?r.map(card).join(""):`<p class="empty">Hech narsa topilmadi. Boshqa so'z yozing yoki filtrlarni tozalang.</p>`;
 $("#catSel").value=F.cat;$("#offOnly").checked=F.offers;reveal();
 document.querySelectorAll("#nav button").forEach(b=>b.classList.toggle("on",F.offers?b.dataset.offers!==undefined:b.dataset.cat==F.cat));
}
function secs(){
 const by=f=>[...P].sort(f).slice(0,4).map(card).join(""),
 S=[["<b class='spin'>✦</b> Chegirmadagi mahsulotlar",(a,b)=>disc(b)-disc(a)],["Mashhur mahsulotlar",(a,b)=>b.sold-a.sold],["Yangi mahsulotlar",(a,b)=>b.id-a.id],["Siz uchun tavsiya",(a,b)=>b.rating-a.rating||b.sold-a.sold]];
 $("#secs").innerHTML=S.map(x=>`<h2 class="rv">${x[0]}</h2><div class="grid">${by(x[1])}</div>`).join("");reveal();
}
function recentDraw(){secs();
 const r=recent.map(byId).filter(Boolean).slice(0,4);
 $("#recent").innerHTML=r.length?`<h2 class="rv">Yaqinda ko'rilgan</h2><div class="grid">${r.map(card).join("")}</div>`:"";reveal();
}
function resetFilters(){F={q:"",cat:"all",sort:"pop",min:"",max:"",offers:false};$("#q").value="";$("#sort").value="pop";$("#min").value="";$("#max").value=""}
function setCat(id){F.cat=id;F.offers=false;close();draw();$("#shop").scrollIntoView()}

/* ---------- Hero carousel ---------- */
const slides=[["Kuzgi mega chegirmalar","Telefon va elektronikaga 50% gacha chegirma","phones","📱","#6C35E8,#3a1c94"],
 ["Yangi mavsum kiyimlari","Butun oila uchun issiq kiyim va zamonaviy krossovkalar","women","🧥","#171525,#4b2fb5"],
 ["Uyingizni yangilang","Qulay buyumlar 89 000 so'mdan","home","🛋️","#7c4df0,#6C35E8"]];
let si=0;
let heroT;
function heroInit(){
 const deco=`<div class="deco"><i class="glow g1"></i><i class="glow g2"></i><i class="orb o1"></i><i class="orb o2"></i><i class="ring"></i><div class="cube"><u></u><u></u><u></u><u></u><u></u><u></u></div><b class="fl f1">%</b><b class="fl f2">✦</b><b class="fl f3">🎁</b></div>`;
 $("#hero").innerHTML=deco+`<div class="track" id="track">${slides.map(s=>`<div class="slide" style="background:linear-gradient(120deg,${s[4]})"><div><span class="sale">50% gacha chegirma</span><h1>${s[0]}</h1><p>${s[1]}</p><button class="btn light" data-cat="${s[2]}">Xarid qilish</button></div><span class="prod">${s[3]}</span></div>`).join("")}</div>
 <button class="arr l" data-prev aria-label="Oldingi">‹</button><button class="arr r" data-next aria-label="Keyingi">›</button>
 <div class="dots">${slides.map((_,i)=>`<button data-slide="${i}" aria-label="Slayd ${i+1}"></button>`).join("")}</div>`;
 goSlide(0);
}
function goSlide(i){si=(i+slides.length)%slides.length;$("#track").style.transform=`translateX(-${si*100}%)`;
 document.querySelectorAll(".slide").forEach((el,k)=>el.classList.toggle("on",k==si));
 document.querySelectorAll(".dots button").forEach((b,k)=>b.classList.toggle("on",k==si));
 clearInterval(heroT);heroT=setInterval(()=>goSlide(si+1),6000)}

/* ---------- Cart ---------- */
function addCart(id,q=1){const i=cart.find(x=>x.id==id);i?i.q+=q:cart.push({id:+id,q});SV("olvex_cart",cart);toast("Savatga qo'shildi");refresh();document.querySelectorAll("#cartN,#cartN2,.acts [data-open=cart]").forEach(b=>{b.classList.remove("bump");void b.offsetWidth;b.classList.add("bump")})}
function changeQty(id,d){const i=cart.find(x=>x.id==id);if(!i)return;i.q+=d;if(i.q<1)cart=cart.filter(x=>x.id!=id);SV("olvex_cart",cart);refresh()}
function cartView(){
 cart=cart.filter(i=>byId(i.id));
 const n=cart.reduce((s,i)=>s+i.q,0),tot=cart.reduce((s,i)=>s+byId(i.id).price*i.q,0);
 show(`<h2>Savat (${n})</h2>`+(cart.length?`<div class="cl">${cart.map(i=>{const p=byId(i.id);return `<div class="ci">${pic(p)}<div><b>${p.title}</b><div>${fmt(p.price)}</div>
  <div class="qty"><button data-dec="${p.id}">−</button><span>${i.q}</span><button data-inc="${p.id}">+</button></div></div><button class="rm" data-rm="${p.id}" aria-label="Remove">🗑</button></div>`}).join("")}</div>
  <div class="tot"><span>Jami · ${n} ta mahsulot</span><b>${fmt(tot)}</b></div><button class="btn" data-checkout>Buyurtma berish</button>`
  :`<p class="empty">Savatingiz bo'sh. Yoqqan mahsulotni qo'shing.</p><button class="btn" data-close>Xaridni davom ettirish</button>`),"side");
}
function checkout(){
 if(!user){toast("Buyurtma berish uchun tizimga kiring");return open(()=>authView())}
 const total=cart.reduce((s,i)=>s+byId(i.id).price*i.q,0);
 orders.unshift({id:"OLV-"+Date.now().toString().slice(-6),date:new Date().toLocaleDateString("en-GB"),user:user.email,
  items:cart.map(i=>byId(i.id).title+" ×"+i.q),total,status:"Jarayonda"});
 SV("olvex_orders",orders);cart=[];SV("olvex_cart",cart);badges();toast("Buyurtma qabul qilindi");open(()=>account("orders"),true);
}

/* ---------- Favorites, product details ---------- */
function toggleFav(id){id=+id;favs=favs.includes(id)?favs.filter(x=>x!=id):[...favs,id];SV("olvex_favs",favs);refresh();document.querySelectorAll('[data-fav="'+id+'"]').forEach(b=>b.classList.add("pop"))}
function favsView(){const r=favs.map(byId).filter(Boolean);
 show(`<h2>Sevimlilar</h2>`+(r.length?`<div class="grid sm">${r.map(card).join("")}</div>`:`<p class="empty">Mahsulotdagi ♥ tugmasini bosing — u shu yerda saqlanadi.</p>`),"wide")}
function view(id){
 const p=byId(id);if(!p)return;recent=[p.id,...recent.filter(x=>x!=p.id)].slice(0,8);SV("olvex_recent",recent);recentDraw();
 const rel=P.filter(x=>x.cat==p.cat&&x.id!=p.id).slice(0,4),
  specs=[["Kategoriya",catName(p.cat)],["Brend","OLVEX Select"],["Kafolat","12 oy"],["Yetkazish","Toshkent bo'ylab 1–2 kun"],["Sotilgan",p.sold+" dona"]];
 show(`<div class="pv">${pic(p)}<div><small>${catName(p.cat)}</small><h2>${p.title}</h2><div class="st">${stars(p.rating)} ${p.rating} · ${p.sold} ta sotilgan</div>
  <div class="pr big"><b>${fmt(p.price)}</b><s>${fmt(p.old)}</s><em>-${disc(p)}%</em></div><p>${p.desc}</p>
  <table>${specs.map(s=>`<tr><td>${s[0]}</td><td>${s[1]}</td></tr>`).join("")}</table>
  <div class="buy"><div class="qty"><button data-q="-1">−</button><span id="pq">1</span><button data-q="1">+</button></div>
  <button class="btn" data-addq="${p.id}">Savatga qo'shish</button><button class="btn dark" data-buy="${p.id}">Hoziroq sotib olish</button></div></div></div>
  ${rel.length?`<h3>O'xshash mahsulotlar</h3><div class="grid sm">${rel.map(card).join("")}</div>`:""}`,"wide");
}

/* ---------- Accounts (localStorage demo) ---------- */
function authView(mode="login"){const reg=mode=="register";
 show(`<h2>${reg?"Ro'yxatdan o'tish":"Xush kelibsiz"}</h2><form id="authF" data-mode="${mode}">${reg?`<input name="name" placeholder="To'liq ism" required>`:""}
  <input name="email" type="email" placeholder="Email" required><input name="pass" type="password" placeholder="Parol (kamida 4 belgi)" minlength="4" required>
  <button class="btn">${reg?"Ro'yxatdan o'tish":"Kirish"}</button></form>
  <p class="sw">${reg?"Akkauntingiz bormi?":"OLVEX'da yangimisiz?"} <a href="#" data-auth="${reg?"login":"register"}">${reg?"Kirish":"Ro'yxatdan o'tish"}</a></p>`,"center");
}
function account(tab="profile"){
 if(!user)return authView();
 const my=orders.filter(o=>o.user==user.email),rv=recent.map(byId).filter(Boolean),fv=favs.map(byId).filter(Boolean),
 tabs=[["profile","Shaxsiy ma'lumotlar"],["orders","Buyurtmalar"],["favs","Sevimlilar"],["recent","Yaqinda ko'rilgan"]],
 gr=l=>l.length?`<div class="grid sm">${l.map(card).join("")}</div>`:"",
 body={profile:`<form id="profF"><input name="name" value="${user.name||""}" placeholder="To'liq ism" required><input value="${user.email}" disabled><input name="phone" value="${user.phone||""}" placeholder="Telefon (+998...)"><input name="address" value="${user.address||""}" placeholder="Manzil"><button class="btn">Saqlash</button></form><p class="who">${my.length} ta buyurtma · ${favs.length} ta sevimli</p><button class="btn ghost" data-logout>Chiqish</button>`,
  orders:my.length?my.map(o=>`<div class="ord"><b>${o.id}</b> <small>${o.date}</small><span class="tag">${o.status}</span><p>${o.items.join(", ")}</p><b>${fmt(o.total)}</b></div>`).join(""):`<p class="empty">Hali buyurtma yo'q. Xaridlaringiz shu yerda ko'rinadi.</p>`,
  favs:gr(fv)||`<p class="empty">Hali sevimli mahsulot yo'q.</p>`,
  recent:gr(rv)||`<p class="empty">Ko'rgan mahsulotlaringiz shu yerda ko'rinadi.</p>`}[tab];
 show(`<h2>Shaxsiy kabinet</h2><div class="tabs">${tabs.map(t=>`<button class="${t[0]==tab?"on":""}" data-tab="${t[0]}">${t[1]}</button>`).join("")}</div>${body}`,"wide");
}

/* ---------- Events ---------- */
document.addEventListener("click",e=>{
 if(e.target.id=="ov")return close();
 const t=e.target.closest("button,a");if(!t)return;const d=t.dataset;
 if(t.tagName=="A"&&t.target!="_blank")e.preventDefault();
 if(t.id=="themeBtn")return toggleTheme();
 if("close" in d)return close();
 if(d.view)return view(d.view);
 if(d.add)return addCart(d.add);
 if(d.addq)return addCart(d.addq,+$("#pq").textContent);
 if(d.buy){addCart(d.buy,+$("#pq").textContent);return checkout()}
 if(d.q){const e2=$("#pq");e2.textContent=Math.min(20,Math.max(1,+e2.textContent+ +d.q));return}
 if(d.fav)return toggleFav(d.fav);
 if(d.inc)return changeQty(d.inc,1);if(d.dec)return changeQty(d.dec,-1);
 if(d.rm){cart=cart.filter(x=>x.id!=d.rm);SV("olvex_cart",cart);return refresh()}
 if("checkout" in d)return checkout();
 if(d.cat)return setCat(d.cat);
 if("offers" in d){F.offers=true;F.cat="all";close();draw();return $("#shop").scrollIntoView()}
 if("prev" in d)return goSlide(si-1);if("next" in d)return goSlide(si+1);
 if(d.slide)return goSlide(+d.slide);
 if(d.open=="cart")return open(cartView,true);
 if(d.open=="favs")return open(favsView,true);
 if(d.open=="user")return open(()=>user?account():authView(),true);
 if(d.auth)return authView(d.auth);
 if(d.tab)return open(()=>account(d.tab),true);
 if("logout" in d){user=null;SV("olvex_user",null);close();toast("Chiqildi");return refresh()}
 if(d.go=="home"){resetFilters();close();draw();return scrollTo({top:0})}
 if(d.go=="cats"){close();return $("#cats").scrollIntoView()}
 if(d.city){$("#city").textContent=d.city;close();return toast("Yetkazish shahri: "+d.city)}
 if(t.id=="loc")return show(`<h2>Yetkazish shahri</h2>${["Toshkent","Samarqand","Buxoro","Andijon","Namangan"].map(c=>`<button class="btn ghost city" data-city="${c}">${c}</button>`).join("")}`,"center");
 if(t.id=="clear"){resetFilters();draw()}
});
document.addEventListener("submit",e=>{
 e.preventDefault();
 if(e.target.id=="profF"){const f=Object.fromEntries(new FormData(e.target)),us=LS("olvex_users",[]),u=us.find(x=>x.email==user.email);Object.assign(u,f);SV("olvex_users",us);user={...user,...f};SV("olvex_user",user);toast("Ma'lumotlar saqlandi");return refresh()}
 if(e.target.id=="sf"){F.q=$("#q").value;draw();return $("#shop").scrollIntoView()}
 if(e.target.id=="authF"){
  const f=Object.fromEntries(new FormData(e.target)),users=LS("olvex_users",[]);
  if(e.target.dataset.mode=="register"){
   if(users.some(u=>u.email==f.email))return toast("Bu email allaqachon ro'yxatdan o'tgan");
   users.push(f);SV("olvex_users",users);
  }else if(!users.some(u=>u.email==f.email&&u.pass==f.pass))return toast("Email yoki parol noto'g'ri");
  const u=users.find(u=>u.email==f.email);user={name:u.name||u.email.split("@")[0],email:u.email,phone:u.phone,address:u.address};
  SV("olvex_user",user);toast("Xush kelibsiz, "+user.name);close();refresh();
 }
});
$("#q").addEventListener("input",e=>{F.q=e.target.value;draw()});
$("#catSel").addEventListener("change",e=>{F.cat=e.target.value;F.offers=false;draw()});
$("#sort").addEventListener("change",e=>{F.sort=e.target.value;draw()});
$("#min").addEventListener("input",e=>{F.min=e.target.value;draw()});
$("#max").addEventListener("input",e=>{F.max=e.target.value;draw()});
$("#offOnly").addEventListener("change",e=>{F.offers=e.target.checked;draw()});
document.addEventListener("keydown",e=>{if(e.key=="Escape")close()});

/* ---------- Init ---------- */
$("#nav").innerHTML=`<button data-go="home">Hammasi</button>`+C.map(c=>`<button data-cat="${c.id}">${c.name}</button>`).join("")+`<button class="hot" data-offers><b class='spin'>✦</b> Chegirmalar</button>`;
$("#cats").innerHTML=C.map(c=>`<button class="cat rv" data-cat="${c.id}"><span>${c.icon}</span>${c.name}</button>`).join("");
$("#catSel").innerHTML=`<option value="all">Barcha kategoriyalar</option>`+C.map(c=>`<option value="${c.id}">${c.name}</option>`).join("");
heroInit();badges();recentDraw();
$("#grid").innerHTML=Array(8).fill(`<div class="card sk"><div class="pic"></div><div class="cb"><i></i><i></i></div></div>`).join("");
setTimeout(draw,500);

/* ---------- Premium extras: header scroll effect, loader, reveal start ---------- */
document.querySelectorAll(".ab>div,.stt>div").forEach(e=>e.classList.add("rv"));
themeIcon();
addEventListener("scroll",()=>$(".hdr").classList.toggle("sc",scrollY>12),{passive:true});
setTimeout(()=>{const l=$("#loader");ready=true;l.classList.add("out");setTimeout(()=>l.remove(),600);reveal()},900);
