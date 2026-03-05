// ===================== SIDEBAR =====================
function openSB(){document.getElementById('sidebar').classList.add('open');document.getElementById('sb-overlay').classList.add('open');}
function closeSB(){document.getElementById('sidebar').classList.remove('open');document.getElementById('sb-overlay').classList.remove('open');}
function switchSBTab(n,b){
  document.querySelectorAll('.sb-panel').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.sb-tab').forEach(t=>t.classList.remove('active'));
  document.getElementById('sb-'+n).classList.add('active');b.classList.add('active');
}

// ===================== THEME =====================
function toggleTheme(){
  const h=document.documentElement,next=h.getAttribute('data-theme')==='dark'?'light':'dark';
  h.setAttribute('data-theme',next);
  document.getElementById('t-icon').textContent=next==='dark'?'🌙':'☀️';
  document.getElementById('t-lbl').textContent=next==='dark'?'Dark':'Light';
  try{localStorage.setItem('tide_theme',next);}catch(e){}
}
(function(){try{const s=localStorage.getItem('tide_theme');if(s){document.documentElement.setAttribute('data-theme',s);document.getElementById('t-icon').textContent=s==='dark'?'🌙':'☀️';document.getElementById('t-lbl').textContent=s==='dark'?'Dark':'Light';}}catch(e){}})();

// ===================== HISTORY =====================
let hist=[];
try{hist=JSON.parse(localStorage.getItem('tide_hist')||'[]');}catch(e){}
let lastCalcState={tab:'std'};

function addHist(expr,result,tag){
  hist.unshift({expr,result,tag:tag||'calc',time:new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}),state:JSON.parse(JSON.stringify(lastCalcState))});
  if(hist.length>80)hist.pop();
  try{localStorage.setItem('tide_hist',JSON.stringify(hist));}catch(e){}
  renderHist();
}
function renderHist(){
  const list=document.getElementById('h-list');
  document.getElementById('hist-count').textContent=hist.length+' entr'+(hist.length===1?'y':'ies');
  if(!hist.length){list.innerHTML='<div class="h-empty"><span class="wave">🌊</span>No calculations yet.<br>Start computing!</div>';return;}
  list.innerHTML=hist.map((h,i)=>`
    <div class="h-item" onclick="loadHist(${i})">
      <div class="h-expr">${esc(h.expr)}</div>
      <div class="h-res">${esc(h.result)}</div>
      <div class="h-meta"><span>${h.time}</span><span class="h-tag">${h.tag}</span></div>
    </div>`).join('');
}
function loadHist(i){
  const h=hist[i];
  // Redirect to the right tab and restore value
  const tabMap={'calc':'std','sci':'sci','BMI':'bmi','weight':'wt','currency':'curr'};
  const tabName=tabMap[h.tag]||'std';
  const tabBtns=document.querySelectorAll('.ctab');
  const tabs=['std','sci','bmi','wt','curr'];
  const idx=tabs.indexOf(tabName);
  if(idx>=0){switchTab(tabName,tabBtns[idx]);}
  if(h.tag==='calc'){cDisp=h.result;cExpr='';cNew=true;updC();}
  else if(h.tag==='sci'){scDisp=h.result;scExpr='';scNew=true;updSci();}
  showToast('Loaded · '+h.result);
  closeSB();
}
function clearHistory(){hist=[];try{localStorage.removeItem('tide_hist');}catch(e){}renderHist();showToast('History cleared');}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}

// ===================== TABS =====================
function switchTab(n,btn){
  document.querySelectorAll('.tc').forEach(t=>t.classList.remove('active'));
  document.querySelectorAll('.ctab').forEach(b=>b.classList.remove('active'));
  document.getElementById('tc-'+n).classList.add('active');
  if(btn)btn.classList.add('active');
  lastCalcState.tab=n;
}

// ===================== STANDARD CALC =====================
let cDisp='0',cExpr='',cNew=true;
function updC(){
  const el=document.getElementById('std-val');
  el.textContent=cDisp;
  el.style.fontSize=cDisp.length>16?'18px':cDisp.length>12?'24px':cDisp.length>9?'30px':'36px';
  document.getElementById('std-expr').textContent=cExpr;
}
function sNum(v){
  if(cNew){cDisp=(v==='.'?'0.':v);cNew=false;}
  else{if(v==='.'&&cDisp.includes('.'))return;cDisp=(cDisp==='0'&&v!=='.')?v:cDisp+v;}
  updC();
}
function sOp(op){cExpr=cDisp+' '+opSym(op)+' ';cNew=true;updC();}
function sEq(){
  if(!cExpr)return;
  const full=cExpr+cDisp;
  try{
    const r=evalExpr(full);const res=fmt(r);
    addHist(full,res,'calc');
    cExpr=full+' =';cDisp=res;cNew=true;
    flash('std-val');updC();
  }catch(e){cDisp='Error';updC();}
}
function sAC(){cDisp='0';cExpr='';cNew=true;updC();}
function sBk(){if(!cNew){cDisp=cDisp.length>1?cDisp.slice(0,-1):'0';updC();}}
function sSign(){cDisp=(parseFloat(cDisp)*-1).toString();updC();}
function sPct(){cDisp=(parseFloat(cDisp)/100).toString();updC();}

// ===================== SCIENTIFIC =====================
let scDisp='0',scExpr='',scNew=true,scAng='deg',scInv=false,scMem=0;
function updSci(){
  const el=document.getElementById('sci-val');
  el.textContent=scDisp;
  el.style.fontSize=scDisp.length>16?'18px':scDisp.length>12?'24px':scDisp.length>9?'30px':'36px';
  document.getElementById('sci-expr').textContent=scExpr;
  document.getElementById('sci-mode-lbl').textContent='SCI · '+(scAng.toUpperCase())+(scInv?' · INV':'');
}
function sciNum(v){if(scNew){scDisp=(v==='.'?'0.':v);scNew=false;}else{if(v==='.'&&scDisp.includes('.'))return;scDisp=(scDisp==='0'&&v!=='.')?v:scDisp+v;}updSci();}
function sciOp(op){scExpr=scExpr+scDisp+' '+opSym(op)+' ';scNew=true;updSci();}
function sciRaw(ch){
  if(ch==='('){scExpr+='(';scNew=true;}
  else if(ch===')'){scExpr+=scDisp+')';scNew=true;}
  else if(ch==='^2'){scExpr+=scDisp+'^2';scNew=true;}
  else if(ch==='^3'){scExpr+=scDisp+'^3';scNew=true;}
  else if(ch==='^'){scExpr+=scDisp+'^';scNew=true;}
  updSci();
}
function sciEq(){
  if(!scExpr)return;
  const full=scExpr+scDisp;
  try{
    let e=full.replace(/\^(\d+)/g,(m,p)=>`**${p}`).replace(/\^/g,'**').replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-');
    const r=Function('"use strict";return('+e+')')();
    const res=fmt(parseFloat(r.toFixed(12)));
    addHist(full,res,'sci');scExpr=full+' =';scDisp=res;scNew=true;flash('sci-val');updSci();
  }catch(e){scDisp='Error';updSci();}
}
function sciAC(){scDisp='0';scExpr='';scNew=true;updSci();}
function sciBk(){if(!scNew){scDisp=scDisp.length>1?scDisp.slice(0,-1):'0';updSci();}}
function sciSign(){scDisp=(parseFloat(scDisp)*-1).toString();updSci();}
function sciPct(){scDisp=(parseFloat(scDisp)/100).toString();updSci();}
function setAng(m){scAng=m;document.getElementById('sci-deg').classList.toggle('active',m==='deg');document.getElementById('sci-rad').classList.toggle('active',m==='rad');updSci();}
function toggleInv(){scInv=!scInv;document.getElementById('sci-inv-btn').classList.toggle('active',scInv);updSci();}
function toRad(d){return d*Math.PI/180;}
function toDeg(r){return r*180/Math.PI;}
function sciMemStore(){scMem=parseFloat(scDisp)||0;showToast('Memory stored: '+scMem);}
function sciMemRecall(){scDisp=fmt(scMem);scNew=true;updSci();}
function sciMemAdd(){scMem+=(parseFloat(scDisp)||0);showToast('M = '+scMem);}
function sciMemClear(){scMem=0;showToast('Memory cleared');}

function sciFn(fn){
  const v=parseFloat(scDisp);
  let r,label;
  const ang=scAng==='deg';
  // If INV mode, flip trig
  if(scInv){
    if(fn==='sin'){fn='asin';}else if(fn==='cos'){fn='acos';}else if(fn==='tan'){fn='atan';}
    else if(fn==='asin'){fn='sin';}else if(fn==='acos'){fn='cos';}else if(fn==='atan'){fn='tan';}
  }
  switch(fn){
    case 'sin': r=Math.sin(ang?toRad(v):v);label=`sin(${v}°)`; break;
    case 'cos': r=Math.cos(ang?toRad(v):v);label=`cos(${v}°)`; break;
    case 'tan': r=Math.tan(ang?toRad(v):v);label=`tan(${v}°)`; break;
    case 'asin': r=ang?toDeg(Math.asin(v)):Math.asin(v);label=`sin⁻¹(${v})`; break;
    case 'acos': r=ang?toDeg(Math.acos(v)):Math.acos(v);label=`cos⁻¹(${v})`; break;
    case 'atan': r=ang?toDeg(Math.atan(v)):Math.atan(v);label=`tan⁻¹(${v})`; break;
    case 'log': r=Math.log10(v);label=`log(${v})`; break;
    case 'ln': r=Math.log(v);label=`ln(${v})`; break;
    case 'log2': r=Math.log2(v);label=`log₂(${v})`; break;
    case 'exp': r=Math.exp(v);label=`e^(${v})`; break;
    case 'sqrt': r=Math.sqrt(v);label=`√(${v})`; break;
    case 'cbrt': r=Math.cbrt(v);label=`∛(${v})`; break;
    case 'inv': r=1/v;label=`1/(${v})`; break;
    case 'abs': r=Math.abs(v);label=`|${v}|`; break;
    case 'fact':
      if(v<0||!Number.isInteger(v)){scDisp='Error';updSci();return;}
      r=factorial(v);label=`${v}!`; break;
    case 'pi': r=Math.PI;label='π'; break;
    case 'euler': r=Math.E;label='e'; break;
    case 'floor': r=Math.floor(v);label=`⌊${v}⌋`; break;
    case 'ceil': r=Math.ceil(v);label=`⌈${v}⌉`; break;
    case 'round': r=Math.round(v);label=`round(${v})`; break;
    default: return;
  }
  const res=fmt(parseFloat(r.toFixed(12)));
  addHist(label,res,'sci');
  scExpr=label+' =';scDisp=res;scNew=true;flash('sci-val');updSci();
}
function factorial(n){if(n===0||n===1)return 1;let r=1;for(let i=2;i<=n;i++)r*=i;return r;}

// ===================== BMI =====================
let bmiUnit='metric';
function setBmiUnit(u){
  bmiUnit=u;
  document.getElementById('bmi-m').classList.toggle('active',u==='metric');
  document.getElementById('bmi-i').classList.toggle('active',u==='imperial');
  const d=u==='metric'?['Weight (kg)','Height (cm)','kg','cm','70','170']:['Weight (lbs)','Height (in)','lbs','in','154','67'];
  document.getElementById('bmi-wlbl').textContent=d[0];
  document.getElementById('bmi-hlbl').textContent=d[1];
  document.getElementById('bmi-wb').textContent=d[2];
  document.getElementById('bmi-hb').textContent=d[3];
  document.getElementById('bmi-w').placeholder=d[4];
  document.getElementById('bmi-h').placeholder=d[5];
  document.getElementById('bmi-inline').style.display='none';
}
function calcBMI(){
  let w=parseFloat(document.getElementById('bmi-w').value);
  let h=parseFloat(document.getElementById('bmi-h').value);
  const age=parseInt(document.getElementById('bmi-age').value)||25;
  const gender=document.getElementById('bmi-gen').value;
  if(!w||!h||w<=0||h<=0){showToast('Please enter valid weight & height');return;}
  let bmi,wkg=w,hcm=h;
  if(bmiUnit==='imperial'){wkg=w*0.453592;hcm=h*2.54;bmi=(703*w)/(h*h);}
  else{bmi=wkg/((hcm/100)**2);}
  bmi=parseFloat(bmi.toFixed(1));
  let cat,color,emoji,desc,tips;
  if(bmi<18.5){
    cat='Underweight';color='#60a5fa';emoji='💧';
    desc='Your BMI is below the healthy range. Being underweight can indicate insufficient nutrient intake, and may affect energy levels, bone density, and immune function.';
    tips=['🥗 Increase caloric intake with nutrient-dense foods like nuts, avocados, whole grains and lean proteins.','💪 Consider strength training to build muscle mass rather than just fat.','🩺 Consult a doctor or dietitian if unexplained weight loss has occurred.','😴 Ensure adequate sleep — poor sleep can affect appetite and metabolism.'];
  }else if(bmi<25){
    cat='Normal Weight';color='#34d399';emoji='✅';
    desc='Your BMI falls within the healthy range. This is associated with a lower risk of weight-related diseases. Focus on maintaining this through balanced nutrition and regular physical activity.';
    tips=['🏃 Aim for 150+ minutes of moderate aerobic activity per week.','🥦 Maintain a balanced diet rich in vegetables, fruits, lean proteins and whole grains.','💧 Stay well-hydrated — aim for 2–3 litres of water per day.','🧘 Regular check-ups help catch any changes early.'];
  }else if(bmi<30){
    cat='Overweight';color='#fbbf24';emoji='⚠️';
    desc='Your BMI is slightly above the healthy range. Being overweight increases the risk of conditions like type 2 diabetes, high blood pressure, and heart disease. Small lifestyle changes can make a significant difference.';
    tips=['🏋️ Start with 30 minutes of moderate exercise 5 days a week.','🍽️ Reduce portion sizes and limit processed, high-sugar foods.','📉 Even a 5–10% weight reduction significantly lowers health risks.','🛌 Prioritise 7–9 hours of quality sleep per night.'];
  }else{
    cat='Obese';color='#f97272';emoji='🔴';
    desc='Your BMI is in the obese range. This significantly increases risk of heart disease, stroke, type 2 diabetes, sleep apnea, and certain cancers. Professional guidance is strongly recommended.';
    tips=['🩺 Speak with a healthcare provider for a personalised weight management plan.','🚶 Begin with low-impact exercise like walking or swimming.','🥗 Focus on whole foods and significantly reduce ultra-processed food intake.','🧠 Consider behavioral and psychological support — weight management is multifaceted.'];
  }
  const pct=Math.min(100,Math.max(0,((bmi-10)/30)*100));
  const bmr=gender==='male'?(10*wkg+6.25*hcm-5*age+5):(10*wkg+6.25*hcm-5*age-161);
  const iL=(18.5*(hcm/100)**2),iH=(24.9*(hcm/100)**2);
  const iStr=bmiUnit==='metric'?`${iL.toFixed(1)}–${iH.toFixed(1)} kg`:`${(iL/0.453592).toFixed(1)}–${(iH/0.453592).toFixed(1)} lbs`;
  const catBadge=`<div class="bmi-cat" style="background:${color}22;color:${color};"><div class="bmi-dot" style="background:${color}"></div>${emoji} ${cat}</div>`;
  // Watkins body water estimate
  const waterPct=gender==='male'?60:55;
  const waterL=(wkg*waterPct/100).toFixed(1);

  // inline
  document.getElementById('bmi-inline').style.display='block';
  document.getElementById('bmi-is').textContent=bmi;
  document.getElementById('bmi-ib').style.width=pct+'%';
  document.getElementById('bmi-ib').style.background=color;
  document.getElementById('bmi-icat').innerHTML=catBadge;

  // popup
  document.getElementById('pop-num').textContent=bmi;
  document.getElementById('pop-num').style.color=color;
  document.getElementById('pop-badge').innerHTML=catBadge;
  document.getElementById('pop-bar').style.width=pct+'%';
  document.getElementById('pop-bar').style.background=color;
  document.getElementById('pop-bmr').textContent=Math.round(bmr)+' kcal/day';
  document.getElementById('pop-ideal').textContent=iStr;
  document.getElementById('pop-tdee1').textContent=Math.round(bmr*1.2)+' kcal/day';
  document.getElementById('pop-tdee2').textContent=Math.round(bmr*1.55)+' kcal/day';
  document.getElementById('pop-tdee3').textContent=Math.round(bmr*1.725)+' kcal/day';
  document.getElementById('pop-water').textContent=waterL+' L (est.)';
  document.getElementById('pop-desc-text').textContent=desc;
  document.getElementById('pop-tips').innerHTML=tips.map(t=>`<div class="pop-tip"><span class="pop-tip-icon">${t[0]}</span><span>${t.slice(2)}</span></div>`).join('');
  document.getElementById('bmi-pop').classList.add('open');
  addHist(`BMI ${w}${bmiUnit==='metric'?'kg':'lb'} / ${h}${bmiUnit==='metric'?'cm':'in'}`,bmi.toString(),'BMI');
}
function closePop(){document.getElementById('bmi-pop').classList.remove('open');}
document.getElementById('bmi-pop').addEventListener('click',e=>{if(e.target===document.getElementById('bmi-pop'))closePop();});

// ===================== WEIGHT =====================
const wtF={kg:1,g:1e-3,lb:.45359237,oz:.0283495,mg:1e-6,t:1000,st:6.35029,ct:.0002};
const wtN={kg:'Kilogram',g:'Gram',lb:'Pound',oz:'Ounce',mg:'Milligram',t:'Metric Ton',st:'Stone',ct:'Carat'};
function convWt(){
  const v=parseFloat(document.getElementById('wt-v').value);
  const from=document.getElementById('wt-from').value,to=document.getElementById('wt-to').value;
  if(isNaN(v)){document.getElementById('wt-r').textContent='—';document.getElementById('wt-all').innerHTML='';return;}
  const kg=v*wtF[from],res=kg/wtF[to];
  document.getElementById('wt-r').textContent=fmt(res)+' '+to;
  addHist(`${v} ${from} → ${to}`,fmt(res),'weight');
  document.getElementById('wt-all').innerHTML=Object.keys(wtF).map(u=>`<div class="mcard"><div class="mcard-l">${wtN[u]}</div><div class="mcard-v">${fmt(kg/wtF[u])} ${u}</div></div>`).join('');
}
function swapWt(){const f=document.getElementById('wt-from'),t=document.getElementById('wt-to');[f.value,t.value]=[t.value,f.value];convWt();}

// ===================== CURRENCY =====================
const cR={USD:1,EUR:.92,GBP:.79,JPY:150.45,CAD:1.36,AUD:1.53,CHF:.89,CNY:7.24,INR:83.12,MXN:17.15,BRL:4.97,KRW:1325,SGD:1.34,HKD:7.82,NOK:10.55,SEK:10.42,DKK:6.89,NZD:1.63,ZAR:18.63,AED:3.67,SAR:3.75,THB:35.1,MYR:4.72,IDR:15650,TRY:32.1,RUB:91.5,PLN:4.02,CZK:22.9,HUF:355,PHP:56.4};
const cN={USD:'US Dollar',EUR:'Euro',GBP:'British Pound',JPY:'Japanese Yen',CAD:'Canadian Dollar',AUD:'Australian Dollar',CHF:'Swiss Franc',CNY:'Chinese Yuan',INR:'Indian Rupee',MXN:'Mexican Peso',BRL:'Brazilian Real',KRW:'South Korean Won',SGD:'Singapore Dollar',HKD:'Hong Kong Dollar',NOK:'Norwegian Krone',SEK:'Swedish Krona',DKK:'Danish Krone',NZD:'New Zealand Dollar',ZAR:'South African Rand',AED:'UAE Dirham',SAR:'Saudi Riyal',THB:'Thai Baht',MYR:'Malaysian Ringgit',IDR:'Indonesian Rupiah',TRY:'Turkish Lira',RUB:'Russian Ruble',PLN:'Polish Zloty',CZK:'Czech Koruna',HUF:'Hungarian Forint',PHP:'Philippine Peso'};
function initCurr(){
  const codes=Object.keys(cR);
  ['curr-from','curr-to'].forEach(id=>{document.getElementById(id).innerHTML=codes.map(c=>`<option value="${c}">${c} — ${cN[c]}</option>`).join('');});
  document.getElementById('curr-from').value='USD';
  document.getElementById('curr-to').value='INR';
  convCurr();
}
function convCurr(){
  const amt=parseFloat(document.getElementById('curr-amt').value)||0;
  const from=document.getElementById('curr-from').value,to=document.getElementById('curr-to').value;
  const res=(amt/cR[from])*cR[to],rate=cR[to]/cR[from];
  document.getElementById('curr-r').textContent=fmt(res)+' '+to;
  document.getElementById('curr-rate').textContent=`1 ${from} = ${fmt(rate)} ${to}`;
  if(amt>0)addHist(`${amt} ${from} → ${to}`,fmt(res),'currency');
  const targets=['USD','EUR','GBP','JPY','INR','CAD','AUD','CNY','SGD','AED'].filter(c=>c!==from).slice(0,8);
  document.getElementById('curr-multi').innerHTML=targets.map(c=>`<div class="mcard"><div class="mcard-l">${c} · ${cN[c]}</div><div class="mcard-v">${fmt((amt/cR[from])*cR[c])}</div></div>`).join('');
}
function swapCurr(){const f=document.getElementById('curr-from'),t=document.getElementById('curr-to');[f.value,t.value]=[t.value,f.value];convCurr();}

// ===================== UTILS =====================
function opSym(op){return{'/':'÷','*':'×','-':'−','+':'+'}[op]||op;}
function evalExpr(s){return Function('"use strict";return('+s.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-')+')')();}
function fmt(n){
  if(typeof n!=='number'||isNaN(n))return 'Error';
  if(!isFinite(n))return n>0?'∞':'-∞';
  if(Math.abs(n)<1e-10&&n!==0)return n.toExponential(4);
  if(Math.abs(n)>=1e13)return n.toExponential(5);
  if(Math.abs(n)>=1e9)return (n/1e9).toFixed(4)+'B';
  if(Math.abs(n)>=1e6)return n.toLocaleString(undefined,{maximumFractionDigits:2});
  if(Math.abs(n)>=1000)return n.toLocaleString(undefined,{maximumFractionDigits:4});
  return parseFloat(n.toFixed(9)).toString();
}
function flash(id){const el=document.getElementById(id);el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),450);}
function showToast(msg){const t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600);}

// ===================== KEYBOARD =====================
document.addEventListener('keydown',e=>{
  const active=document.querySelector('.tc.active').id;

  // Tab switching with Alt+1-5
  if(e.altKey){
    const tabKeys={'1':'std','2':'sci','3':'bmi','4':'wt','5':'curr'};
    if(tabKeys[e.key]){
      e.preventDefault();
      const tabs=['std','sci','bmi','wt','curr'];
      const btns=document.querySelectorAll('.ctab');
      const idx=tabs.indexOf(tabKeys[e.key]);
      if(idx>=0){switchTab(tabKeys[e.key],btns[idx]);}
      return;
    }
  }

  // Close popup/sidebar with Escape
  if(e.key==='Escape'){
    if(document.getElementById('bmi-pop').classList.contains('open')){closePop();return;}
    if(document.getElementById('sidebar').classList.contains('open')){closeSB();return;}
  }

  // BMI tab - Enter when NOT in input already handled by onkeydown on elements
  // but also support global Escape to close popup (above)

  // Don't intercept when typing in inputs (except for Enter which is handled per-element)
  if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT'||e.target.tagName==='TEXTAREA'){
    // Allow Enter in BMI/Weight/Currency to trigger action
    if(e.key==='Enter'){
      if(active==='tc-bmi'){e.preventDefault();calcBMI();}
      else if(active==='tc-wt'){e.preventDefault();convWt();}
      else if(active==='tc-curr'){e.preventDefault();convCurr();}
    }
    return;
  }

  function pressBtn(sel){
    const b=document.querySelector(sel);
    if(b){b.classList.add('pressed');setTimeout(()=>b.classList.remove('pressed'),130);}
  }

  if(active==='tc-std'){
    if('0123456789'.includes(e.key)){e.preventDefault();sNum(e.key);pressBtn(`[onclick="sNum('${e.key}')"]`);}
    else if(e.key==='.'){e.preventDefault();sNum('.');}
    else if(e.key==='+'||e.key==='-'||e.key==='*'){e.preventDefault();sOp(e.key);}
    else if(e.key==='/'){e.preventDefault();sOp('/');}
    else if(e.key==='Enter'||e.key==='='){e.preventDefault();sEq();pressBtn('#tc-std .btn.eq');}
    else if(e.key==='Backspace'){e.preventDefault();sBk();}
    else if(e.key==='Escape'||e.key==='Delete'){e.preventDefault();sAC();}
    else if(e.key==='%'){e.preventDefault();sPct();}
  }
  else if(active==='tc-sci'){
    if('0123456789'.includes(e.key)){e.preventDefault();sciNum(e.key);}
    else if(e.key==='.'){e.preventDefault();sciNum('.');}
    else if(e.key==='+'||e.key==='-'||e.key==='*'){e.preventDefault();sciOp(e.key);}
    else if(e.key==='/'){e.preventDefault();sciOp('/');}
    else if(e.key==='Enter'||e.key==='='){e.preventDefault();sciEq();}
    else if(e.key==='Backspace'){e.preventDefault();sciBk();}
    else if(e.key==='Escape'||e.key==='Delete'){e.preventDefault();sciAC();}
    else if(e.key==='%'){e.preventDefault();sciPct();}
    else if(e.key==='('){e.preventDefault();sciRaw('(');}
    else if(e.key===')'){e.preventDefault();sciRaw(')');}
    else if(e.key==='^'){e.preventDefault();sciRaw('^');}
    else if(e.key==='s'){sciFn('sin');}
    else if(e.key==='c'){sciFn('cos');}
    else if(e.key==='t'){sciFn('tan');}
    else if(e.key==='l'){sciFn('log');}
    else if(e.key==='n'){sciFn('ln');}
    else if(e.key==='r'){sciFn('sqrt');}
    else if(e.key==='i'){toggleInv();}
    else if(e.key==='p'){sciFn('pi');}
    else if(e.key==='e'){sciFn('euler');}
  }
  else if(active==='tc-bmi'){
    // Focus first BMI input so user can start typing
    if('0123456789'.includes(e.key)){
      const inp=document.getElementById('bmi-w');
      inp.focus();
    }
    if(e.key==='Enter'){e.preventDefault();calcBMI();}
  }
  else if(active==='tc-wt'){
    if('0123456789.'.includes(e.key)){
      const inp=document.getElementById('wt-v');inp.focus();
    }
    if(e.key==='Enter'){e.preventDefault();convWt();}
  }
  else if(active==='tc-curr'){
    if('0123456789.'.includes(e.key)){
      const inp=document.getElementById('curr-amt');inp.focus();
    }
    if(e.key==='Enter'){e.preventDefault();convCurr();}
  }
});

// ===================== INIT =====================
renderHist();
initCurr();
