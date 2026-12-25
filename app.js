const $=s=>document.querySelector(s), view=$("#view");
const esc=s=>s.replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const flag=c=>`<img class="flag" src="https://flagcdn.com/w40/${c}.png" alt="">`;
const band=s=>s<34?["Low","green"]:s<67?["Moderate","amber"]:["Elevated","red"];
const PAY={yes:["✓ Paying","green"],no:["✕ Not paying","red"],nv:["? Not verified","mute"]};
const fresh=()=>({q:"",risk:"all",pay:"all",life:"active",cc:"all",sort:"new",n:9});
let F=fresh(), world;
const NAV=[["directory","▦","Public Directory"],["scenarios","↺","Illustrative Scenarios"],["rate","⚖","How We Rate"],["join","⇥","Join / Log in"]];
function modal(h){$("#modal div").innerHTML=h;$("#modal").showModal()}

const matches=()=>COMPANIES.filter(c=>
  (F.life=="all"||c.collapsed==(F.life=="collapsed"))&&(F.risk=="all"||band(c.score)[0]==F.risk)&&
  (F.pay=="all"||c.pay==F.pay)&&(F.cc=="all"||c.cc==F.cc)&&
  (c.name+c.owner+PLACES[c.cc][0]).toLowerCase().includes(F.q.toLowerCase()))
  .sort((a,b)=>F.sort=="risk"?b.score-a.score:F.sort=="name"?a.name.localeCompare(b.name):a.id-b.id);
const chips=(key,list)=>`<div class="row left">${list.map(([v,t])=>`<button class="btn chip ${F[key]==v?"on":""}" data-k="${key}" data-v="${v}">${t}</button>`).join("")}</div>`;
const stat=a=>`<div class="stats">${a.map(([k,v,c=""])=>`<div><small>${k}</small><b class="${c}">${v}</b></div>`).join("")}</div>`;
const count=(a,b)=>a.filter(c=>band(c.score)[0]==b).length;
const countries=a=>new Set(a.map(c=>c.cc)).size;

function card(c){const [b,col]=band(c.score);return `<article class="panel co">
<div class="row left"><div class="av">${c.name.slice(0,2).toUpperCase()}</div><div><h3>${c.name}</h3><span class="mute">⚲ ${flag(c.cc)} ${PLACES[c.cc][0]}</span></div></div><hr>
<div class="row left"><div class="ring" style="--p:${c.score};--c:var(--${col})"><i>${c.score}</i></div><div><small>Risk assessment</small><br><span class="pill ${col}">● ${b.toUpperCase()} RISK</span><br><span class="mute">Higher means greater assessed risk.</span></div></div><hr>
<p class="mute">This is an assessment from available records, not proof of safety or misconduct.</p>
<div class="row left"><span class="pill">${c.signals||"No"} warning signal(s)</span><span class="pill">+${c.age} age adjustment</span>${c.cats<8?'<span class="pill amber">Limited data</span>':""}</div>
<div class="boxes"><div><small>Lifecycle</small><b>${c.collapsed?"Collapsed":"Active"}</b></div><div><small>Categories</small><b>${c.cats}/8 rated</b></div><div><small>Pay check</small><b>${c.date.slice(0,8)}…</b></div></div>
<div><small>Recorded owner</small><h3>${c.owner}</h3></div>
<div><span class="pill ${PAY[c.pay][1]}">${PAY[c.pay][0].toUpperCase()}</span><br><small>Last checked ${c.date}</small></div><hr>
<div class="row"><small>Directory record</small><button class="btn lime" data-co="${c.id}">View profile ↗</button></div></article>`}

function results(){
  const m=matches();
  $("#count").textContent=`Showing ${m.length} of 81 total records.`;
  const by=Object.entries(Object.groupBy?Object.groupBy(m,c=>c.cc):m.reduce((o,c)=>((o[c.cc]||=[]).push(c),o),{})).sort((a,b)=>b[1].length-a[1].length);
  $("#gstats").innerHTML=stat([["Entities",m.length],["Countries",by.length],["Moderate",count(m,"Moderate"),"amber"],["Elevated",count(m,"Elevated"),"red"]]);
  $("#rank").innerHTML=by.map(([cc,a],i)=>{const avg=Math.round(a.reduce((s,c)=>s+c.score,0)/a.length);return `<button data-k="cc" data-v="${cc}"><span>${i+1}</span><span>${flag(cc)} <b>${PLACES[cc][0]}</b><br><small>${a.length} companies · Average ${avg}</small></span><span class="${band(avg)[1]}">● ${band(avg)[0]}</span></button>`}).join("");
  $("#cards").innerHTML=m.slice(0,F.n).map(card).join("")||"<p>No companies match. Change a filter or clear the search.</p>";
  $("#more").innerHTML=`<p class="mute">Showing ${Math.min(F.n,m.length)} of ${m.length} matching companies</p>${m.length>F.n?`<button class="btn lime" data-more>Load more (${Math.min(9,m.length-F.n)} more) →</button>`:""}`;
  draw(by);
}
function draw(by){
  const svg=d3.select("#map"), p=d3.geoEquirectangular().fitSize([720,380],{type:"Sphere"});
  svg.selectAll("*").remove();
  const names=new Set(by.map(([c])=>c=="us"?"United States of America":PLACES[c][0]));
  if(world)svg.selectAll("path").data(world).join("path").attr("d",d3.geoPath(p)).classed("hit",d=>names.has(d.properties.name));
  const g=svg.selectAll("g").data(by).join("g").attr("transform",([c])=>`translate(${p(PLACES[c].slice(1))})`).attr("data-k","cc").attr("data-v",d=>d[0]);
  g.append("circle").attr("r",d=>Math.min(12,6+d[1].length/2)).attr("fill",d=>d[1].some(c=>c.score>66)?"#ea6b7b":"#d9a441");
  g.append("text").text(d=>d[1].length).attr("text-anchor","middle").attr("dy",3).attr("font-size",9).attr("fill","#fff");
}

const PAGES={
directory(){const active=COMPANIES.filter(c=>!c.collapsed);return `
<div class="eyebrow">— Public company intelligence</div>
<div class="hero"><div><h1>Check an investment company before you commit.</h1><p class="mute">Search 81 company records across ${countries(COMPANIES)} jurisdictions. See risk, reported payment status, evidence dates and what is still missing — before you decide. <a class="lime" href="#rate">How scoring works</a></p></div>
<div class="acts"><button class="btn primary" data-focus>Search companies</button><a class="btn" href="#rate">How scoring works</a></div></div>
<div class="panel guest"><p><b>Browsing as a guest.</b> <span class="mute">You can research every public company. Create a free account to write a review; club workspaces are invitation-only.</span></p><a class="btn primary" href="#join">Create account</a></div>
<p class="mute" id="count" style="margin-top:14px"></p>
<div class="panel"><div class="row"><input id="q" style="flex:1;min-width:220px;height:56px" placeholder="Search entity, owner or jurisdiction" value="${esc(F.q)}">${stat([["Entities",81],["Low",count(COMPANIES,"Low"),"green"],["Moderate",count(COMPANIES,"Moderate"),"amber"],["Elevated",count(COMPANIES,"Elevated"),"red"],["Countries",countries(COMPANIES)]])}</div>
<div class="row" style="margin-top:16px"><div><p class="lbl">Risk level</p>${chips("risk",[["all","● All risk"],["Low","● Low"],["Moderate","● Moderate"],["Elevated","● Elevated"]])}</div><div><p class="lbl">Payment record</p>${chips("pay",[["all","All statuses "+active.length],["yes","Paying"],["no","Not paying"],["nv","Not verified"]])}</div></div>
<p class="lbl" style="margin-top:16px">Lifecycle</p>${chips("life",[["active","✓ Active 72"],["collapsed","ⓧ Collapsed 9"],["all","⊞ All companies 81"]])}
<div class="row left" style="margin-top:16px">Jurisdiction <select data-sel="cc" style="width:200px"><option value="all">All jurisdictions</option>${Object.entries(PLACES).map(([c,v])=>`<option value="${c}" ${F.cc==c?"selected":""}>${v[0]}</option>`).join("")}</select> Sort by <select data-sel="sort" style="width:170px">${[["new","Newest first"],["risk","Highest risk"],["name","Name"]].map(([v,t])=>`<option value="${v}" ${F.sort==v?"selected":""}>${t}</option>`).join("")}</select></div></div>
<div class="panel"><div class="row"><div><div class="eyebrow">Jurisdiction intelligence</div><h2>Global Exposure</h2><p class="mute">Select a marker or ranked jurisdiction to filter the current results.</p></div><div id="gstats"></div></div><div class="map-wrap"><svg id="map" viewBox="0 0 720 380"></svg><div class="rank" id="rank"></div></div></div>
<div class="panel mute">ⓘ Payment badges show the status recorded by analysts — they are not independent payment verification. “Directory Record” means the company is listed here; it does not confirm that the company pays.</div>
<p class="eyebrow mute" style="margin-top:28px">Research register</p><h2>Company records</h2><div class="grid" id="cards"></div><div class="center" id="more"></div>`},
scenarios(){return `<div class="band"><span class="pill lime">♢ ILLUSTRATIVE SCENARIOS</span><h1 style="max-width:none">Illustrative Scenarios: How alerts are meant to work</h1><p class="mute" style="max-width:680px">These are illustrative, fictional scenarios — not verified case studies or audited results. Company names, dates, scores and outcomes are examples only. A sourced track record will be published once evidence is reviewed.</p></div>`+
[["Apex Yield Partners","Yellow","58/100","Withdrawal delays detected. Imminent liquidity stress — pause new capital.","January 2026","Total liquidity freeze announced, citing 'backend issues'.","May 2026","capital withdrawn before the freeze."],
["Nexus Global Trading","Red","85/100","Obscure ownership structure and missing licenses. Stop all capital deployment.","August 2025","Regulators issued a Cease & Desist order and accounts were frozen.","February 2026","no capital deployed."],
["Meridian Trust","Yellow","22 → 54/100","Abrupt promoter exit detected. Downgrade and prepare exit route.","Score revised on promoter exit","Lock-up periods doubled without prior notice to investors.","Following quarter","early exit before the lock-up change."]]
.map(([n,a,s,t,d,o,od,r])=>`<section class="panel case"><div class="row"><h2>${n} <small>(fictional)</small></h2><span class="pill lime">ILLUSTRATIVE · UNVERIFIED</span></div><div class="two" style="border-top:1px solid var(--line)"><div><small class="green">Example alert</small><p class="row"><b class="${a=="Red"?"red":"lime"}">● ${a} Alert</b><b>${s}</b></p><p>${t}</p><small>${d}</small></div><div><small class="lime">Example outcome</small><p>${o}</p><small>${od}</small></div></div><div class="foot">Illustrative outcome: ${r}</div></section>`).join("")},
join(){return `<div class="auth"><div class="panel"><div class="eyebrow">ROI Raccoon</div><h1 style="font-size:28px">Check an investment company before you commit.</h1><p class="mute">Risk score, payment status and member reviews stay separate — so one signal never pretends to prove another.</p>${[["Explainable risk.","See the score, its reasons and when it was last checked."],["Moderated reviews.","Every public review is published only after Admin approval."],["Browse freely.","Companies are public; an account is only needed to write a review."]].map(([a,b])=>`<p class="panel"><b>${a}</b> ${b}</p>`).join("")}</div>
<div class="panel"><form id="auth"><h2 id="atitle">Create your account</h2><p class="mute">Demo only: nothing is sent or saved. Don't enter a real password.</p><button type="button" class="btn" data-demo>Continue with Gmail</button><label class="name">Name<input required placeholder="Your name"></label><label>Email<input required type="email" placeholder="name@gmail.com"></label><label>Password<input required type="password" minlength="8" placeholder="••••••••"></label><button class="btn primary" id="submit">Create account</button><button type="button" class="link lime" data-mode>Already have an account? Log in</button><a href="#directory" class="center">Browse companies without an account</a><button type="button" class="link" data-club>Club / Admin login</button></form></div></div>`}
};
const DOCS={
rate:["How We Rate",[["Public risk score (0–100)","Starts at 10. Each of five warning signals adds 18: regulatory action, withdrawal delays, negative cash flow, legal disputes, obscure ownership. Age adds 0 (0–30 days), 35 (31–60) or 75 (61+). Capped at 100."],["Bands","Low 0–33, Moderate 34–66, Elevated 67–100. A band is not proof of safety or misconduct."],["Category review","Eight categories are rated. Score is 100 minus 1 per Low, 6 per Medium, 12 per High. Green 75+, Amber 50–74, Red below 50. It does not change the public risk score."],["Limitations","Assessments are informational, not investment recommendations."]]],
about:["About ROI Raccoon",[["What ROI Raccoon does","Helps users research companies, review ownership and operating information, understand risk signals and organize investment-club due diligence."],["How to use the information","Scores and records are starting points. Verify important facts independently before investing."],["Reviews and accountability","Reviews stay pending until an Admin approves them. Companies and individuals can request a correction or takedown."]]],
contact:["Contact",[["Corrections and takedowns","Add the official contact details here."]]],
privacy:["Privacy Policy",[["Placeholder","Add the approved policy text."]]],terms:["Terms of Use",[["Placeholder","Add the approved terms."]]],disclaimer:["Disclaimer",[["Informational only","Nothing here is investment advice."]]]};

function route(){
  const r=location.hash.slice(1)||"directory", d=DOCS[r];
  view.innerHTML=d?`<div class="doc"><h1>${d[0]}</h1>${d[1].map(([h,p])=>`<h2>${h}</h2><p class="mute">${p}</p>`).join("")}</div>`:(PAGES[r]||PAGES.directory)();
  const title=d?d[0]:(NAV.find(n=>n[0]==r)||NAV[0])[2];
  $("#crumb").innerHTML=(r=="directory"?"Investments › ":"")+`<b>${title}</b>`;
  $("#nav").innerHTML=NAV.map(([h,i,t])=>`<a href="#${h}" class="${h==r?"on":""}">${i} <span>${t}</span></a>`).join("");
  document.body.classList.remove("open");scrollTo(0,0);
  if($("#cards"))results();
}
document.addEventListener("click",e=>{
  const t=e.target.closest("button,a,g"); if(!t)return;
  const d=t.dataset||{};
  if(d.k){F[d.k]=d.v;F.n=9;const y=scrollY;route();scrollTo(0,y)}
  if("more" in d){F.n+=9;results()}
  if("focus" in d)$("#q").focus();
  if("club" in d)modal("<h2>Club / Admin login</h2><p class='mute'>Invitation-only. Connect your company's auth service to enable it.</p>");
  if("demo" in d)modal("<h2>Gmail sign-in</h2><p class='mute'>Not connected in this demo.</p>");
  if("mode" in d){const login=$("#atitle").textContent[0]=="C";$("#atitle").textContent=login?"Log in":"Create your account";$("#submit").textContent=login?"Log in":"Create account";$(".name").hidden=login;$(".name input").disabled=login;t.textContent=login?"Need an account? Create one":"Already have an account? Log in"}
  if(d.co){const c=COMPANIES[d.co];modal(`<h2>${c.name}</h2><p>${PLACES[c.cc][0]} · Risk ${c.score}/100</p><p class="mute">Base 10 + ${c.signals} × 18, age +${c.age}, capped at 100.<br>Owner: ${c.owner}<br>Payment: ${PAY[c.pay][0]}<br>Last checked: ${c.date}</p>`)}
  if(t.id=="menu")document.body.classList.toggle("open");
  if(t.id=="collapse")document.body.classList.toggle("mini");
});
document.addEventListener("input",e=>{
  const t=e.target;
  if(t.id=="q"){F.q=t.value;F.n=9;results()}
  if(t.dataset.sel){F[t.dataset.sel]=t.value;F.n=9;results()}
});
document.addEventListener("submit",e=>{if(e.target.id=="auth"){e.preventDefault();e.target.reset();modal("<h2>Demo complete</h2><p class='mute'>The form works. No data was sent or saved.</p>")}});
$("#topq").addEventListener("keydown",e=>{if(e.key=="Enter"){F=fresh();F.q=e.target.value;location.hash="directory";route()}});
addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()=="k"){e.preventDefault();const i=$("#topq").offsetParent?$("#topq"):$("#q");i&&i.focus()}});
addEventListener("hashchange",route);
route();
fetch("https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json").then(r=>r.json()).then(w=>{world=topojson.feature(w,w.objects.countries).features;if($("#cards"))results()}).catch(()=>{});
