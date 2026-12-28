const DB_NAME="closet-ai-db", STORE="garments";
let db, selectedImage=null, editingId=null, deferredPrompt=null, objectURLs=[];
const $=id=>document.getElementById(id);

function toast(msg){
  const t=$("toast"); t.textContent=msg; t.classList.add("show");
  clearTimeout(toast.timer); toast.timer=setTimeout(()=>t.classList.remove("show"),2500);
}
function openDB(){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open(DB_NAME,1);
    req.onupgradeneeded=()=>{
      const d=req.result;
      if(!d.objectStoreNames.contains(STORE)){
        const s=d.createObjectStore(STORE,{keyPath:"id",autoIncrement:true});
        s.createIndex("category","category"); s.createIndex("favorite","favorite");
      }
    };
    req.onsuccess=()=>{db=req.result;resolve(db)};
    req.onerror=()=>reject(req.error);
  });
}
function allItems(){
  return new Promise((resolve,reject)=>{
    const r=db.transaction(STORE).objectStore(STORE).getAll();
    r.onsuccess=()=>resolve(r.result); r.onerror=()=>reject(r.error);
  });
}
function putItem(item){
  return new Promise((resolve,reject)=>{
    const r=db.transaction(STORE,"readwrite").objectStore(STORE).put(item);
    r.onsuccess=()=>resolve(r.result); r.onerror=()=>reject(r.error);
  });
}
function deleteItem(id){
  return new Promise((resolve,reject)=>{
    const r=db.transaction(STORE,"readwrite").objectStore(STORE).delete(id);
    r.onsuccess=resolve; r.onerror=()=>reject(r.error);
  });
}
function fileToBlob(file){
  return new Promise((resolve,reject)=>{
    const img=new Image(),url=URL.createObjectURL(file);
    img.onload=()=>{
      const scale=Math.min(1,1400/Math.max(img.width,img.height));
      const c=document.createElement("canvas");
      c.width=Math.round(img.width*scale); c.height=Math.round(img.height*scale);
      c.getContext("2d").drawImage(img,0,0,c.width,c.height);
      URL.revokeObjectURL(url);
      c.toBlob(b=>b?resolve(b):reject(Error("No se pudo procesar la imagen")),"image/jpeg",.84);
    };
    img.onerror=()=>{URL.revokeObjectURL(url);reject(Error("Imagen no válida"))};
    img.src=url;
  });
}
function imageURL(blob){
  if(!blob)return "";
  const url=URL.createObjectURL(blob); objectURLs.push(url); return url;
}
function clearObjectURLs(){objectURLs.forEach(URL.revokeObjectURL);objectURLs=[]}

async function render(){
  const items=await allItems(),filter=$("categoryFilter").value,q=$("searchInput").value.toLowerCase().trim();
  const filtered=items.filter(x=>(!filter||x.category===filter)&&(`${x.name} ${x.color||""} ${x.notes||""}`).toLowerCase().includes(q));
  $("itemCount").textContent=items.length;
  $("categoryCount").textContent=new Set(items.map(x=>x.category)).size;
  $("favoriteCount").textContent=items.filter(x=>x.favorite).length;
  renderGrid($("wardrobeGrid"),filtered);
  $("emptyState").hidden=items.length!==0;
}
function renderGrid(target,items){
  target.innerHTML="";
  for(const item of items){
    const card=document.createElement("article"); card.className="clothing-card";
    const img=document.createElement("img"); img.src=imageURL(item.image); img.alt=item.name;
    const heart=document.createElement("button"); heart.className="heart";
    heart.textContent=item.favorite?"♥":"♡"; heart.setAttribute("aria-label","Marcar favorito");
    heart.onclick=async e=>{e.stopPropagation();item.favorite=!item.favorite;await putItem(item);await refreshAll()};
    const info=document.createElement("div"); info.className="card-info";
    const name=document.createElement("strong"); name.textContent=item.name;
    const meta=document.createElement("small"); meta.textContent=[item.category,item.color].filter(Boolean).join(" · ");
    info.append(name,meta); card.append(img,heart,info); card.onclick=()=>showDetail(item); target.append(card);
  }
}
async function refreshAll(){
  clearObjectURLs(); await render();
  const items=await allItems(),f=items.filter(x=>x.favorite);
  renderGrid($("favoritesGrid"),f); $("favoritesEmpty").hidden=f.length!==0;
}
function showView(view){
  document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
  ["wardrobe","outfits","favorites"].forEach(v=>$(v+"View").hidden=v!==view);
  if(view==="favorites")refreshAll();
}
function showDetail(item){
  const box=$("detailContent"); box.innerHTML="";
  const img=document.createElement("img"); img.className="detail-image"; img.src=imageURL(item.image); img.alt=item.name;
  const title=document.createElement("h2"); title.textContent=item.name;
  const p=document.createElement("p"); p.className="outfit-note";
  p.textContent=[item.category,item.color,item.notes].filter(Boolean).join(" · ");
  const actions=document.createElement("div"); actions.className="detail-actions";
  const fav=document.createElement("button"); fav.className="btn btn-dark";
  fav.textContent=item.favorite?"Quitar favorito":"Añadir a favoritos";
  fav.onclick=async()=>{item.favorite=!item.favorite;await putItem(item);$("detailDialog").close();await refreshAll()};
  const edit=document.createElement("button"); edit.className="btn"; edit.textContent="Editar";
  edit.onclick=()=>{$("detailDialog").close();openForm(item)};
  const del=document.createElement("button"); del.className="btn"; del.textContent="Eliminar";
  del.onclick=async()=>{if(confirm("¿Eliminar esta prenda del clóset?")){await deleteItem(item.id);$("detailDialog").close();await refreshAll();toast("Prenda eliminada")}};
  const close=document.createElement("button"); close.className="btn"; close.textContent="Cerrar";
  close.onclick=()=>$("detailDialog").close();
  actions.append(fav,edit,del,close); box.append(img,title,p,actions); $("detailDialog").showModal();
}
function openForm(item=null){
  $("itemForm").reset(); selectedImage=null; editingId=item?.id??null;
  $("imagePreview").hidden=true; $("imagePreview").removeAttribute("src");
  $("uploadLabel").textContent=item?"Cambiar fotografía (opcional)":"Sube una fotografía";
  $("itemDialog").querySelector(".dialog-head h2").textContent=item?"Editar prenda":"Agregar prenda";
  $("itemForm").querySelector('button[type="submit"]').textContent=item?"Guardar cambios":"Guardar en mi clóset";
  if(item){
    $("itemName").value=item.name||""; $("itemCategory").value=item.category||"";
    $("itemColor").value=item.color||""; $("itemNotes").value=item.notes||"";
    $("imagePreview").src=imageURL(item.image); $("imagePreview").hidden=false;
  }
  $("itemDialog").showModal();
}
$("heroAdd").onclick=$("addBtn").onclick=$("emptyAdd").onclick=()=>openForm();
$("closeDialog").onclick=()=>$("itemDialog").close();
$("imageInput").onchange=async e=>{
  const f=e.target.files[0]; if(!f)return;
  try{
    selectedImage=await fileToBlob(f);
    $("imagePreview").src=imageURL(selectedImage); $("imagePreview").hidden=false;
    $("uploadLabel").textContent="Fotografía lista";
  }catch{toast("No se pudo cargar la fotografía")}
};
$("itemForm").onsubmit=async e=>{
  e.preventDefault();
  const previous=editingId===null?null:(await allItems()).find(x=>x.id===editingId);
  if(!selectedImage&&!previous?.image){toast("Primero agrega una fotografía");return}
  const item={
    ...(previous||{}), ...(editingId!==null?{id:editingId}:{}),
    name:$("itemName").value.trim(), category:$("itemCategory").value,
    color:$("itemColor").value.trim(), notes:$("itemNotes").value.trim(),
    image:selectedImage||previous.image, favorite:previous?.favorite||false,
    createdAt:previous?.createdAt||Date.now(), updatedAt:Date.now()
  };
  await putItem(item); $("itemDialog").close(); editingId=null;
  await refreshAll(); toast(previous?"Cambios guardados":"Prenda guardada en tu clóset");
};
$("categoryFilter").onchange=render; $("searchInput").oninput=render;
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>showView(b.dataset.view));

$("generateBtn").onclick=async()=>{
  const items=await allItems();
  const tops=items.filter(x=>["Camisas","Playeras","Sudaderas"].includes(x.category));
  const bottoms=items.filter(x=>["Pantalones","Shorts"].includes(x.category));
  const shoes=items.filter(x=>x.category==="Calzado"),acc=items.filter(x=>x.category==="Accesorios");
  if(!tops.length||!bottoms.length){toast("Agrega al menos una parte superior y un pantalón o short");return}
  const choose=a=>a[Math.floor(Math.random()*a.length)];
  const picked=[choose(tops),choose(bottoms)];
  if(shoes.length)picked.push(choose(shoes));
  if(acc.length&&Math.random()>.45)picked.push(choose(acc));
  const result=$("outfitResult"); result.innerHTML="";
  const h=document.createElement("h3"); h.textContent="Tu propuesta · "+$("styleSelect").value;
  const note=document.createElement("p"); note.className="outfit-note";
  note.textContent="Combinación sugerida con prendas de tu inventario para: "+$("occasionSelect").value.toLowerCase()+". Esta versión utiliza selección automática local; todavía no consulta una IA externa.";
  const grid=document.createElement("div"); grid.className="clothes-grid";
  for(const item of picked){
    const card=document.createElement("article"); card.className="clothing-card";
    const img=document.createElement("img"); img.src=imageURL(item.image); img.alt=item.name;
    const info=document.createElement("div"); info.className="card-info";
    const s=document.createElement("strong"); s.textContent=item.name;
    const sm=document.createElement("small"); sm.textContent=item.category;
    info.append(s,sm); card.append(img,info); grid.append(card);
  }
  result.append(h,note,grid);
};
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;$("installBtn").hidden=false});
$("installBtn").onclick=async()=>{
  if(!deferredPrompt)return; deferredPrompt.prompt(); await deferredPrompt.userChoice;
  deferredPrompt=null; $("installBtn").hidden=true;
};
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
(async()=>{try{await openDB();await refreshAll()}catch(e){console.error(e);toast("Este navegador no permite guardar el clóset")}})();
