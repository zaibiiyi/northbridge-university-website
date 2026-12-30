const CHECKOUT="https://zaibiiyi.github.io/pakgulf-tools/forgebridge/checkout.html";
let TRADES=[{"name": "Quality Inspector", "category": "Safety & Quality"}, {"name": "Safety Officer", "category": "Safety & Quality"}, {"name": "Work Permit Receiver (WPR)", "category": "Safety & Quality"}, {"name": "Standby Man (SBM)", "category": "Safety & Quality"}, {"name": "Fire Watcher", "category": "Safety & Quality"}, {"name": "Welder", "category": "Mechanical & Construction"}, {"name": "Fitter", "category": "Mechanical & Construction"}, {"name": "Fabricator", "category": "Mechanical & Construction"}, {"name": "Pipe Fitter", "category": "Mechanical & Construction"}, {"name": "Scaffolder", "category": "Mechanical & Construction"}, {"name": "Rigger", "category": "Mechanical & Construction"}, {"name": "Mechanical Technician", "category": "Mechanical & Construction"}, {"name": "Millwright", "category": "Mechanical & Construction"}, {"name": "Machinist", "category": "Mechanical & Construction"}, {"name": "Instrument Technician", "category": "Mechanical & Construction"}, {"name": "Civil Site Supervisor", "category": "Mechanical & Construction"}, {"name": "Mason", "category": "Mechanical & Construction"}, {"name": "Steel Fixer", "category": "Mechanical & Construction"}, {"name": "Carpenter", "category": "Mechanical & Construction"}, {"name": "Painter", "category": "Mechanical & Construction"}, {"name": "Crane Operator", "category": "Mechanical & Construction"}, {"name": "Forklift Operator", "category": "Mechanical & Construction"}, {"name": "Heavy Vehicle Driver", "category": "Mechanical & Construction"}, {"name": "Plumber", "category": "Plumbing, Electrical & HVAC"}, {"name": "Plumber Supervisor", "category": "Plumbing, Electrical & HVAC"}, {"name": "Electrician", "category": "Plumbing, Electrical & HVAC"}, {"name": "Electrical Technician", "category": "Plumbing, Electrical & HVAC"}, {"name": "HVAC Technician", "category": "Plumbing, Electrical & HVAC"}, {"name": "Chemical Plant Operator", "category": "Plant, Computer & Other"}, {"name": "Computer Operator", "category": "Plant, Computer & Other"}, {"name": "IT Support Technician", "category": "Plant, Computer & Other"}, {"name": "Agriculture Worker", "category": "Plant, Computer & Other"}, {"name": "Cook", "category": "Plant, Computer & Other"}, {"name": "Store Keeper", "category": "Plant, Computer & Other"}, {"name": "ISO 9001 Awareness", "category": "Quality Certifications"}, {"name": "FSSC 22000 Awareness", "category": "Quality Certifications"}, {"name": "Six Sigma White Belt", "category": "Quality Certifications"}, {"name": "Six Sigma Yellow Belt", "category": "Quality Certifications"}, {"name": "Six Sigma Green Belt", "category": "Quality Certifications"}, {"name": "Six Sigma Black Belt", "category": "Quality Certifications"}, {"name": "Lean Six Sigma", "category": "Quality Certifications"}, {"name": "TQM", "category": "Quality Certifications"}, {"name": "HACCP", "category": "Quality Certifications"}],shown=10,currentTrade=null,questions=[],answers=[],idx=0,lastIds=[],result=null,cert=null;
const $=id=>document.getElementById(id),esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function row(t){return `<div class="row"><div class="badge">${esc(t.name.split(/\s+/).map(w=>w[0]).slice(0,2).join(""))}</div><div class="grow"><b>${esc(t.name)}</b><br><small>${esc(t.category)} • Free 20-question test</small></div><button class="btn" onclick="startExam('${esc(t.name).replace(/'/g,"\\'")}')">Start test</button></div>`}
function renderList(){$("tradeList").innerHTML=TRADES.slice(0,shown).map(row).join("");$("seeMore").style.display=shown>=TRADES.length?"none":"";}
$("seeMore").onclick=()=>{shown+=10;renderList()};
$("search").oninput=e=>{const q=e.target.value.trim().toLowerCase();
 $("sample").style.display=q?"none":"";
 $("searchResults").innerHTML=q?TRADES.filter(t=>t.name.toLowerCase().includes(q)).slice(0,10).map(row).join(""):"";};
fetch("/api/trades").then(r=>r.ok?r.json():null).then(d=>{if(d?.trades?.length){TRADES=d.trades;renderList()}}).catch(()=>{});
renderList();
// Offline/static fallback question generator (mirrors functions/_lib.js ids)
function fallbackQuestions(trade,exclude=[]){const topics=Array.from({length:60},(_,i)=>"practice area "+(i+1));
 let pool=topics.map((topic,i)=>{const correct=`Follow the approved procedure, check controls for ${topic}, and stop/report if unsafe`;
 const options=[`Skip checks for ${topic} to save time`,`Rely only on memory and ignore the procedure`,`Continue even if ${topic} controls are missing`];
 options.splice(i%4,0,correct);return{id:`${trade}|${i}`,question:`In ${trade} work, what is the correct medium-level practice for ${topic}?`,options};})
 .filter(q=>!exclude.includes(q.id));
 pool.sort(()=>Math.random()-.5);return pool.slice(0,20);}
async function startExam(trade){currentTrade=trade;answers=[];idx=0;
 try{const r=await fetch("/api/exam",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action:"start",trade,exclude:lastIds})});
  questions=r.ok?(await r.json()).questions:fallbackQuestions(trade,lastIds);}
 catch{questions=fallbackQuestions(trade,lastIds)}
 lastIds=questions.map(q=>q.id);$("exam").hidden=false;$("result").hidden=true;
 $("examTitle").textContent=trade+" — Free Test";showQ();$("exam").scrollIntoView({behavior:"smooth"});}
function showQ(){const q=questions[idx];$("examMeta").textContent=`Question ${idx+1}/20 • Minimum 70% to pass`;
 $("progress").style.width=((idx+1)/20*100)+"%";
 $("questionBox").innerHTML=`<h3>${esc(q.question)}</h3>`+q.options.map((o,i)=>`<button class="answer" onclick="answer(${i},this)">${"ABCD"[i]}. ${esc(o)}</button>`).join("");}
function answer(choice,el){el.classList.add("sel");answers.push({id:questions[idx].id,choice});
 setTimeout(()=>{idx++;idx<questions.length?showQ():submitExam()},250);}
async function submitExam(){let data;
 try{const r=await fetch("/api/exam",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action:"submit",trade:currentTrade,answers})});
  data=r.ok?await r.json():null;}catch{data=null}
 if(!data){const score=answers.filter(a=>a.choice===Number(a.id.split("|")[1])%4).length;data={score,total:20,passed:score>=14};}
 result=data;$("exam").hidden=true;$("result").hidden=false;
 $("resultTitle").textContent=data.passed?"Congratulations — You Passed!":"Not Passed Yet";
 $("resultText").textContent=`Score ${data.score}/${data.total} • Pass mark 70%`+(data.passed?"":" • Re-exam will use new questions. No certificate or payment on a fail.");
 $("passForm").hidden=!data.passed;$("reExam").hidden=data.passed;$("preview").innerHTML="";$("payBox").innerHTML="";
 $("result").scrollIntoView({behavior:"smooth"});}
$("reExam").onclick=()=>startExam(currentTrade);
$("passForm").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);
 const body={name:f.get("name"),email:f.get("email"),phone:f.get("phone"),trade:currentTrade,score:result.score,total:result.total};
 try{const r=await fetch("/api/certificates",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});
  cert=r.ok?(await r.json()).certificate:null;}catch{cert=null}
 if(!cert)cert={cert_number:"NBU-2026-"+Math.floor(10000+Math.random()*89999),holder_name:body.name,email:body.email,trade:body.trade,score:body.score,total:body.total,payment_status:"pending"};
 localStorage.setItem("cert:"+cert.cert_number,JSON.stringify(cert));
 showPreview(cert,$("preview"),true);};
function showPreview(c,el,withPay){el.innerHTML=`<div class="cert"><div class="watermark">DEMO / PREVIEW ONLY</div>
 <img src="assets/logo.png" height="60" alt=""><h3>Certificate of Professional Proficiency</h3>
 <p>Presented to</p><h3>${esc(c.holder_name)}</h3><p>${esc(c.trade)} • Score ${c.score}/${c.total}</p>
 <p>Certificate No: <b>${esc(c.cert_number)}</b> • Payment: ${c.payment_status==="paid"?"Payment Paid":"Pending"}</p>
 <div class="stamps"><span class="blue">EXAMINER</span><span class="purple">ISSUER</span><span class="red">ATTESTED &amp; VERIFIED</span></div>
 <p>Download locked until payment. DEMO / PREVIEW ONLY</p></div>`+
 (withPay?`<button class="btn" onclick="showPay()">GET MY CERTIFICATE</button>`:"");
 el.scrollIntoView({behavior:"smooth"});}
function showPay(){$("payBox").innerHTML=`<div class="row"><div class="grow"><b>Certificate Issuance</b><br><small>One-time payment via Paddle</small></div>
 <b>USD 9.99</b><a class="btn" href="${CHECKOUT}?cert=${encodeURIComponent(cert.cert_number)}&email=${encodeURIComponent(cert.email)}">Pay with Paddle</a></div>`;}
async function verifyCert(num){let d;try{const r=await fetch("/api/verify?cert="+encodeURIComponent(num));d=await r.json();}catch{d=null}
 if(!d||!d.found){const local=JSON.parse(localStorage.getItem("cert:"+num)||"null");
  d=local?{found:true,certificate:{...local,status:"pending_payment"}}:(num==="NBU-2026-00001"?{found:true,certificate:{cert_number:num,holder_name:"James Wilson",trade:"Welder",score:17,total:20,status:"verified",payment_status:"paid"}}:{found:false});}
 $("verifyOut").innerHTML=d.found?`<p><b>Verified</b> — ${esc(d.certificate.holder_name)}, ${esc(d.certificate.trade)}, ${esc(d.certificate.cert_number)}, status ${esc(d.certificate.status)}, payment ${esc(d.certificate.payment_status)}</p>`:`<p>No matching certificate record found.</p>`;
 $("verify").scrollIntoView({behavior:"smooth"});}
$("verifyForm").onsubmit=e=>{e.preventDefault();verifyCert(new FormData(e.target).get("cert").trim())};
$("retrieveForm").onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),num=f.get("cert").trim(),email=f.get("email").trim();let d;
 try{const r=await fetch(`/api/retrieve?cert=${encodeURIComponent(num)}&email=${encodeURIComponent(email)}`);d=await r.json();}catch{d=null}
 if(!d||!d.found){const local=JSON.parse(localStorage.getItem("cert:"+num)||"null");
  d=local?{found:true,certificate:local,emailMatch:local.email.toLowerCase()===email.toLowerCase()}:{found:false};}
 if(!d.found){$("retrieveOut").innerHTML="<p>No matching certificate record found.</p>";return;}
 cert=d.certificate;showPreview(cert,$("retrieveOut"),false);
 $("retrieveOut").insertAdjacentHTML("beforeend",cert.payment_status==="paid"
  ?`<p><b>Payment Already Paid</b></p>`+(d.emailMatch?`<button class="btn" onclick="window.print()">Download Certificate</button>`:`<p>Enter matching email to download.</p>`)
  :(d.emailMatch?`<button class="btn" onclick="showPay()">GET MY CERTIFICATE</button><div id="payBox"></div>`:`<p>Enter the email used at Issue Certificate to pay/download.</p>`));};
