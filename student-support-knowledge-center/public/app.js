const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
let resources = [];
let favorites = new Set(JSON.parse(localStorage.getItem("ssc-favorites") || "[]"));
const institutions = ["BYU-Pathway Worldwide","Ensign College","BYU-Idaho","BYU Provo","Church Educational System","BYU–Hawaii","External / Accreditation","External / Federal Resources"];
const categories = ["Academic Catalogs","Academic Policies","Graduation & Credentials","Religion & Institute","Transfer Credits","Student Services","Financial Services","Contacts & Departments","Leadership & Governance","Institutional Information","Accreditation","Privacy & Compliance","Forms & Procedures","Other"];
const icons = {"Academic Catalogs":"▤","Academic Policies":"§","Graduation & Credentials":"♜","Religion & Institute":"✧","Transfer Credits":"⇄","Student Services":"♡","Financial Services":"＄","Contacts & Departments":"♧","Leadership & Governance":"♙","Institutional Information":"⌂","Accreditation":"✓","Privacy & Compliance":"⌑","Forms & Procedures":"▧","Other":"＋"};
const categoryDescriptions = {"Academic Catalogs":"Official catalogs and program requirements","Academic Policies":"Rules, standards, and procedures","Graduation & Credentials":"Audits, credentials, and completion","Religion & Institute":"Religion credit and institute guidance","Transfer Credits":"Transfer evaluation and equivalencies","Student Services":"Student support and portal resources","Financial Services":"Tuition, payments, and financial aid","Contacts & Departments":"Office directories and contact details","Leadership & Governance":"Leadership and institutional structure","Institutional Information":"Institution profiles and official sites","Accreditation":"Accreditation and recognition","Privacy & Compliance":"FERPA and records privacy","Forms & Procedures":"Forms and process guides","Other":"Additional reference materials"};
async function load() {
  try {
    const r = await fetch("/api/resources");
    if (!r.ok) throw new Error("Could not load library");
    resources = await r.json();
  } catch(e) {
    const r = await fetch("/resources.json");
    resources = await r.json();
    showToast("Preview mode: sign-in is not active on this local file.");
  }
  $("#sideCount").textContent = resources.length;
  fillSelects();
  renderDashboard();
  renderLibrary();
  $("#today").textContent = new Intl.DateTimeFormat("en-US",{month:"short",day:"numeric",year:"numeric"}).format(new Date());
}
function fillSelects(){
  const instOpts = institutions.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join("");
  $("#institutionFilter").innerHTML='<option value="">All institutions</option>'+instOpts;
  $("#issueInstitution").innerHTML='<option value="">Any institution</option>'+instOpts;
  const addInst = $('select[name="institution"]');
  addInst.innerHTML='<option value="">Select institution</option>'+instOpts;
  const catOpts = categories.map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join("");
  $("#categoryFilter").innerHTML='<option value="">All categories</option>'+catOpts;
  $('select[name="category"]').innerHTML='<option value="">Select category</option>'+catOpts;
  const types=[...new Set(resources.map(x=>x.type))].sort();
  $("#typeFilter").innerHTML='<option value="">All types</option>'+types.map(x=>`<option>${esc(x)}</option>`).join("");
}
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function card(r){
 const saved=favorites.has(r.id);
 return `<article class="resource-card"><div class="resource-icon">${icons[r.category]||"↗"}</div><div class="resource-content"><a class="resource-title" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.title)} ↗</a><p class="resource-desc">${esc(r.description)}</p><div class="resource-meta"><span class="pill">${esc(r.institution)}</span><span class="pill">${esc(r.category)}</span><span class="pill ${r.priority==="Core"?"core":""}">${esc(r.priority||"Reference")}</span><span class="pill">Verified ${esc(r.verified||"date not recorded")}</span></div></div><div class="resource-actions"><button class="icon-btn ${saved?"saved":""}" title="${saved?"Remove favorite":"Save favorite"}" data-fav="${esc(r.id)}">${saved?"★":"☆"}</button>${String(r.id).startsWith("user-")?`<button class="icon-btn" title="Delete user-added resource" data-delete="${esc(r.id)}">×</button>`:""}</div></article>`;
}
function bindCards(root=document){
 $$("[data-fav]",root).forEach(b=>b.onclick=()=>{const id=b.dataset.fav;favorites.has(id)?favorites.delete(id):favorites.add(id);localStorage.setItem("ssc-favorites",JSON.stringify([...favorites]));renderDashboard();renderLibrary();renderFavorites();});
 $$("[data-delete]",root).forEach(b=>b.onclick=async()=>{if(!confirm("Delete this resource from your library?"))return;const res=await fetch("/api/resources/"+encodeURIComponent(b.dataset.delete),{method:"DELETE"});if(res.ok){resources=resources.filter(x=>x.id!==b.dataset.delete);renderAll();showToast("Resource deleted.");}else showToast("Could not delete this resource.");});
}
function renderDashboard(){
 const used=["Academic Catalogs","Academic Policies","Graduation & Credentials","Religion & Institute","Transfer Credits","Student Services","Financial Services","Contacts & Departments"];
 $("#categoryGrid").innerHTML=used.map(c=>`<button class="category-card" data-cat="${esc(c)}"><span class="cat-icon">${icons[c]}</span><strong>${esc(c)}</strong><small>${esc(categoryDescriptions[c])}</small></button>`).join("");
 $$("[data-cat]").forEach(b=>b.onclick=()=>{showView("resources");$("#categoryFilter").value=b.dataset.cat;renderLibrary();});
 $("#coreList").innerHTML=resources.filter(r=>r.priority==="Core").slice(0,5).map(card).join("");
 bindCards($("#coreList"));
}
function renderLibrary(){
 const q=$("#librarySearch").value.toLowerCase().trim(), inst=$("#institutionFilter").value, cat=$("#categoryFilter").value, type=$("#typeFilter").value;
 const filtered=resources.filter(r=>(!q||[r.title,r.description,r.institution,r.category,r.type,...(r.tags||[])].join(" ").toLowerCase().includes(q))&&(!inst||r.institution===inst)&&(!cat||r.category===cat)&&(!type||r.type===type));
 $("#resultCount").textContent=`${filtered.length} resource${filtered.length===1?"":"s"}`;
 $("#libraryList").innerHTML=filtered.length?filtered.map(card).join(""):'<div class="empty">No matching resources. Try another keyword or filter.</div>';
 bindCards($("#libraryList"));
}
function renderFavorites(){
 const list=resources.filter(r=>favorites.has(r.id));
 $("#favoritesList").innerHTML=list.length?list.map(card).join(""):'<div class="empty">No favorites yet. Select the star on a resource to save it here.</div>';
 bindCards($("#favoritesList"));
}
function renderAll(){ $("#sideCount").textContent=resources.length; fillSelects(); renderDashboard();renderLibrary();renderFavorites();}
function showView(view){
 ["dashboard","resources","favorites","issuefinder","add"].forEach(v=>$("#"+v+"View").classList.toggle("hidden",v!==view));
 $$(".nav[data-view]").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
 $("#crumbCurrent").textContent=({dashboard:"Overview",resources:"Resource library",favorites:"Favorites",issuefinder:"Issue finder",add:"Add a resource"})[view];
 $("#sidebar").classList.remove("open");
 if(view==="favorites")renderFavorites();
 if(view==="resources")renderLibrary();
}
function showToast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600);}
function search(q){showView("resources");$("#librarySearch").value=q;$("#institutionFilter").value="";$("#categoryFilter").value="";$("#typeFilter").value="";renderLibrary();}
function issueSearch(){
 const q=$("#issueInput").value.toLowerCase().trim(), inst=$("#issueInstitution").value;
 if(!q){showToast("Enter a student concern or keywords first.");return;}
 const words=q.split(/[^a-z0-9]+/).filter(w=>w.length>2);
 const ranked=resources.filter(r=>!inst||r.institution===inst).map(r=>{
  const hay=[r.title,r.description,r.category,r.institution,...(r.tags||[])].join(" ").toLowerCase();
  return {...r,score:words.reduce((n,w)=>n+(hay.includes(w)?1:0),0)};
 }).filter(r=>r.score>0).sort((a,b)=>b.score-a.score);
 $("#issueResults").innerHTML=`<div class="results-meta"><span>${ranked.length} potentially relevant references</span><span>Keyword matching only</span></div><div class="resource-list">${ranked.length?ranked.slice(0,12).map(card).join(""):'<div class="empty">No keyword matches. Try broader terms such as “religion”, “transfer”, “graduation”, or “catalog year”.</div>'}</div>`;
 bindCards($("#issueResults"));
}
$$("[data-view]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
$$("[data-filter-inst]").forEach(b=>b.addEventListener("click",()=>{showView("resources");$("#institutionFilter").value=b.dataset.filterInst;renderLibrary();}));
$$("[data-open]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.open)));
$("#globalSearch").addEventListener("keydown",e=>{if(e.key==="Enter")search(e.target.value)});
$("#librarySearch").addEventListener("input",renderLibrary);
["institutionFilter","categoryFilter","typeFilter"].forEach(id=>$("#"+id).addEventListener("change",renderLibrary));
$$("[data-query]").forEach(b=>b.onclick=()=>search(b.dataset.query));
$("#findIssue").onclick=issueSearch;
$("#menuBtn").onclick=()=>$("#sidebar").classList.toggle("open");
$("#addForm").addEventListener("submit",async e=>{
 e.preventDefault();const f=new FormData(e.target);
 const body={title:f.get("title"),institution:f.get("institution"),category:f.get("category"),type:f.get("type"),url:f.get("url"),description:f.get("description"),tags:String(f.get("tags")||"").split(",").map(x=>x.trim()).filter(Boolean)};
 try{
  const r=await fetch("/api/resources",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
  const data=await r.json();if(!r.ok)throw new Error(data.error||"Unable to save resource.");
  resources.unshift(data);renderAll();e.target.reset();$("#formMessage").textContent="Resource saved to your private library.";showToast("Resource added."); 
 }catch(err){$("#formMessage").textContent=err.message+" Make sure you are signed in and the server is running.";}
});
load();
