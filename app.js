const STORE_KEY = "myEmpirePWA.v1";
const cityCoords = {
  "dillenburg":[50.741,8.286],"frankfurt":[50.111,8.682],"frankfurt am main":[50.111,8.682],
  "berlin":[52.520,13.405],"hamburg":[53.551,9.993],"münchen":[48.137,11.576],"munich":[48.137,11.576],
  "köln":[50.938,6.960],"cologne":[50.938,6.960],"düsseldorf":[51.228,6.773],"stuttgart":[48.776,9.183],
  "leipzig":[51.340,12.375],"dresden":[51.050,13.738],"nürnberg":[49.452,11.077],"wetzlar":[50.558,8.504],
  "haiger":[50.742,8.207],"bonn":[50.737,7.098],"hannover":[52.376,9.732],"bremen":[53.079,8.801]
};
const categoryInfo = {
  garage:{label:"Garagen",icon:"▦",color:"green"},property:{label:"Immobilien",icon:"⌂",color:"green"},
  stocks:{label:"Aktien & ETFs",icon:"↗",color:"blue"},bank:{label:"Bankkonten",icon:"▤",color:"mint"},
  crypto:{label:"Krypto",icon:"₿",color:"purple"},cash:{label:"Bargeld",icon:"€",color:"mint"},
  liability:{label:"Verbindlichkeit",icon:"↘",color:"red"}
};
let state = loadState();
let map, markerLayer;
const $ = id => document.getElementById(id);
const money = n => new Intl.NumberFormat("de-DE",{style:"currency",currency:"EUR",maximumFractionDigits:2}).format(Number(n)||0);
const shortMoney = n => new Intl.NumberFormat("de-DE",{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(Number(n)||0);
function loadState(){try{return JSON.parse(localStorage.getItem(STORE_KEY))||{assets:[],transactions:[]}}catch{return {assets:[],transactions:[]}}}
function saveState(){localStorage.setItem(STORE_KEY,JSON.stringify(state));renderAll()}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function totals(){
 const assets=state.assets.filter(a=>a.category!=="liability").reduce((s,a)=>s+Number(a.value),0);
 const debts=state.assets.filter(a=>a.category==="liability").reduce((s,a)=>s+Number(a.value),0);
 const now=new Date(), income=state.transactions.filter(t=>t.type==="income"&&sameMonth(t.date,now)).reduce((s,t)=>s+Number(t.amount),0);
 const expenses=state.transactions.filter(t=>t.type==="expense"&&sameMonth(t.date,now)).reduce((s,t)=>s+Number(t.amount),0);
 return {assets,debts,net:assets-debts,income,expenses};
}
function sameMonth(date,now){const d=new Date(date+"T12:00:00");return d.getMonth()===now.getMonth()&&d.getFullYear()===now.getFullYear()}
function initMap(){
 map=L.map("map",{zoomControl:false,preferCanvas:true}).setView([51.15,10.45],6);
 L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",{attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> © <a href="https://carto.com/attributions">CARTO</a>',subdomains:"abcd",maxZoom:19}).addTo(map);
 markerLayer=L.layerGroup().addTo(map);renderMarkers();
}
function markerHTML(cat){const c=categoryInfo[cat]||categoryInfo.bank;return `<div class="custom-marker ${c.color}"><div class="marker-top"><span class="marker-icon">${c.icon}</span></div></div>`}
function renderMarkers(){
 if(!markerLayer)return;markerLayer.clearLayers();
 state.assets.forEach(a=>{
  if(!Number.isFinite(Number(a.lat))||!Number.isFinite(Number(a.lng)))return;
  const info=categoryInfo[a.category]||categoryInfo.bank;
  const icon=L.divIcon({className:"",html:markerHTML(a.category),iconSize:[39,43],iconAnchor:[18,39]});
  const marker=L.marker([a.lat,a.lng],{icon}).addTo(markerLayer);
  marker.bindTooltip(`<b>${esc(a.name)}</b><br>${esc(info.label)} · ${money(a.value)}`,{direction:"top",offset:[0,-34]});
  marker.on("click",()=>showAssetDetail(a.id));
 });
}
function renderAll(){
 const t=totals();
 ["netWorth","financeNetWorth"].forEach(id=>$(id).textContent=money(t.net));
 $("assetTotal").textContent=shortMoney(t.assets);$("debtTotal").textContent=shortMoney(t.debts);$("assetCount").textContent=state.assets.length;
 $("incomeTotal").textContent=shortMoney(t.income);$("expenseTotal").textContent=shortMoney(t.expenses);
 $("financeAssets").textContent=shortMoney(t.assets);$("financeDebts").textContent=shortMoney(t.debts);
 $("financeIncome").textContent=money(t.income);$("financeExpenses").textContent=money(t.expenses);
 $("portfolioTotal").textContent=money(state.assets.filter(a=>["stocks","crypto"].includes(a.category)).reduce((s,a)=>s+Number(a.value),0));
 renderAssetList("assetList",state.assets);renderAssetList("portfolioList",state.assets.filter(a=>["stocks","crypto"].includes(a.category)));
 renderTransactions();renderMarkers();
}
function renderAssetList(target,items){
 const el=$(target);if(!items.length){el.innerHTML='<div class="empty">Noch keine Einträge. Füge deinen ersten Vermögenswert hinzu.</div>';return}
 el.innerHTML=items.map(a=>{const c=categoryInfo[a.category]||categoryInfo.bank;return `<button class="asset-row" data-asset="${a.id}"><span class="asset-icon">${c.icon}</span><span class="asset-meta"><b>${esc(a.name)}</b><small>${c.label} · ${esc(a.location||"Ohne Standort")}</small></span><span class="asset-value">${money(a.value)}</span></button>`}).join("");
 el.querySelectorAll("[data-asset]").forEach(b=>b.addEventListener("click",()=>showAssetDetail(b.dataset.asset)));
}
function renderTransactions(){
 const list=state.transactions.slice().sort((a,b)=>b.date.localeCompare(a.date));
 const html=list.length?list.slice(0,30).map(t=>`<div class="transaction-row"><div><b>${esc(t.title)}</b><small>${esc(t.category||"Allgemein")} · ${new Date(t.date+"T12:00:00").toLocaleDateString("de-DE")}</small></div><b class="transaction-amount ${t.type}">${t.type==="income"?"+":"−"} ${money(t.amount)}</b></div>`).join(""):'<div class="empty">Noch keine Buchungen vorhanden.</div>';
 $("transactionList").innerHTML=html;
}
function showAssetDetail(id){
 const a=state.assets.find(x=>x.id===id);if(!a)return;const c=categoryInfo[a.category]||categoryInfo.bank;
 $("detailContent").innerHTML=`<div class="detail-wrap"><div class="dialog-head"><div class="eyebrow">${c.label.toUpperCase()}</div><button class="close-btn" id="closeDetail">×</button></div><h2>${esc(a.name)}</h2><div class="detail-value">${money(a.value)}</div><p class="form-hint">Standort: ${esc(a.location||"Nicht angegeben")}<br>${a.notes?`Notiz: ${esc(a.notes)}<br>`:""}${a.lat}, ${a.lng}</p><div class="detail-actions"><button class="secondary-btn" id="focusAsset">Auf Karte zeigen</button><button class="danger-btn" id="deleteAsset">Löschen</button></div></div>`;
 $("detailDialog").showModal();$("closeDetail").onclick=()=>$("detailDialog").close();
 $("focusAsset").onclick=()=>{ $("detailDialog").close();switchView("mapView");map.setView([a.lat,a.lng],12,{animate:true});};
 $("deleteAsset").onclick=()=>{if(confirm(`"${a.name}" wirklich löschen?`)){state.assets=state.assets.filter(x=>x.id!==id);$("detailDialog").close();saveState()}};
}
function openDialog(id){$(id).showModal()}
function parseNum(v){return Number(String(v).trim().replace(/\s/g,"").replace(/\./g,"").replace(",", "."))}
function parseCoordinate(v){return Number(String(v).trim().replace(",", "."))}
function switchView(id){
 document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===id));
 document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.view===id));
 if(id==="mapView")setTimeout(()=>map&&map.invalidateSize(),100);
}
function setExpanded(v){$("bottomSheet").classList.toggle("expanded",v);$("sheetChevron").textContent=v?"⌄":"⌃";if(v)setTimeout(()=>map.invalidateSize(),250)}
function setup(){
 initMap();renderAll();
 document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>switchView(b.dataset.view)));
 $("toggleSheet").onclick=()=>$("bottomSheet").classList.toggle("expanded");
 $("sheetSummary").onclick=()=>$("bottomSheet").classList.toggle("expanded");
 $("addAssetTop").onclick=$("addAssetButton").onclick=$("addAssetExpanded").onclick=$("addInvestment").onclick=()=>openDialog("assetDialog");
 $("addTransactionButton").onclick=$("addTransactionPage").onclick=()=>{ $("transactionForm").date.value=new Date().toISOString().slice(0,10);openDialog("transactionDialog")};
 $("locateGermany").onclick=()=>map.setView([51.15,10.45],6);
 document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>$(b.dataset.close).close());
 $("assetLocation").addEventListener("change",()=>{const c=cityCoords[$("assetLocation").value.trim().toLowerCase()];if(c){$("assetLat").value=c[0];$("assetLng").value=c[1]}});
 $("assetForm").addEventListener("submit",e=>{
  e.preventDefault();const f=new FormData(e.target),loc=String(f.get("location")||"").trim(),known=cityCoords[loc.toLowerCase()];
  const lat=parseCoordinate(f.get("lat"))||known?.[0],lng=parseCoordinate(f.get("lng"))||known?.[1];
  if(!Number.isFinite(lat)||!Number.isFinite(lng)){alert("Bitte gib einen bekannten Ort oder gültige Koordinaten ein.");return}
  const value=parseNum(f.get("value"));if(!Number.isFinite(value)||value<0){alert("Bitte gib einen gültigen Betrag ein.");return}
  state.assets.push({id:crypto.randomUUID(),name:String(f.get("name")).trim(),category:f.get("category"),value,location:loc,lat,lng,notes:String(f.get("notes")||"")});
  e.target.reset();$("assetDialog").close();saveState();
 });
 $("transactionForm").addEventListener("submit",e=>{
  e.preventDefault();const f=new FormData(e.target),amount=parseNum(f.get("amount"));
  if(!Number.isFinite(amount)||amount<=0){alert("Bitte gib einen gültigen Betrag ein.");return}
  state.transactions.push({id:crypto.randomUUID(),title:String(f.get("title")).trim(),type:f.get("type"),amount,category:String(f.get("category")||"Allgemein"),date:f.get("date")||new Date().toISOString().slice(0,10)});
  e.target.reset();$("transactionDialog").close();saveState();
 });
 $("exportData").onclick=()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="my-empire-backup.json";a.click();URL.revokeObjectURL(url)};
 $("importData").onchange=async e=>{try{const data=JSON.parse(await e.target.files[0].text());if(!Array.isArray(data.assets)||!Array.isArray(data.transactions))throw Error();state=data;saveState();alert("Daten erfolgreich importiert.")}catch{alert("Die Datei ist kein gültiges MY EMPIRE Backup.")}e.target.value=""};
 $("clearData").onclick=()=>{if(confirm("Alle lokal gespeicherten MY EMPIRE Daten unwiderruflich löschen?")){state={assets:[],transactions:[]};saveState()}};
 $("loadDemo").onclick=()=>{if(state.assets.length&&!confirm("Beispieldaten zu deinen bestehenden Daten hinzufügen?"))return;
  state.assets.push(
   {id:crypto.randomUUID(),name:"Garagenstandort Dillenburg",category:"garage",value:18500,location:"Dillenburg",lat:50.741,lng:8.286,notes:"Beispielwert – bitte durch echte Daten ersetzen."},
   {id:crypto.randomUUID(),name:"Investment-Hub Frankfurt",category:"stocks",value:7200,location:"Frankfurt am Main",lat:50.111,lng:8.682,notes:"Beispielwert – kein echtes Depot."},
   {id:crypto.randomUUID(),name:"Bankkonto",category:"bank",value:3200,location:"Dillenburg",lat:50.744,lng:8.29,notes:"Beispielwert."},
   {id:crypto.randomUUID(),name:"Bitcoin",category:"crypto",value:950,location:"Digital",lat:52.1,lng:10.1,notes:"Beispielwert."}
  );state.transactions.push({id:crypto.randomUUID(),title:"Garagenmiete",type:"income",amount:420,category:"Miete",date:new Date().toISOString().slice(0,10)},{id:crypto.randomUUID(),title:"Instandhaltung",type:"expense",amount:65,category:"Garagen",date:new Date().toISOString().slice(0,10)});saveState();};
}
setup();
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(console.warn);
