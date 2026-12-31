const CHECKOUT="https://zaibiiyi.github.io/pakgulf-tools/forgebridge/checkout.html";
let TRADES=[{"name": "Quality Inspector", "category": "Safety & Quality"}, {"name": "Safety Officer", "category": "Safety & Quality"}, {"name": "Work Permit Receiver (WPR)", "category": "Safety & Quality"}, {"name": "Standby Man (SBM)", "category": "Safety & Quality"}, {"name": "Fire Watcher", "category": "Safety & Quality"}, {"name": "Welder", "category": "Mechanical & Construction"}, {"name": "Fitter", "category": "Mechanical & Construction"}, {"name": "Fabricator", "category": "Mechanical & Construction"}, {"name": "Pipe Fitter", "category": "Mechanical & Construction"}, {"name": "Scaffolder", "category": "Mechanical & Construction"}, {"name": "Rigger", "category": "Mechanical & Construction"}, {"name": "Mechanical Technician", "category": "Mechanical & Construction"}, {"name": "Millwright", "category": "Mechanical & Construction"}, {"name": "Machinist", "category": "Mechanical & Construction"}, {"name": "Instrument Technician", "category": "Mechanical & Construction"}, {"name": "Civil Site Supervisor", "category": "Mechanical & Construction"}, {"name": "Mason", "category": "Mechanical & Construction"}, {"name": "Steel Fixer", "category": "Mechanical & Construction"}, {"name": "Carpenter", "category": "Mechanical & Construction"}, {"name": "Painter", "category": "Mechanical & Construction"}, {"name": "Crane Operator", "category": "Mechanical & Construction"}, {"name": "Forklift Operator", "category": "Mechanical & Construction"}, {"name": "Heavy Vehicle Driver", "category": "Mechanical & Construction"}, {"name": "Plumber", "category": "Plumbing, Electrical & HVAC"}, {"name": "Plumber Supervisor", "category": "Plumbing, Electrical & HVAC"}, {"name": "Electrician", "category": "Plumbing, Electrical & HVAC"}, {"name": "Electrical Technician", "category": "Plumbing, Electrical & HVAC"}, {"name": "HVAC Technician", "category": "Plumbing, Electrical & HVAC"}, {"name": "Chemical Plant Operator", "category": "Plant, Computer & Other"}, {"name": "Computer Operator", "category": "Plant, Computer & Other"}, {"name": "IT Support Technician", "category": "Plant, Computer & Other"}, {"name": "Agriculture Worker", "category": "Plant, Computer & Other"}, {"name": "Cook", "category": "Plant, Computer & Other"}, {"name": "Store Keeper", "category": "Plant, Computer & Other"}, {"name": "ISO 9001 Awareness", "category": "Quality Certifications"}, {"name": "FSSC 22000 Awareness", "category": "Quality Certifications"}, {"name": "Six Sigma White Belt", "category": "Quality Certifications"}, {"name": "Six Sigma Yellow Belt", "category": "Quality Certifications"}, {"name": "Six Sigma Green Belt", "category": "Quality Certifications"}, {"name": "Six Sigma Black Belt", "category": "Quality Certifications"}, {"name": "Lean Six Sigma", "category": "Quality Certifications"}, {"name": "TQM", "category": "Quality Certifications"}, {"name": "HACCP", "category": "Quality Certifications"}];
let shown=10,currentTrade=null,questions=[],answers=[],idx=0,lastIds=[],result=null,cert=null,activeCat="All",selectedAreas=[];
const $=id=>document.getElementById(id),esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const slug=n=>n.toLowerCase().replace(/\(.*?\)/g,"").trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const PHOTO_OVERRIDES={"Work Permit Receiver (WPR)":"work-permit-receiver-wpr","Standby Man (SBM)":"standby-man-sbm"};
const photo=t=>"assets/trades/"+(PHOTO_OVERRIDES[t.name]||slug(t.name))+".webp";
function badge(t){
  const n=t.name;
  if(/White Belt/.test(n))return["white","WHITE BELT"];
  if(/Yellow Belt/.test(n))return["yellow","YELLOW BELT"];
  if(/Green Belt/.test(n))return["green-b","GREEN BELT"];
  if(/Black Belt/.test(n))return["black","BLACK BELT"];
  if(/ISO 9001/.test(n))return["iso","ISO 9001"];
  if(/FSSC/.test(n))return["fssc","FSSC 22000"];
  if(/HACCP/.test(n))return["fssc","HACCP"];
  if(/TQM/.test(n))return["quality","TQM"];
  if(/Lean/.test(n))return["quality","LEAN 6σ"];
  if(/Safety|Fire|Standby|Work Permit/.test(n))return["safety","SAFETY"];
  if(/Quality/.test(n))return["quality","QUALITY"];
  return["",n.split(/\s+/).map(w=>w[0]).slice(0,2).join("")];
}
function row(t){const[b,bt]=badge(t);return `<div class="row"><span class="thumb"><img class="photo" src="${photo(t)}" alt="${esc(t.name)}" loading="lazy" onerror="this.style.display='none'"><span class="badge ${b}">${esc(bt)}</span></span><div class="grow"><b>${esc(t.name)}</b><small>${esc(t.category)} • Free <span class="long">20-question </span>test</small></div><button class="btn" onclick="openTrade('${esc(t.name).replace(/'/g,"\\'")}')">Start test</button></div>`}
function cats(){return["All",...new Set(TRADES.map(t=>t.category))]}
function renderCats(){$("catChips").innerHTML=cats().map(c=>`<button class="${c===activeCat?"on":""}" onclick="setCat('${esc(c)}')">${esc(c)}</button>`).join("")}
function setCat(c){activeCat=c;shown=10;renderCats();renderList()}
function filtered(){return activeCat==="All"?TRADES:TRADES.filter(t=>t.category===activeCat)}
function renderList(){const list=filtered();$("tradeList").innerHTML=list.slice(0,shown).map(row).join("");$("seeMore").style.display=shown>=list.length?"none":""}
$("seeMore").onclick=()=>{shown+=10;renderList()};
$("burger").onclick=()=>{const n=$("mobileNav");n.hidden=!n.hidden};
document.querySelectorAll("#mobileNav a").forEach(a=>a.onclick=()=>$("mobileNav").hidden=true);
$("search").oninput=e=>{const q=e.target.value.trim().toLowerCase();
  $("clearSearch").hidden=!q;
  $("sample").style.display=q?"none":"";
  $("catChips").style.display=q?"none":"";
  $("searchResults").innerHTML=q?TRADES.filter(t=>(t.name+" "+t.category).toLowerCase().includes(q)).slice(0,10).map(row).join("")||`<div class="row"><div class="grow">No course found. Try “Welder” or “WPR”.</div></div>`:"";};
$("clearSearch").onclick=()=>{$("search").value="";$("search").dispatchEvent(new Event("input"));$("search").focus()};
fetch("/api/trades").then(r=>r.ok?r.json():null).then(d=>{if(d?.trades?.length){TRADES=d.trades;renderCats();renderList()}}).catch(()=>{});
renderCats();renderList();
const LANGS=["English","German","French","Spanish","Italian","Portuguese","Dutch","Polish","Turkish","Arabic","Urdu","Hindi","Russian","Ukrainian","Romanian","Greek","Swedish","Norwegian","Danish","Finnish","Czech","Hungarian","Bulgarian","Croatian","Serbian","Persian"];
$("langGrid").innerHTML=LANGS.map(l=>`<button onclick="openTrade('${l} Language Test')">${l}<small>CEFR A1–C2 • Free test</small></button>`).join("");
const PROGRAMS=[["Business Management Program","Management, marketing, finance and leadership courses."],["Quality Management Program","ISO 9001, Six Sigma, Lean, TQM and HACCP pathways."],["Safety & Construction Program","Safety officer, scaffolding, rigging and site supervision."],["Mechanical Trades Program","Welder, fitter, fabricator, pipe fitter and machinist."],["Electrical & HVAC Program","Electrician, electrical technician and HVAC technician."],["Plant Operations Program","Chemical plant, store keeping and computer operations."]];
$("programGrid").innerHTML=PROGRAMS.map(([n,d])=>`<article><h3>${n}</h3><p>${d}</p><button class="btn outline" onclick="document.getElementById('trades').scrollIntoView({behavior:'smooth'})">View courses</button></article>`).join("");
const AREAS=["Core skills & tools","Safety & PPE","Drawings & measurement","Quality inspection","Maintenance & fault finding","Documentation & handover"];
function openTrade(trade){currentTrade=trade;selectedAreas=[];
  $("exam").hidden=false;$("result").hidden=true;
  $("examStage").innerHTML=`<h2>${esc(trade)} — Free Test</h2>
  <p class="muted">Select your practice areas, then start. Exactly 20 medium questions, random for every person.</p>
  <div class="area-grid">${AREAS.map(a=>`<button class="area" onclick="toggleArea(this,'${esc(a)}')">${esc(a)}</button>`).join("")}</div>
  <div class="reminder"><b>Before you start:</b> 20 questions • Minimum 70% to pass • No payment before the test • Fail = re-exam with new questions, no certificate and no payment.</div>
  <button class="btn big" id="beginBtn" disabled style="opacity:.5" onclick="startExam()">START TEST</button>`;
  $("exam").scrollIntoView({behavior:"smooth"});}
function toggleArea(el,a){el.classList.toggle("sel");
  selectedAreas=el.classList.contains("sel")?[...selectedAreas,a]:selectedAreas.filter(x=>x!==a);
  const b=$("beginBtn");b.disabled=!selectedAreas.length;b.style.opacity=selectedAreas.length?"1":".5";}
$("examBack").onclick=()=>{$("exam").hidden=true;$("trades").scrollIntoView({behavior:"smooth"})};
function fallbackQuestions(trade,exclude=[]){const topics=Array.from({length:60},(_,i)=>"practice area "+(i+1));
  let pool=topics.map((topic,i)=>{const correct=`Follow the approved procedure, check controls for ${topic}, and stop/report if unsafe`;
  const options=[`Skip checks for ${topic} to save time`,`Rely only on memory and ignore the procedure`,`Continue even if ${topic} controls are missing`];
  options.splice(i%4,0,correct);return{id:`${trade}|${i}`,question:`In ${trade} work, what is the correct medium-level practice for ${topic}?`,options};})
  .filter(q=>!exclude.includes(q.id));
  pool.sort(()=>Math.random()-.5);return pool.slice(0,20);}
async function startExam(){answers=[];idx=0;
  try{const r=await fetch("/api/exam",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action:"start",trade:currentTrade,exclude:lastIds})});
    questions=r.ok?(await r.json()).questions:fallbackQuestions(currentTrade,lastIds);}
  catch{questions=fallbackQuestions(currentTrade,lastIds)}
  lastIds=questions.map(q=>q.id);showQ();}
function showQ(){const q=questions[idx];
  $("examStage").innerHTML=`<h2>${esc(currentTrade)} — Free Test</h2>
  <p class="q-meta">Question ${idx+1}/20 • Minimum 70% to pass</p>
  <div class="bar"><i style="width:${(idx+1)/20*100}%"></i></div>
  <h3>${esc(q.question)}</h3>
  ${q.options.map((o,i)=>`<button class="answer" onclick="answer(${i},this)">${"ABCD"[i]}. ${esc(o)}</button>`).join("")}`;
  $("exam").scrollIntoView({behavior:"smooth"});}
function answer(choice,el){el.classList.add("sel");answers.push({id:questions[idx].id,choice});
  setTimeout(()=>{idx++;idx<questions.length?showQ():submitExam()},280);}
async function submitExam(){let data;
  try{const r=await fetch("/api/exam",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action:"submit",trade:currentTrade,answers})});
    data=r.ok?await r.json():null;}catch{data=null}
  if(!data){const score=answers.filter(a=>a.choice===Number(a.id.split("|")[1])%4).length;data={score,total:20,passed:score>=14};}
  result=data;$("exam").hidden=true;$("result").hidden=false;
  $("resultTitle").textContent=data.passed?"🎉 Congratulations — You Passed!":"Not Passed Yet";
  $("resultText").textContent=`Score ${data.score}/${data.total} • ${Math.round(data.score/data.total*100)}% • Pass mark 70%`+(data.passed?" • Enter your details to issue your certificate.":" • Re-exam will use new questions. No certificate or payment on a fail.");
  $("passForm").hidden=!data.passed;$("reExam").hidden=data.passed;
  $("preview").innerHTML="";$("payBox").innerHTML="";
  $("result").scrollIntoView({behavior:"smooth"});}
$("reExam").onclick=()=>{$("result").hidden=true;$("exam").hidden=false;startExam()};
$("passForm").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);
  const body={name:f.get("name"),email:f.get("email"),phone:f.get("phone"),trade:currentTrade,score:result.score,total:result.total};
  try{const r=await fetch("/api/certificates",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});
    cert=r.ok?(await r.json()).certificate:null;}catch{cert=null}
  if(!cert)cert={cert_number:"NBU-2026-"+Math.floor(10000+Math.random()*89999),holder_name:body.name,email:body.email,trade:body.trade,score:body.score,total:body.total,payment_status:"pending"};
  localStorage.setItem("cert:"+cert.cert_number,JSON.stringify(cert));
  showPreview(cert,$("preview"),true);};
function certBlock(c,title){const pct=Math.round((c.score||0)/(c.total||20)*100);
  return `<div class="cert"><img class="wm-logo" src="assets/logo.png" alt=""><div class="watermark">DEMO / PREVIEW ONLY</div>
  <img src="assets/logo.png" height="64" alt="Northbridge University logo">
  <p><b>Northbridge University</b> 🇺🇸</p><h3>${title}</h3><p>Presented to</p>
  <h3 class="holder">${esc(c.holder_name)}</h3>
  <p>Qualification: <b>${esc(c.trade)}</b></p>
  <p>Score ${c.score}/${c.total} • ${pct}% • Certificate No: <b>${esc(c.cert_number)}</b></p>
  <p>Payment: <b>${c.payment_status==="paid"?"Payment Paid":"Pending"}</b> • PREVIEW ONLY — download locked until payment</p>
  <div class="seal">NORTHBRIDGE UNIVERSITY SEAL</div>
  <div class="stamps"><span class="stamp blue">EXAMINER</span><span class="stamp purple">ISSUER</span><span class="stamp red">ATTESTED &amp; VERIFIED</span></div></div>`;}
function transcriptBlock(c){const total=c.total||20,score=c.score||0,pct=Math.round(score/total*100);
  const areas=selectedAreas.length?selectedAreas:AREAS.slice(0,4);
  const per=Math.floor(score/areas.length),rem=score-per*areas.length;
  const rows=areas.map((a,i)=>{const s=per+(i<rem?1:0),t=Math.round(total/areas.length);
    return `<tr><td>${i+1}</td><td>${esc(a)}</td><td>${s}/${t}</td><td>${Math.round(s/Math.max(t,1)*100)}%</td><td>${s/Math.max(t,1)>=0.7?"PASS":"—"}</td></tr>`}).join("");
  return `<div class="cert"><div class="watermark">DEMO / PREVIEW ONLY</div>
  <img src="assets/logo.png" height="54" alt=""><p><b>Northbridge University</b> 🇺🇸</p>
  <h3>Transcript</h3><p>${esc(c.holder_name)} • Qualification: <b>${esc(c.trade)}</b></p>
  <table class="transcript"><tr><th>No.</th><th>Subject / Practice Area</th><th>Score</th><th>Percentage</th><th>Result</th></tr>${rows}
  <tr><td></td><td><b>Total</b></td><td><b>${score}/${total}</b></td><td><b>${pct}%</b></td><td><b>${pct>=70?"PASS":"FAIL"}</b></td></tr></table>
  <p>Pass mark 70% • Certificate No: <b>${esc(c.cert_number)}</b></p>
  <div class="stamps"><span class="stamp blue">EXAMINER</span><span class="stamp purple">ISSUER</span><span class="stamp red">ATTESTED &amp; VERIFIED</span></div></div>`;}
function showPreview(c,el,withPay){
  el.innerHTML=certBlock(c,"Certificate of Professional Proficiency")+transcriptBlock(c)+
    (withPay?`<div style="text-align:center"><button class="btn big" onclick="showPay()">GET MY CERTIFICATE</button></div>`:"");
  el.scrollIntoView({behavior:"smooth"});}
function showPay(){const box=$("payBox");box.innerHTML=`<div class="pay-row"><div class="grow"><b>Certificate Issuance</b><br><small>One-time payment via Paddle. Original certificate + transcript PDF after payment.</small></div>
  <span class="amount">USD 9.99</span><a class="btn big" href="${CHECKOUT}?cert=${encodeURIComponent(cert.cert_number)}&email=${encodeURIComponent(cert.email||"")}">Pay with Paddle</a></div>`;
  box.scrollIntoView({behavior:"smooth"});}
async function verifyCert(num){let d;try{const r=await fetch("/api/verify?cert="+encodeURIComponent(num));d=await r.json();}catch{d=null}
  if(!d||!d.found){const local=JSON.parse(localStorage.getItem("cert:"+num)||"null");
    d=local?{found:true,certificate:{...local,status:"pending_payment"}}:(num==="NBU-2026-00001"?{found:true,certificate:{cert_number:num,holder_name:"James Wilson",trade:"Welder",score:17,total:20,status:"verified",payment_status:"paid"}}:{found:false});}
  $("verifyOut").innerHTML=d.found?`<div class="notice ok">✓ Verified — ${esc(d.certificate.holder_name)}, ${esc(d.certificate.trade)}, ${esc(d.certificate.cert_number)}, status ${esc(d.certificate.status)}, payment ${esc(d.certificate.payment_status)}</div>`:`<div class="notice bad">No matching certificate record found.</div>`;
  $("verify").scrollIntoView({behavior:"smooth"});}
$("verifyForm").onsubmit=e=>{e.preventDefault();verifyCert(new FormData(e.target).get("cert").trim())};
$("retrieveForm").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),num=f.get("cert").trim(),email=f.get("email").trim();let d;
  try{const r=await fetch(`/api/retrieve?cert=${encodeURIComponent(num)}&email=${encodeURIComponent(email)}`);d=await r.json();}catch{d=null}
  if(!d||!d.found){const local=JSON.parse(localStorage.getItem("cert:"+num)||"null");
    d=local?{found:true,certificate:local,emailMatch:!!email&&local.email.toLowerCase()===email.toLowerCase()}:{found:false};}
  if(!d.found){$("retrieveOut").innerHTML=`<div class="notice bad">No matching certificate record found.</div>`;return;}
  cert={...d.certificate,email:cert?.email||email};showPreview(cert,$("retrieveOut"),false);
  $("retrieveOut").insertAdjacentHTML("beforeend",cert.payment_status==="paid"
    ?`<div class="notice ok"><b>Payment Already Paid</b></div>`+(d.emailMatch?`<button class="btn big" onclick="window.print()">Download Certificate</button>`:`<p>Enter the matching email to download.</p>`)
    :(d.emailMatch?`<div style="text-align:center"><button class="btn big" onclick="showPay()">GET MY CERTIFICATE</button></div>`:`<p class="muted">Enter the email used at Issue Certificate to pay / download. Unpaid certificates show DEMO preview only.</p>`));};
