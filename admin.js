/* OLVEX admin — demo, localStorage only */
const $=s=>document.querySelector(s);
let P=getProducts(),C=getCats(),O=LS("olvex_orders",[]),U=LS("olvex_users",[]);
const DEMO=[{id:"OLV-100231",date:"10/11/2026",user:"aziza@mail.uz",items:["Nova X12 smartfon 256GB ×1"],total:5490000,status:"Yetkazildi"},
 {id:"OLV-100232",date:"11/11/2026",user:"jasur@mail.uz",items:["Runner Air krossovka ×2"],total:1098000,status:"Yo'lda"},
 {id:"OLV-100233",date:"13/11/2026",user:"malika@mail.uz",items:["Yumshoq jun adyol ×1"],total:299000,status:"Jarayonda"}];
const allOrders=()=>[...O,...DEMO],catName=id=>(C.find(c=>c.id==id)||{}).name||id;
const save=()=>{SV("olvex_products_v2",P);SV("olvex_cats_v2",C);SV("olvex_orders",O)};
function render(){
 const oa=allOrders();
 $("#stats").innerHTML=[["Mahsulotlar soni",P.length],["Buyurtmalar soni",1284+oa.length],["Foydalanuvchilar soni",3+U.length],["Kategoriyalar",C.length]].map(s=>`<div class="stat"><b>${s[1].toLocaleString("ru-RU")}</b><small>${s[0]}</small></div>`).join("");
 const orow=o=>`<tr><td>${o.id}</td><td>${o.date}</td><td>${o.user}</td><td>${o.items.join(", ")}</td><td>${fmt(o.total)}</td>`;
 $("#lastOrd").innerHTML=oa.slice(0,5).map(o=>orow(o)+`<td>${o.status}</td></tr>`).join("");
 $("#otab").innerHTML=`<tr><th>Buyurtma</th><th>Sana</th><th>Mijoz</th><th>Mahsulotlar</th><th>Jami</th><th>Holati</th></tr>`+oa.map(o=>orow(o)+`<td><select data-st="${o.id}">${["Jarayonda","Yo'lda","Yetkazildi","Bekor qilindi"].map(s=>`<option ${s==o.status?"selected":""}>${s}</option>`).join("")}</select></td></tr>`).join("");
 $("#pcat").innerHTML=C.map(c=>`<option value="${c.id}">${c.name}</option>`).join("");
 $("#ptab").innerHTML=`<tr><th></th><th>Nomi</th><th>Kategoriya</th><th>Narxi</th><th>Amallar</th></tr>`+P.map(p=>`<tr><td>${p.emoji||"📦"}</td><td>${p.title}</td><td>${catName(p.cat)}</td><td>${fmt(p.price)}</td><td><button class="sm" data-e="${p.id}">Tahrirlash</button><button class="sm del" data-d="${p.id}">O'chirish</button></td></tr>`).join("");
 $("#ctab").innerHTML=`<tr><th></th><th>Nomi</th><th>Mahsulotlar</th><th></th></tr>`+C.map(c=>`<tr><td>${c.icon}</td><td>${c.name}</td><td>${P.filter(p=>p.cat==c.id).length}</td><td><button class="sm del" data-dc="${c.id}">O'chirish</button></td></tr>`).join("");
}
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
 if(d.s){document.querySelectorAll("section,aside button").forEach(x=>x.classList.remove("on"));$("#"+d.s).classList.add("on");b.classList.add("on")}
 if(d.e){const p=P.find(x=>x.id==d.e),f=$("#pf");for(const k of["id","title","cat","price","old","emoji","img","desc"])f.elements[k].value=p[k]||"";$("#psave").textContent="O'zgarishlarni saqlash";scrollTo(0,0)}
 if(d.d&&confirm("Mahsulot o'chirilsinmi?")){P=P.filter(p=>p.id!=d.d);save();render()}
 if(d.dc){if(P.some(p=>p.cat==d.dc))return alert("Avval bu kategoriyadagi mahsulotlarni ko'chiring yoki o'chiring.");C=C.filter(c=>c.id!=d.dc);save();render()}
 if(b.id=="pcancel"){$("#pf").reset();$("#pf").elements.id.value="";$("#psave").textContent="Mahsulot qo'shish"}
 if(b.id=="reset"&&confirm("Demo mahsulotlar tiklansinmi?")){P=SEED;save();render()}
});
document.addEventListener("change",e=>{if(e.target.dataset.st){const o=allOrders().find(x=>x.id==e.target.dataset.st);o.status=e.target.value;save()}});
$("#pf").addEventListener("submit",e=>{e.preventDefault();
 const f=Object.fromEntries(new FormData(e.target));f.price=+f.price;f.old=Math.max(+f.old,f.price);
 if(f.id){const p=P.find(x=>x.id==f.id);Object.assign(p,f,{id:p.id})}
 else P.push({...f,id:Math.max(0,...P.map(p=>p.id))+1,rating:4.5,sold:0,desc:f.desc||f.title});
 save();e.target.reset();e.target.elements.id.value="";$("#psave").textContent="Mahsulot qo'shish";render()});
$("#cf").addEventListener("submit",e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));
 const id=f.name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"cat"+Date.now();
 if(C.some(c=>c.id==id))return alert("Bunday kategoriya mavjud.");C.push({id,name:f.name,icon:f.icon});save();e.target.reset();render()});
render();
