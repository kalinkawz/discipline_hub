{
const TYPES=[
 {id:'savate',n:'Savate technique',c:'#ff3b30'},
 {id:'sparring',n:'Sparring / assauts',c:'#ff2d55'},
 {id:'muscu',n:'Muscu',c:'#007aff'},
 {id:'course',n:'Course',c:'#34c759'},
 {id:'cardio',n:'Cardio / corde / circuit',c:'#ff9500'},
 {id:'mobilite',n:'Mobilité / récup',c:'#5856d6'},
 {id:'foot',n:'Football',c:'#30b0c7'},
 {id:'hand',n:'Handball',c:'#a2845e'},
 {id:'footus',n:'Football américain',c:'#8e6b3e'},
 {id:'natation',n:'Natation',c:'#32ade6'}];
const T=Object.fromEntries(TYPES.map(t=>[t.id,t]));
const TI={
 savate:'<path d="M8.2 9.2A4.6 4.6 0 0 1 17.4 8v4.6a5 5 0 0 1-5 5h-.8a4.6 4.6 0 0 1-4.6-4.6v-1.4a2.1 2.1 0 0 1 3.6-1.5l.9.9"/><path d="M8 17.6V21h8.4v-3.8"/>',
 sparring:'<path d="M13.5 2.5 5 13.5h6.2L10.5 21.5 19 10.5h-6.2z"/>',
 muscu:'<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
 course:'<circle cx="14.5" cy="4.5" r="1.8"/><path d="M8 21l3-5.5 3 2.5v4M6.5 11.5 9.5 8.5h4l2.5 3.5 3 .5M13.5 8.5l-2.5 7"/>',
 cardio:'<path d="M12 20.5s-7.5-4.6-7.5-10.4A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7.5 2.5c0 5.8-7.5 10.4-7.5 10.4z"/><path d="M7.5 12.5h2.5l1.5-2.5 2 4 1.5-1.5h1.5"/>',
 foot:'<circle cx="12" cy="12" r="8.5"/><path d="M12 8.5l3 2.2-1.2 3.5h-3.6L9 10.7zM12 3.5v5M15 10.7l4.8-1.5M13.8 14.2l2.9 4M10.2 14.2l-2.9 4M9 10.7 4.2 9.2"/>',
 hand:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c-3 2.5-3 14.5 0 17M12 3.5c3 2.5 3 14.5 0 17"/>',
 footus:'<path d="M4.5 19.5c-1.5-6 4-13.5 15-15 1.5 6-4 13.5-15 15z"/><path d="M8.5 15.5l7-7M10 11.5l2.5 2.5M12 9.5l2.5 2.5"/>',
 natation:'<circle cx="16" cy="6.5" r="1.8"/><path d="M3 13.5l5.5-3 3 2.5M3 17.5c1.5 0 1.5-1 3-1s1.5 1 3 1 1.5-1 3-1 1.5 1 3 1 1.5-1 3-1 1.5 1 3 1M3 21c1.5 0 1.5-1 3-1s1.5 1 3 1 1.5-1 3-1 1.5 1 3 1 1.5-1 3-1 1.5 1 3 1"/>',
 mobilite:'<circle cx="12" cy="4.5" r="1.8"/><path d="M3.5 11.5c3 .8 5.5.8 8.5.8s5.5 0 8.5-.8M12 12.3v4M8 21l4-4.7 4 4.7"/>'};
const tic=(t,cl='')=>`<span class="tic ${cl}" style="--c:${t.c}" aria-hidden="true"><svg viewBox="0 0 24 24">${TI[t.id]||''}</svg></span>`;
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parse=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const monday=d=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());return addD(x,-((x.getDay()+6)%7))};
const today=()=>ymd(new Date());
const DN=['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];
const fmtDay=d=>d.toLocaleDateString('fr-FR',{day:'numeric',month:'short'});
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);

/* ---------- stockage ---------- */
let items={}, goal=3, mode='wait', col=null, db=null, synced=false;
const LS='carnet-v1';
const lsLoad=()=>{try{return JSON.parse(localStorage.getItem(LS)||'{}')}catch(e){return {}}};
const MIRROR=LS+'-mirror';
const isMirror=()=>{try{return localStorage.getItem(MIRROR)==='1'}catch(e){return false}};
const lsSave=()=>{try{localStorage.setItem(LS,JSON.stringify(items));localStorage.removeItem(MIRROR)}catch(e){}};
function applyAll(obj){items=obj;goal=items.settings?.goal||3;wGoal=num(items.settings?.water)||2.5;render()}
function goLocal(){mode='local';$('localWarn').hidden=false;render()}
async function initStore(){
 const local=lsLoad(), wasMirror=isMirror();
 applyAll(local);
 // js/cloud.js prépare Firebase (connexion + base) ; null = mode local (pas configuré ou choisi)
 const cloud=await window.carnetCloud?.catch?.(()=>null);
 const timer=setTimeout(()=>{if(mode==='wait'){goLocal()}},10000);
 try{
  db=cloud?.db;
  const id=db&&cloud.user?await cloud.user.id():null;
  if(!db||!id)throw 0;
  col='users/'+id+'/items';
  db.collection(col).onSnapshot(snap=>{
   clearTimeout(timer);
   const o={};snap.docs.forEach(d=>{const v=d.data();o[d.id]={...v,id:d.id}});
   if(mode!=='db'){mode='db';$('localWarn').hidden=true}
   // première synchro avec le serveur : remonter ce qui a été noté sans compte sur cet appareil.
   // Une copie locale qui n'est que le miroir du compte n'est pas remontée (sinon un élément
   // supprimé sur un autre appareil reviendrait).
   if(!synced&&!snap.metadata?.fromCache){synced=true;
    if(!wasMirror)for(const k in local)if(!o[k]){o[k]=local[k];db.doc(col+'/'+k).set(local[k]).catch(()=>{})}
   }
   applyAll(o);lsSaveCopy(o);
  },()=>{clearTimeout(timer);goLocal()});
 }catch(e){clearTimeout(timer);goLocal()}
}
const lsSaveCopy=o=>{try{localStorage.setItem(LS,JSON.stringify(o));localStorage.setItem(MIRROR,'1')}catch(e){}};
async function put(it){
 items[it.id]=it;render();
 if(mode==='db'){try{await db.doc(col+'/'+it.id).set(it)}catch(e){toastErr()}} else lsSave();
}
async function drop(id){
 const old=items[id];
 delete items[id];render();
 if(old)toast(old.kind==='session'?'Séance supprimée':old.kind==='event'?'Échéance supprimée':old.kind==='food'?'Journée effacée':old.kind==='profile'?'Personne retirée':old.kind==='recipe'?'Recette supprimée':'Mesure supprimée',()=>put(old));
 if(mode==='db'){try{await db.doc(col+'/'+id).delete()}catch(e){toastErr()}} else lsSave();
}
let toastT;
function toast(msg,undo){
 document.querySelector('.toast')?.remove();clearTimeout(toastT);
 const t=document.createElement('div');t.className='toast';t.setAttribute('role','status');
 t.innerHTML=`<span>${esc(msg)}</span>${undo?'<button type="button">Annuler</button>':''}`;
 if(undo)t.querySelector('button').onclick=()=>{t.remove();undo()};
 document.body.appendChild(t);toastT=setTimeout(()=>t.remove(),undo?6000:2500);
}
const toastErr=()=>{$('localWarn').textContent="Une sauvegarde a échoué. Vérifie ta connexion puis recommence.";$('localWarn').hidden=false};
const sessions=()=>Object.values(items).filter(x=>x.kind==='session');
const done=()=>sessions().filter(x=>x.status==='done');

/* ---------- calculs ---------- */
// records : une valeur qui bat toutes les précédentes du même exercice ou test
function records(){
 const out=[],walk=(o,unit,low)=>{for(const g of Object.values(o)){const p=[...g.p].sort((a,b)=>a.d.localeCompare(b.d));let best=null;
  for(const x of p){const lw=low??g.better==='low';if(best==null||(lw?x.v<best:x.v>best)){out.push({n:g.n,d:x.d,v:x.v,prev:best,unit:unit??(UNIT[g.unit]||''),low:lw});best=x.v}}}};
 walk(seriesMax(),' kg',false);walk(seriesPerf(),null,null);walk(seriesTest(),'',true);
 return out.sort((a,b)=>b.d.localeCompare(a.d));
}
const agoTxt=k=>{const n=-daysTo(k);return n<=0?"aujourd'hui":n===1?'hier':n<7?`il y a ${n} jours`:n<14?'il y a 1 semaine':n<60?`il y a ${Math.round(n/7)} semaines`:`le ${dShort(k)}`};
// ---------- Suivi : une page d'accueil (« plus fort ? ») et des pages de détail
let svPage='',svBack=61,svAn=0;const svY={};
const svF=(u,v)=>u==='kg'?fmtKg(v):u==='temps'?fmtT(v):u==='s'?v+' s':u==='reps'?v+' rép.':String(v);
// « 20 kg de plus », « 3 min de moins »
function svDiff(u,c){const d=Math.abs(c.now-c.old),m=c.now>c.old?'de plus':'de moins';
 if(!d)return 'pareil';
 if(u==='temps'){const mn=Math.floor(d/60),x=Math.round(d%60);return `${mn?mn+' min'+(x?' '+pad(x):''):x+' s'} ${m}`}
 return `${u==='kg'?fmtKg(d):u==='reps'?d+' répétition'+(d>1?'s':''):d+' s'} ${m}`}
// séries × reps et charge vont ensemble : « 5 × 5 à 95 kg »
const svBest=(u,v,f)=>!f?svF(u,v):u==='kg'?`${f} à ${fmtKg(v)}`:u==='reps'?`${f} rép.`:f;
const svWk=c=>{const n=Math.max(1,Math.round((parse(c.nowDate)-parse(c.oldDate))/6048e5));return `${n} semaine${n>1?'s':''}`};
const svMe=()=>(profiles().find(p=>p.me)?.name||'').trim();
// l'adversaire : « le Nico d'octobre »
function svRival(back){const k=ymd(addD(new Date(),-back)),mo=parse(k).toLocaleDateString('fr-FR',back>330?{month:'long',year:'numeric'}:{month:'long'});return `${svMe()||'toi'} ${/^[aeiouhéâ]/i.test(mo)?'d\'':'de '}${mo}`}
function svDuel(back){const du=BL.duel(sessions(),today(),back),q=svRival(back),le=svMe()?'le '+q:q;
 return {...du,t:!du.rows.length?'':du.win>du.lose?`Tu bats ${le}, ${du.win} à ${du.lose}.`:du.win<du.lose?`${le.replace(/^./,c=>c.toUpperCase())} mène ${du.lose} à ${du.win}.`:`Égalité avec ${le}, ${du.win} partout.`}}
function svHot(l){const {n,best,wc}=streaks(),wk=wc[ymd(monday(new Date()))]||0,g=l.filter(p=>BL.compare(p,today(),28)?.up);
 return {n,best,t:n>=3&&g.length?'Tu es chaud':n?'Tu es lancé':done().some(s=>s.date<=today()&&daysTo(s.date)>-7)?'C\'est parti':'On s\'y remet ?',d:[n?`${n} semaine${n>1?'s':''} tenue${n>1?'s':''} de suite`:`${wk} séance${wk>1?'s':''} sur ${goal} cette semaine`,g.length?`${g.length} exercice${g.length>1?'s':''} en progrès`:''].filter(Boolean).join(', ')}}
function svGo(p){const from=svPage;svY[from]=scrollY;svPage=p;history.pushState({sv:p,from},'');renderProgress();scrollTo(0,0)}
addEventListener('popstate',e=>{if(tab!=='progres')return;svPage=e.state?.sv||'';renderProgress();scrollTo(0,svY[svPage]||0)});
document.addEventListener('click',e=>{const x=e.target.closest('[data-rmdel]');if(x){drop(x.dataset.rmdel);return}const b=e.target.closest('[data-sv]');if(b){svGo(b.dataset.sv);return}
 if(e.target.closest('[data-svback]')){if(history.state?.sv)history.back();else{svPage='';renderProgress();scrollTo(0,0)}return}
 const v=e.target.closest('[data-vs]');if(v){svBack=+v.dataset.vs;renderSuivi()}
 const an=e.target.closest('[data-an]');if(an){svAn=+an.dataset.an;renderSuivi()}});
// le dessin du mur, toujours calé au même endroit au-dessus de la ligne jaune
const svDraw=(g,a,b)=>g?`<div class="svd">${g}${a||b?`<p class="svl"><span>${esc(a)}</span><b>${esc(b)}</b></p>`:''}</div>`:'';
const svLi=(p,t,d,v)=>`<button type="button" class="mli" data-sv="${esc(p)}"><span><b>${esc(t)}</b>${d?`<small>${esc(d)}</small>`:''}</span>${v?`<strong>${esc(v)}</strong>`:''}</button>`;
function svCurve(p,c){const pts=c?p.pts.filter(x=>x.d>=c.oldDate):p.pts;if(pts.length<2)return'';const a=pts[0],b=pts[pts.length-1];
 return svDraw(BL.courbe(pts.map(x=>x.v)),`${svF(p.unit,a.v)} ${BL.quand(a.d,today())}`,(c?p.n+', ':'')+svF(p.unit,b.v))}
function renderSuivi(){
 const t=today(),l=BL.perfs(sessions(),t).map(p=>({...p,c:BL.compare(p,t),last:p.pts[p.pts.length-1]}));
 const ratio=p=>p.c?(p.low?p.c.old/p.c.now:p.c.now/p.c.old):0;
 // les comparables d'abord, le plus gros progrès en tête ; puis les plus récents
 l.sort((a,b)=>ratio(b)-ratio(a)||b.last.d.localeCompare(a.last.d));
 let pg=svPage,head='',body='';const ex=pg.startsWith('ex:')?l.find(p=>'ex:'+p.key===pg):null;if(pg.startsWith('ex:')&&!ex)pg=svPage='';
 const mur=(h,p)=>`<p class="mur-h">${esc(h)}</p>${p?`<p class="mur-p">${esc(p)}</p>`:''}`,dn=done().filter(s=>s.date<=t),hot=svHot(l);
 const ps=seriesPoids().sort((a,b)=>a.d.localeCompare(b.d)),lp=ps[ps.length-1];
 const pr=lp&&[...ps].reverse().find(x=>x.d<=ymd(addD(parse(lp.d),-27))),pd=pr?Math.round((lp.v-pr.v)*10)/10:0;
 const p30=ps.filter(x=>x.d>=ymd(addD(new Date(),-29))).length,n30=dn.filter(s=>s.date>=ymd(addD(new Date(),-29))).length;
 const sub=p=>p.c?svDiff(p.unit,p.c).replace(/^./,c=>c.toUpperCase())+(p.c.same?' qu\'':' depuis ')+(p.c.same?BL.quand(p.c.oldDate,t):BL.quand(p.c.oldDate,t).replace(/^en /,'').replace(/^il y a /,'')):daysTo(p.last.d)<-28?`Pas refait depuis ${agoTxt(p.last.d).replace(/^il y a /,'')}`:'Trop récent pour comparer';
 const best=p=>p.c?svBest(p.unit,p.c.now,p.c.f):svBest(p.unit,p.last.v,p.last.f),row=(p,d)=>svLi('ex:'+p.key,p.n,d,best(p));
 if(!pg){
  const top=l.find(p=>p.c),first=dn.map(s=>s.date).sort()[0];
  if(!dn.length){head=mur('Ici, tu verras si tu deviens plus fort.','Il me faut juste tes premières séances.')+svDraw(BL.batons(0,true));body=`<button type="button" class="mb1" data-tab="semaine">Voir ma séance du jour</button>`}
  else if(top?.c.up)head=mur(`Tu es plus ${top.unit==='temps'?'rapide':'fort'}. ${svDiff(top.unit,top.c).replace(/^./,c=>c.toUpperCase())} en ${svWk(top.c)}.`)+svCurve(top,top.c);
  else if(top?.c.same)head=mur('Tu tiens ton niveau.')+svCurve(top,top.c);
  else if(top)head=mur(`Tu étais plus ${top.unit==='temps'?'rapide':'fort'} ${BL.quand(top.c.oldDate,t)}. On s'y remet ?`)+svCurve(top,top.c);
  else{const wait=l.length?21+daysTo(l.map(p=>p.pts[0].d).sort()[0]):0;
   head=mur(l.length?'Encore un peu de patience.':'Note tes charges, je te dirai si tu progresses.',l.length?(wait>0?`Je te dis si tu progresses dans ${wait} jour${wait>1?'s':''}, si tu refais les mêmes exercices.`:'Refais un exercice d\'il y a quelques semaines et je te dis si tu progresses.'):`${dn.length} séance${dn.length>1?'s':''} notée${dn.length>1?'s':''} depuis le ${fmtDay(parse(first)).replace(/\.$/,'')}, sans charge, répétition ni temps.`)+svDraw(BL.batons(n30,true))}
  // la page d'accueil reste courte : les 3 meilleurs, puis 4 portes d'entrée
  if(l.length)body+=`<div class="svtop">${l.slice(0,3).map(p=>row(p)).join('')}${l.length>3?svLi('tous','Tous mes exercices','',String(l.length)):''}</div>`;
  const nr=Object.keys(recHist()).length;if(nr)body+=svLi('records','Mes records','1RM et répétitions max',String(nr));
  const door=(p,x)=>`<button type="button" class="mb2" data-sv="${p}">${esc(x)}</button>`;
  body+=`<div class="svn">${dn.length?door('annee','Mon année')+door('chaud',hot.t)+door('face','Face-à-face'):''}${sessions().length?door('seances','Mes séances'):''}${door('poids','Mon poids')}</div>`}
 else{
  if(ex){const c=ex.c;head=mur(ex.n,`${best(ex)}.${c?(c.same?` Comme ${BL.quand(c.oldDate,t)}.`:` ${svDiff(ex.unit,c).replace(/^./,x=>x.toUpperCase())} qu'${BL.quand(c.oldDate,t)}.`):''}`)+(svCurve(ex,null)||svDraw(BL.batons(ex.pts.length,true)));
   body=`<ul class="svt">${ex.pts.slice().reverse().map(x=>`<li><span>${esc(parse(x.d).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:x.d.slice(0,4)===t.slice(0,4)?undefined:'numeric'}).replace(/^./,q=>q.toUpperCase()))}</span><b>${esc(svBest(ex.unit,x.v,x.f))}</b></li>`).join('')}</ul>`}
  else if(pg==='tous'){const g=l.filter(p=>p.c?.up).length;head=mur(g?`${g} exercice${g>1?'s':''} en progrès.`:'Tous tes exercices.',g?`Sur ${l.length} que tu as notés.`:'')+svDraw(BL.batons(g||l.length));body=l.map(p=>row(p,sub(p))).join('')}
  else if(pg==='records'||pg.startsWith('rm:')){const H=recHist(),dd=k=>fmtDay(parse(k)).replace(/\.$/,''),how=(o,p)=>o.unit==='kg'?`${p.reps>1?`${fmtKg(p.kg)} × ${p.reps}`:p.src==='test'?'1RM testé':'1RM noté'}, ${dd(p.d)}`:dd(p.d),o=H[pg.slice(3)];
   if(o){head=mur(o.exo.n,`${o.unit==='kg'?(o.best.reps>1?'1RM estimé : ':'1RM : '):'Record : '}${recF(o.unit,o.best.v)}, ${how(o,o.best).replace(/^1RM (testé|noté), /,'')}.`)+(svCurve({n:o.exo.n,unit:o.unit,pts:o.pts},null)||svDraw(BL.batons(o.pts.length,true)));
    body=`<ul class="svt rmh">${o.pts.slice().reverse().map(p=>`<li><span>${esc(dd(p.d))}<small>${p.src==='test'?'Test':p.src==='seance'?'En séance':'Noté par toi'}${o.unit==='kg'?`, ${esc(fmtNum(p.kg))} kg × ${p.reps}`:''}</small>${p.id?`<button type="button" class="mlk" data-rmdel="${esc(p.id)}">Supprimer</button>`:''}</span><b>${esc(recF(o.unit,p.v))}</b></li>`).join('')}</ul>`}
   else{const L=Object.values(H).sort((a,b)=>b.best.d.localeCompare(a.best.d));head=mur(L.length?`${L.length} record${L.length>1?'s':''}.`:'Pas encore de record.','Au-dessus de 1 répétition, le 1RM est estimé.')+svDraw(BL.batons(L.length,true));
    body=L.map(x=>svLi('rm:'+x.exo.id,x.exo.n,how(x,x.best),recF(x.unit,x.best.v))).join('')+(currentProgram()?`<button type="button" class="mb2 mb2w" data-pg="rec">Noter un record</button>`:'')}}
  else if(pg==='annee'){const A=svAnnee(t);head=A.head;body=A.body}
  else if(/^an:\d{4}-\d\d$/.test(pg)){const l=dn.filter(s=>s.date.startsWith(pg.slice(3))).sort((a,b)=>b.date.localeCompare(a.date)||(b.ts||0)-(a.ts||0)),nj=new Set(l.map(s=>s.date)).size,mn=l.reduce((a,s)=>a+num(s.dur),0);
   head=mur(`${moisNom(pg.slice(3))}.`,l.length?`${svN(l.length)} sur ${nj} jour${nj>1?'s':''}${mn?`, ${CG.duree(mn)} de sport`:''}.`:'Pas de séance ce mois-ci.')+svDraw(BL.batons(l.length,!l.length));body=l.map(logRow).join('')}
  else if(pg==='chaud')head=mur(hot.t+(hot.t.endsWith('?')?'':'.'),`${hot.d}. Record : ${hot.best}. Objectif : ${goal} séances par semaine.`)+svDraw(BL.semaines(Array.from({length:8},(_,i)=>(weekCounts()[ymd(addD(monday(new Date()),(i-7)*7))]||0)/goal),8),'8 dernières semaines','');
  else if(pg==='seances')head=mur(`${dn.length} séance${dn.length>1?'s':''} notée${dn.length>1?'s':''}.`,dn.length?`Depuis le ${parse(dn.map(s=>s.date).sort()[0]).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})}.`:'')+svDraw(BL.batons(n30,true),'Ces 30 derniers jours',`${n30} séance${n30>1?'s':''}`);
  else if(pg==='poids')head=mur(lp?`${fmtKg(lp.v)}.`:'Pas encore de pesée.',lp?(pr?(pd?`${fmtKg(Math.abs(pd))} de ${pd>0?'plus':'moins'} qu'${BL.quand(pr.d,t)}.`:`Comme ${BL.quand(pr.d,t)}.`):`Pesée du ${fmtDay(parse(lp.d)).replace(/\.$/,'')}.`):'Le matin, à jeun, une fois par semaine.')+svDraw(BL.batons(p30,true),lp?'Ces 30 derniers jours':'',lp?`${p30} pesée${p30>1?'s':''}`:'');
  else if(pg==='face'){const du=svDuel(svBack),mo=svRival(svBack).replace(/^.*?(?: de | d')/,'').replace(/^./,c=>c.toUpperCase());
   head=mur(du.t||'Pas encore d\'adversaire.',du.t?hot.t.replace(' ?','')+(hot.n?` : ${hot.d}.`:'.'):`Je n'ai pas de séance à comparer il y a ${svBack===30?'1 mois':svBack===61?'2 mois':'1 an'}.`)+svDraw(BL.batons(du.win,!du.win));
   body=(du.rows.length?`<div class="vsh"><span>${esc(mo)}</span><span>Aujourd'hui</span></div>`+du.rows.map(x=>`<div class="vs"><b${!x.up&&!x.same?' class="w"':''}>${esc(svF(x.unit,x.old))}</b><span>${esc(x.n)}</span><b${x.up?' class="w"':''}>${esc(svF(x.unit,x.now))}</b></div>`).join(''):'')
    +`<h2 class="svh">Choisir l'adversaire</h2><div class="seg" role="group" aria-label="Toi, il y a">${[[30,'1 mois'],[61,'2 mois'],[365,'1 an']].map(([v,x])=>`<button type="button" data-vs="${v}" aria-pressed="${v===svBack}">Il y a ${x}</button>`).join('')}</div>`}
 }
 $('svHead').innerHTML=head;$('svBody').innerHTML=body;
 for(const d of document.querySelectorAll('[data-svp]'))d.hidden=d.dataset.svp!==pg;
 // le retour prend la place du titre : rien ne bouge en haut d'une page à l'autre
 if(tab==='progres')$('hDate').innerHTML=pg?`<button type="button" class="mbk" data-svback>${history.state?.from==='tous'?'Tous mes exercices':history.state?.from==='records'?'Mes records':history.state?.from==='annee'?'Mon année':'Suivi'}</button>`:'Suivi';
}
const svN=n=>`${n} séance${n>1?'s':''}`;
const moisNom=(k,o={month:'long',year:'numeric'})=>parse(k+'-01').toLocaleDateString('fr-FR',o).replace(/^./,c=>c.toUpperCase());
// « Mon année » : une case par jour ; toucher un mois ouvre ses séances
function svAnnee(t){
 const y0=+t.slice(0,4),dn=done().filter(s=>s.date<=t),ys=dn.map(s=>+s.date.slice(0,4)),min=Math.min(y0,...ys),y=Math.min(y0,Math.max(min,svAn||y0)),a=BL.annee(dn,y,t);
 const top=a.mois.reduce((x,m)=>m.n>x.n?m:x),av=a.mois.filter(m=>m.n).length,prev=ys.filter(v=>v===y-1).length;
 const h=a.n?`${a.actifs} jour${a.actifs>1?'s':''} de sport en ${y}.`:`Pas encore de séance en ${y}.`;
 const p=a.n?`${svN(a.n)}${av>1?`. Ton plus gros mois : ${moisNom(top.k,{month:'long'}).toLowerCase()}, ${top.n}`:+a.first.slice(0,4)===y?`, depuis le ${parse(a.first).toLocaleDateString('fr-FR',{day:'numeric',month:'long'})}`:''}.`:prev?`Tu en as noté ${prev} en ${y-1}.`:'';
 const nav=(v,l,s)=>`<button type="button" data-an="${v}" aria-label="${l}"${v<min||v>y0?' disabled':''}>${s}</button>`;
 const lg=BL.FAMILLES.filter(([f])=>a.fam[f]||!a.n&&f!=='mobilite');
 return{head:`<p class="mur-h">${esc(h)}</p>${p?`<p class="mur-p">${esc(p)}</p>`:''}`+svDraw(BL.moisBatons(a.mois.map(m=>m.n)),'Janvier','Décembre'),
  body:`<div class="hw an-h"><h2>${y}</h2><div class="wnav">${nav(y-1,'Année précédente','‹')}${nav(y+1,'Année suivante','›')}</div></div>
   <ul class="an-l">${lg.map(([f,n])=>`<li><svg viewBox="-1 -1 12 12" aria-hidden="true">${BL.forme(f,0,0,0)}</svg>${esc(n)}${a.fam[f]?` <b>${a.fam[f]}</b>`:''}</li>`).join('')}</ul>
   <div class="an-g">${a.mois.map(m=>{const x=`<span><b>${esc(moisNom(m.k,{month:'long'}))}</b>${m.n?`<em>${m.n}</em>`:''}</span>${BL.moisCases(m,t)}`;
    return m.n?`<button type="button" data-sv="an:${m.k}" aria-label="${esc(moisNom(m.k))}, ${svN(m.n)}">${x}</button>`:`<div>${x}</div>`}).join('')}</div>`}}
function weekCounts(){const m={};for(const s of done()){const k=ymd(monday(parse(s.date)));m[k]=(m[k]||0)+1}return m}
// objectif d'une semaine selon ce qui a été noté dans « Ma situation change » : moins de séances demandées, ou 0 si elle a du repos complet
function weekGoal(mon){const a=ymd(mon),b=ymd(addD(mon,6)),l=Object.values(items).filter(x=>x.kind==='program').flatMap(x=>x.periodes||[]).filter(p=>p.from<=b&&(!p.to||p.to>=a));
 if(l.some(p=>p.type==='repos'))return 0;const r=l.filter(p=>p.type==='rythme').pop();return r?Math.min(goal,r.n):goal}
function streaks(){
 const wc=weekCounts(),cur=monday(new Date()),nb=w=>wc[ymd(w)]||0;
 let w=cur,n=0;
 // une semaine de repos ne compte pas, mais ne casse pas la série
 if(nb(w)<(weekGoal(w)||goal))w=addD(w,-7);
 for(;;w=addD(w,-7)){const g=weekGoal(w);if(nb(w)>=(g||goal))n++;else if(g)break}
 const keys=Object.keys(wc).sort();let best=0,run=0;
 if(keys.length){let x=parse(keys[0]);while(x<=cur){const g=weekGoal(x);if(nb(x)>=(g||goal)){run++;best=Math.max(best,run)}else if(g&&ymd(x)!==ymd(cur))run=0;x=addD(x,7)}}
 return{n,best:Math.max(best,n),wc};
}
const secs=t=>{if(!t)return 0;const p=String(t).trim().split(':').map(Number);if(p.some(isNaN))return 0;return p.reduce((a,b)=>a*60+b,0)};
const paceTxt=(dist,time)=>{const s=secs(time),d=+dist;if(!s||!d)return'';const p=s/d;return`${Math.floor(p/60)}:${pad(Math.round(p%60))} /km`};

/* ---------- rendu ---------- */
let tab='semaine', wStart=monday(new Date()), filter='';
function chip(s){
 const t=T[s.type]||TYPES[0];
 const plan=s.status!=='done';
 return `<button type="button" class="chip${plan?' plan':''}" style="--c:${t.c}" data-open="${esc(s.id)}">${tic(t,'sm')}${esc(t.n)}${s.dur?` · ${esc(s.dur)} min`:''}${plan?'<span class="ck">Faite ?</span>':''}</button>`;
}
let weekT='';
function render(){
 const {n,best,wc}=streaks();
 const curK=ymd(monday(new Date())),cw=wc[curK]||0,wg=weekGoal(monday(new Date()));
 weekT=wg?`Ma semaine : ${cw} sur ${wg}`:'Ma semaine';
 $('hMsg').innerHTML=!wg?`<b>Semaine de repos.</b> ${n?`Ta série de ${n} semaine${n>1?'s':''} est gardée.`:'Rien à tenir.'}`:cw>=wg?`<b>${cw>wg?'Objectif dépassé, bravo.':'Objectif de la semaine atteint.'}</b> ${n?`Série : ${n} semaine${n>1?'s':''} d'affilée.`:''}`
  :`<b>Encore ${wg-cw} séance${wg-cw>1?'s':''}</b> pour tenir ${n?`ta ${n+1}e semaine d'affilée`:'la semaine'}.`;
 renderWeek();renderLog();renderStats(n,best,wc);renderEvents();renderProgress();renderFood();renderProg();renderToday();renderMe();renderCal();
 for(const b of document.querySelectorAll('#goalSeg button'))b.setAttribute('aria-pressed',+b.dataset.g===goal);
 for(const b of document.querySelectorAll('#phSeg button'))b.setAttribute('aria-pressed',(b.dataset.ph==='1')===usePh());
 $('phNote').textContent=usePh()?'Avant une échéance, ton programme passe en affûtage (moins de volume), puis en récupération juste après. Les conseils nutrition suivent aussi.':'Tes séances restent telles quelles, même à l\'approche d\'une échéance. Le compte à rebours reste affiché.';
}
let selDay=today();
const DLW=['lundi','mardi','mercredi','jeudi','vendredi','samedi','dimanche'];
function dayLabel(k){const t=today();if(k===t)return "Aujourd'hui";if(k===ymd(addD(new Date(),1)))return'Demain';if(k===ymd(addD(new Date(),-1)))return'Hier';const d=parse(k);return d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}).replace(/^./,c=>c.toUpperCase())}
function sessCard(s){
 const t=T[s.type]||TYPES[0],plan=s.status!=='done',det=detail(s).filter(x=>!/^(intensité|forme)/.test(x));
 const canG=plan&&s.date===today()&&((s.ex||[]).some(e=>e.n)||s.type==='muscu'||s.type==='mobilite'),canT=!canG&&plan&&['savate','sparring','cardio'].includes(s.type)&&s.date===today();
 return `<div class="sess${plan?' plan':''}" style="--c:${t.c}"><button type="button" class="sess-m" data-open="${esc(s.id)}">${tic(t)}<span class="sess-t"><b>${esc(s.n||t.n)}</b><small>${esc([plan?'Prévue'+(s.h!=null?' à '+CG.hm(s.h):''):'Faite ✓',...det].join(' · '))}</small>${s.theme?`<small>${esc(s.theme)}</small>`:''}</span></button>${plan?`<div class="sess-a">${canG?`<button type="button" class="sa1" data-guide="${esc(s.id)}">Commencer</button>`:''}${canT?`<button type="button" class="sa2" data-start="${esc(s.id)}">Commencer</button>`:''}<button type="button" class="${canG?'sa2':'sa1'}" data-open="${esc(s.id)}">C'est fait</button></div>`:''}</div>`;
}
// en haut de l'accueil : la séance du jour (prévue à la main, sinon celle du programme)
// tout premier passage : aucune séance ni programme, et on est sûr d'avoir reçu les données du compte
const isNew=()=>(mode==='local'||synced)&&!sessions().length&&!Object.values(items).some(x=>x.kind==='program');
function renderToday(){
 const nw=isNew();$('v-semaine').classList.toggle('first',nw);document.documentElement.classList.toggle('first',nw);
 if(nw){$('todayProg').innerHTML=`<div class="mh"><h2>Tu veux travailler quoi ?</h2><p>Question 1 sur 4</p></div>${wzTiles(PD.SHOWN.map(pgSport),'sport')}<button type="button" class="mlk" data-wz="perso0">Créer mon propre programme</button><button type="button" class="mlk" data-add="${today()}">Noter une séance sans programme</button>`;
  renderWall(false,true);return}
 const t=today(),el=$('todayProg'),pl=sessions().filter(x=>x.date===t&&x.status!=='done'&&!x.prog).sort((a,b)=>(a.ts||0)-(b.ts||0))[0];
 const dn=done().filter(x=>x.date===t);
 if(pl){const ty=T[pl.type]||TYPES[0],ex=(pl.ex||[]).filter(e=>e.n).map(e=>[e.n,e.s&&e.r?`${e.s} × ${e.r}`:'',num(e.kg)]);
  if(!ex.length&&pl.type==='mobilite')ex.push(...mobSess().ex.map(e=>[e.exo.n,fmtDose(e),0]));
  el.innerHTML=heroHTML({t:ty.n,p:[pl.theme,pl.dur?pl.dur+' min':''],ex,btn:`data-guide="${esc(pl.id)}"`,l:'Commencer',lk:`data-open="${esc(pl.id)}"`})}
 else if(!el.innerHTML){
  el.innerHTML=dn.length?`<div class="mh"><h2>${esc([...new Set(dn.map(x=>(T[x.type]||TYPES[0]).n))].join(', '))}</h2><p>Séance du jour enregistrée.</p><div class="mh-l"><button type="button" class="mlk" data-open="${esc(dn[0].id)}">Voir ma séance</button><button type="button" class="mlk" data-add="${t}">Noter une autre séance</button></div></div>`
  :currentProgram()&&PE.periode(currentProgram(),'repos',t)?`<div class="mh"><h2>Repos complet</h2><p>Jusqu'au ${esc(jour(PE.periode(currentProgram(),'repos',t).to))}. Dors, marche, récupère : c'est là que tu progresses.</p></div>`
  :currentProgram()?`<div class="mh"><h2>Rien de prévu</h2><p>Récupère bien, ou bouge si tu en as envie.</p><button type="button" class="mb2" data-add="${t}">Prévoir une séance</button></div>`
  :`<div class="mh"><h2>Choisis ton programme</h2><p>Musculation, course ou sport de combat. Il remplit ta semaine tout seul.</p><button type="button" class="mb1" data-tab="programme">Choisir un programme</button><div class="mh-l"><button type="button" class="mlk" data-add="${t}">Prévoir une séance</button></div></div>`;
 }
 renderWall(dn.length>0,!!el.querySelector('.mb1:not([data-tab])'));
}
// séance à faire : titre, durée, exercices dépliables. ex : [nom, dose, charge]
let hexOpen=false;document.addEventListener('toggle',e=>{if(e.target?.id==='hEx')hexOpen=e.target.open},true);
function heroHTML(o){const ex=o.ex||[],k=ex.find(e=>e[2]>0);
 const p=[...o.p,ex.length?`${ex.length} exercice${ex.length>1?'s':''}`:''].filter(Boolean).join(', ');
 return `<div class="mh"><h2>${esc(o.t)}</h2><p>${esc((o.pre?o.pre+' ':'')+(p?p.replace(/^./,c=>c.toUpperCase())+'.':''))}${k?` Objectif : ${esc(k[0].toLowerCase())} à ${esc(fmtKg(k[2]))}.`:''}</p>
  <button type="button" class="mb1" ${o.btn}>${esc(o.l)}</button>
  <div class="mh-x">${ex.length?`<details class="mex" id="hEx"${hexOpen?' open':''}><summary>${ex.length>1?`Voir les ${ex.length} exercices`:'Voir l\'exercice'}</summary><ul>${ex.map(e=>`<li><span>${esc(e[0])}</span><b>${esc(e[1])}${e[2]>0?' à '+esc(fmtKg(e[2])):''}</b></li>`).join('')}</ul></details>`:''}
  ${o.lk?`<div class="mh-l"><button type="button" class="mlk" ${o.lk}>${o.lt||'Je l\'ai déjà faite'}</button></div>`:''}</div></div>`}
// le mur : un bâton par séance des 30 derniers jours, et ce que ça rapporte
let wallN=null,wallT=0;
function renderWall(doneToday,todo){
 const t=today(),from=ymd(addD(new Date(),-29)),dn=done().filter(s=>s.date<=t),n=dn.filter(s=>s.date>=from).length;
 const g=BL.gains(dn,t)[0],{n:sk}=streaks(),lt=dn.map(s=>s.date).sort().pop();
 const sub=!dn.length?isNew()?'Une séance faite, un bâton sur le mur. Quatre questions, et ton programme est prêt.':'Une séance faite, un bâton sur le mur.':!n?`Ta dernière séance date du ${parse(lt).toLocaleDateString('fr-FR',{day:'numeric',month:'long'})}. Une seule suffit pour repartir.`
  :(doneToday?'':'En 30 jours. ')+(g?`Et ça paie. ${g.n} : ${fmtKg(g.now)}, contre ${fmtNum(g.old)} ${BL.quand(g.oldDate,t)}.`:sk>1?`Et ${sk} semaines tenues de suite.`:'Chaque séance compte, garde le rythme.');
 // le nouveau bâton se trace quand une séance vient d'être enregistrée
 if(wallN!=null&&n===wallN+1&&doneToday)wallT=Date.now();
 const draw=Date.now()-wallT<1200;wallN=n;
 $('hWall').innerHTML=`${BL.batons(n,todo||!dn.length)}<p class="mur-h">${esc(BL.phrase({n,total:dn.length,doneToday,todo}))}</p><p class="mur-p">${esc(sub)}</p>`;
 if(draw)$('hWall').querySelector('.last')?.classList.add('draw');
}
// séances du programme pas encore faites, par jour, pour la semaine affichée (rien pour les jours passés)
function progDays(mon){
 const cur=currentProgram(),o={},t=today();if(!cur||!PE||!PD)return o;
 const k=ymd(mon),to=ymd(addD(mon,6));if(to<t||to<cur.start)return o;
 const wk=Math.floor((parse(k)-monday(parse(cur.start)))/(7*864e5)+.01)+1;if(wk<1||cur.weeks&&wk>cur.weeks)return o;
 const w=pgWeek&&ymd(pgWeek.mon)===k?pgWeek:PE.buildWeek({...cur,phase:null},PD,k<cur.start?cur.start:k);
 const pl=sessions().filter(x=>x.status!=='done'&&x.prog===cur.id&&x.date>=k&&x.date<=to);
 for(const s of w.sessions){const d=ymd(addD(mon,s.day));if(s.doneId||d<t||pl.some(x=>x.blk===s.key))continue;(o[d]??=[]).push(s)}
 return o}
// séance de mobilité type, pour une séance prévue à la main sans exercices
const mobSess=()=>PE.buildWeek({sport:'muscu',poste:'force',equip:0,level:currentProgram()?.level||'reg',perWeek:4,start:today(),clubDays:[]},PD,today()).sessions.find(s=>s.key==='mob');
// séance guidée d'une séance prévue : ses exercices, sinon ceux du programme, sinon ceux de la dernière fois
function gsGuide(x){
 if(gsFree(x))return;
 const cur=currentProgram(),ps=cur&&pgWeek?pgWeek.sessions.find(s=>!s.club&&s.ex?.length&&s.type===x.type):null;
 if(ps)return gsStart(cur,pgNow(cur,ps),pgWeek.week);
 const last=done().filter(s=>s.type===x.type&&(s.ex||[]).some(e=>e.n)).sort((a,b)=>b.date.localeCompare(a.date)||(b.ts||0)-(a.ts||0))[0];
 if(x.type==='mobilite')return gsStart(cur,mobSess(),1,x);
 if(last&&gsFree({...x,ex:last.ex.map(e=>({...e,r:e.r}))}))return;
 openForm(x,false);toast('Ajoute tes exercices pour lancer la séance guidée');
}
function renderWeek(){
 const end=addD(wStart,6),t=today();
 if(selDay<ymd(wStart)||selDay>ymd(end))selDay=t>=ymd(wStart)&&t<=ymd(end)?t:ymd(wStart);
 const cur=t>=ymd(wStart)&&t<=ymd(end);
 $('hWeekT').textContent=cur?weekT:(wStart.getMonth()===end.getMonth()?`${wStart.getDate()} au ${fmtDay(end)}`:`${fmtDay(wStart)} au ${fmtDay(end)}`);
 $('todayW').hidden=cur;$('hMsg').hidden=!cur;
 const pd=progDays(wStart),by={},evd={};for(const s of sessions())(by[s.date]??=[]).push(s);for(const e of events())(evd[e.date]??=[]).push(e);
 $('strip').innerHTML=DN.map((dn,i)=>{const d=addD(wStart,i),k=ymd(d),l=by[k]||[],np=(pd[k]||[]).length;
  const dots=l.slice(0,3).map(s=>`<i class="${s.status==='done'?'':'p'}" style="--c:${(T[s.type]||TYPES[0]).c}"></i>`).join('')+(evd[k]?'<i class="ev"></i>':'');
  const dn1=l.find(s=>s.status==='done');
  return `<button type="button" class="sd${k===t?' td':''}${k===selDay?' on':''}${dn1?' dn':l.length||np?' pv':''}" data-day="${k}" aria-pressed="${k===selDay}" aria-label="${esc(dayLabel(k))}, ${l.length+np} séance${l.length+np>1?'s':''}${dn1?', faite':''}"><span class="sd-n">${dn}</span><span class="sd-d">${d.getDate()}</span><span class="sd-o">${dots}</span></button>`}).join('');
 const k=selDay,l=(by[k]||[]).sort((a,b)=>(a.status==='done'?1:0)-(b.status==='done'?1:0)),ev=evd[k]||[];
 // aujourd'hui : déjà dans la carte « Séance du jour » en haut
 $('dayP').innerHTML=k===t?'':`<div class="dp-h"><h2>${esc(k===t?parse(k).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}).replace(/^./,c=>c.toUpperCase()):dayLabel(k))}</h2><button type="button" class="dp-add" data-add="${k}">Ajouter</button></div>`+
  ev.map(e=>`<button type="button" class="chip ev" data-ev="${esc(e.id)}">★ ${esc(e.name)}</button>`).join('')+
  (l.length||pd[k]?l.map(sessCard).join('')+(k===t?'':(pd[k]||[]).map(s=>`<div class="mrw"><b>${esc(s.n)}</b><small>Dans ton programme, ${s.dur} min</small></div>`).join('')):k===t&&!ev.length?'':`<div class="dp-e"><b>${k<t?'Pas de séance notée':'Repos'}</b><span>${k<t?'Tu as oublié de noter une séance ? Touche « Ajouter ».':k===t?'Rien de prévu aujourd\'hui.':'Rien de prévu ce jour-là.'}</span></div>`);
}
function detail(s){
 const p=[];
 if(s.dur)p.push(s.dur+' min');
 if(s.status==='done'&&s.int)p.push('intensité '+s.int+'/10');
 if(s.form)p.push('forme '+s.form+'/5');
 if((s.type==='savate'||s.type==='sparring')&&s.rounds)p.push(`${s.rounds} rounds${s.roundMin?' × '+s.roundMin+' min':''}`);
 if(s.type==='course'){if(s.sub)p.push(s.sub);if(s.dist)p.push(s.dist+' km');if(s.time)p.push(s.time);const pc=paceTxt(s.dist,s.time);if(pc)p.push(pc)}
 return p;
}
// une séance du journal : une ligne qui se déplie
function logRow(s){
 const d=parse(s.date),t=T[s.type]||TYPES[0],pl=s.status!=='done';
 const det=detail(s).filter(x=>!/^\d+ min$/.test(x)),ex=(s.ex||[]).filter(e=>e.n);
 return `<details class="jrow${pl?' pl':''}" style="--c:${t.c}"><summary>${tic(t)}<span class="jt"><b>${esc(t.n)}</b><small>${esc(d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric'}).replace(/^./,c=>c.toUpperCase()))}${pl?', prévue':''}</small></span><span class="jd">${s.dur?esc(s.dur)+' min':''}</span></summary>
   <div class="jb">${det.length?`<p class="jm">${esc(det.join(', ').replace(/^./,c=>c.toUpperCase()))}</p>`:''}${s.theme?`<p class="jm">Thème : ${esc(s.theme)}</p>`:''}
   ${ex.length?`<ul class="jex">${ex.map(e=>`<li><span>${esc(e.n)}</span><b>${esc(e.s||'?')} × ${esc(e.r||'?')}${e.kg?' à '+esc(num(e.kg)?fmtKg(num(e.kg)):e.kg+' kg'):''}</b>${e.done?`<small>Fait : ${esc(e.done)}</small>`:''}</li>`).join('')}</ul>`:''}
   ${s.note?`<p class="jn">${esc(s.note)}</p>`:''}${!det.length&&!ex.length&&!s.note&&!s.theme?'<p class="jm">Pas d\'autre détail noté.</p>':''}
   <button type="button" class="lk jedit" data-open="${esc(s.id)}">Modifier</button></div></details>`;
}
function renderLog(){
 const l=sessions().filter(s=>!filter||s.type===filter).sort((a,b)=>b.date.localeCompare(a.date)||(b.ts||0)-(a.ts||0));
 if(!l.length){$('log').innerHTML='<p class="empty">Aucune séance pour l\'instant. Note ta première depuis Aujourd\'hui.</p>';return}
 let m='',h='';
 for(const s of l){
  const d=parse(s.date),mk=d.toLocaleDateString('fr-FR',{month:'long',year:'numeric'});
  if(mk!==m){m=mk;h+=`<div class="month">${esc(mk)}</div>`}
  h+=logRow(s);
 }
 $('log').innerHTML=h;
}
function renderStats(n,best,wc){
 $('kStreak').textContent=n;$('kBest').textContent=best;
 const lim=ymd(addD(new Date(),-29));
 $('kMonth').textContent=done().filter(s=>s.date>=lim&&s.date<=today()).length;
 const cur=monday(new Date()),ws=Array.from({length:12},(_,i)=>addD(cur,(i-11)*7));
 const vals=ws.map(w=>wc[ymd(w)]||0),max=Math.max(goal+1,...vals);
 $('weeks').innerHTML=`<div class="goal" style="bottom:${goal/max*100}%"><em>objectif ${goal}</em></div>`+ws.map((w,i)=>`<div class="col"><span>${vals[i]||''}</span><b class="${i===11?'cur':vals[i]>=goal?'ok':''}" style="height:${vals[i]/max*100}%"></b></div>`).join('');
 $('weeksL').innerHTML=ws.map((w,i)=>`<span>${i%2?'':w.getDate()+'/'+(w.getMonth()+1)}</span>`).join('');
 const from=ymd(addD(cur,-21)),cnt={};for(const s of done())if(s.date>=from)cnt[s.type]=(cnt[s.type]||0)+1;
 const mx=Math.max(1,...Object.values(cnt));
 $('mix').innerHTML=TYPES.filter(t=>cnt[t.id]).map(t=>`<div class="row" style="--c:${t.c}"><span>${esc(t.n)}</span><div class="tr"><i style="width:${(cnt[t.id]||0)/mx*100}%"></i></div><b>${cnt[t.id]||0}</b></div>`).join('')||'<p class="note">Aucune séance ces 4 dernières semaines.</p>';
}

/* ---------- formulaire ---------- */
let edit=null, status='done';
$('tPick').innerHTML=TYPES.map(t=>`<button type="button" data-k="${t.id}" style="--c:${t.c}">${tic(t)}<span>${esc(t.n)}</span></button>`).join('');
$('fKind').innerHTML=TYPES.map(t=>`<option value="${t.id}">${esc(t.n)}</option>`).join('');
$('fType').innerHTML='<option value="">Tous les types</option>'+$('fKind').innerHTML;
function exRow(e={}){return `<div class="ex"><input aria-label="Exercice" placeholder="Squat" list="exNames" autocomplete="off" class="exn" value="${esc(e.n)}"><input aria-label="Séries" inputmode="numeric" placeholder="4" value="${esc(e.s)}"><input aria-label="Répétitions" inputmode="numeric" placeholder="8" value="${esc(e.r)}"><input aria-label="Charge en kg" inputmode="decimal" placeholder="60" value="${esc(e.kg)}"><button type="button" class="rmEx" aria-label="Retirer l'exercice">×</button></div>`}
function setStatus(s){status=s;for(const b of document.querySelectorAll('#stSeg button'))b.setAttribute('aria-pressed',b.dataset.s===s);for(const e of document.querySelectorAll('.done-only'))e.hidden=s!=='done'}
function lastOf(type,exclude){return done().filter(s=>s.type===type&&s.id!==exclude&&s.date<=today()).sort((a,b)=>b.date.localeCompare(a.date)||(b.ts||0)-(a.ts||0))[0]}
function lastEx(){const m={};for(const s of done().filter(s=>s.type==='muscu').sort((a,b)=>a.date.localeCompare(b.date)||(a.ts||0)-(b.ts||0)))for(const e of s.ex||[])if(e.n&&!e.test)m[e.n.trim().toLowerCase()]=e;return m}
function syncPick(){const k=$('fKind').value;for(const b of $('tPick').children)b.setAttribute('aria-pressed',b.dataset.k===k)}
function syncDur(){const v=$('fDur').value;for(const b of $('qDur').children)b.setAttribute('aria-pressed',b.dataset.dur===v)}
function syncRedo(){
 const l=!edit&&lastOf($('fKind').value);$('redoBox').hidden=!l;if(!l)return;
 $('redo').innerHTML=`↺ Comme la dernière fois<small>${esc(parse(l.date).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'short'}))} · ${esc([...detail(l).filter(x=>!/^(intensité|forme)/.test(x)),...(l.ex||[]).filter(e=>e.n).map(e=>e.n)].slice(0,5).join(' · ')||'reprendre les mêmes réglages')}</small>`;
}
function fillFrom(l){
 $('fDur').value=l.dur??'';$('fRounds').value=l.rounds??'';$('fRoundMin').value=l.roundMin??'';$('fTheme').value=l.theme??'';
 if(l.type==='course'){$('fSub').value=l.sub||'Footing';$('fDist').value=l.dist??''}
 if(l.type==='muscu')$('exList').innerHTML=(l.ex||[]).map(exRow).join('')||exRow();
 syncDur();updPace();
}
function syncKind(){const k=$('fKind').value;syncPick();syncRedo();$('xSavate').hidden=!(k==='savate'||k==='sparring');$('xMuscu').hidden=k!=='muscu';$('xCourse').hidden=k!=='course';$('lSub').hidden=k!=='course';if(k==='muscu'&&!$('exList').children.length)$('exList').innerHTML=exRow();updPace()}
const updPace=()=>{const p=paceTxt($('fDist').value,$('fTime').value);$('pace').textContent=p?'Allure : '+p:''};
function openForm(s,asDone){
 edit=s?.id||null;
 s=s||{};
 $('fTitle').textContent=edit?(asDone?'Valider la séance':'Modifier la séance'):'Nouvelle séance';
 const recent=sessions().sort((a,b)=>(b.ts||0)-(a.ts||0))[0];
 $('fDate').value=s.date||today();$('fKind').value=s.type||recent?.type||'savate';$('fSub').value=s.sub||'Footing';
 $('fDur').value=s.dur??'';$('fInt').value=s.int||6;$('oInt').value=$('fInt').value;$('fForm').value=s.form??'';
 $('fRounds').value=s.rounds??'';$('fRoundMin').value=s.roundMin??'';$('fTheme').value=s.theme??'';
 $('exList').innerHTML=(s.ex||[]).map(exRow).join('');
 $('fDist').value=s.dist??'';$('fTime').value=s.time??'';$('fNote').value=s.note??'';
 setStatus(asDone?'done':(s.status||(s.date&&s.date>today()?'planned':'done')));
 $('fDel').hidden=!edit;$('fDup').hidden=!edit;syncKind();syncDur();
 const names=new Set(['Squat','Développé couché','Soulevé de terre','Tractions','Développé militaire','Rowing barre','Fentes','Pompes','Gainage']);for(const e of Object.values(lastEx()))names.add(e.n.trim());
 $('exNames').innerHTML=[...names].map(n=>`<option value="${esc(n)}">`).join('');
 $('frm').classList.toggle('step1',!edit&&!s.type);if($('frm').classList.contains('step1'))for(const b of $('tPick').children)b.setAttribute('aria-pressed','false');
 if(!$('dlg').open)$('dlg').showModal();
}
function readForm(){
 const num=v=>v===''?'':+v;
 return{id:edit||'',kind:'session',status,date:$('fDate').value,type:$('fKind').value,sub:$('fKind').value==='course'?$('fSub').value:'',
  dur:num($('fDur').value),int:status==='done'?+$('fInt').value:'',form:status==='done'?$('fForm').value:'',
  rounds:num($('fRounds').value),roundMin:num($('fRoundMin').value),theme:$('fTheme').value.trim(),
  ex:[...$('exList').querySelectorAll('.ex')].map(r=>{const[a,b,c,d]=[...r.querySelectorAll('input')].map(i=>i.value.trim());return{n:a,s:b,r:c,kg:d,...(items[edit]?.ex?.some(x=>x.test&&x.n===a)?{test:true}:{})}}).filter(e=>e.n||e.s||e.r||e.kg),
  dist:num($('fDist').value),time:$('fTime').value.trim(),note:$('fNote').value.trim()};
}
const close=()=>{$('dlg').close();edit=null};

/* ---------- progrès ---------- */
const measures=()=>Object.values(items).filter(x=>x.kind==='measure');
const events=()=>Object.values(items).filter(x=>x.kind==='event'&&x.date).sort((a,b)=>a.date.localeCompare(b.date));
let period=182, selTest='', selEx='', selPerf='';
const fmtT=s=>{s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return h?`${h}:${pad(m)}:${pad(x)}`:`${m}:${pad(x)}`};
const fmtNum=v=>(Math.round(v*10)/10).toLocaleString('fr-FR');
const fmtKg=v=>fmtNum(v)+' kg';
const dShort=k=>parse(k).toLocaleDateString('fr-FR',{day:'numeric',month:'short'});
const num=v=>{const n=parseFloat(String(v??'').replace(',','.'));return isFinite(n)?n:0};
function group(o,label,pt){const k=String(label||'').trim().toLowerCase().replace(/\s+/g,' ');if(!k)return;(o[k]??={n:String(label).trim(),p:[]}).p.push(pt)}
function seriesPoids(){return measures().filter(m=>m.m==='poids'&&num(m.v)>0).map(m=>({d:m.date,v:num(m.v),id:m.id}))}
function seriesTest(){
 const o={};
 for(const m of measures())if(m.m==='test'&&num(m.v)>0)group(o,m.label||'Test',{d:m.date,v:num(m.v),id:m.id});
 for(const s of done())if(s.type==='course'&&s.sub==='Test chrono'&&secs(s.time)&&num(s.dist))group(o,fmtNum(num(s.dist))+' km',{d:s.date,v:secs(s.time),sid:s.id});
 return o;
}
function seriesMax(){
 const o={};
 for(const m of measures())if(m.m==='max'&&num(m.v)>0)group(o,m.label,{d:m.date,v:num(m.v),id:m.id});
 for(const s of done())if(s.type==='muscu'&&s.ex?.length){
  const best={};for(const e of s.ex){const kg=num(e.kg),k=String(e.n||'').trim();if(k&&kg>0&&(!best[k.toLowerCase()]||kg>best[k.toLowerCase()].kg))best[k.toLowerCase()]={n:k,kg}}
  for(const b of Object.values(best))group(o,b.n,{d:s.date,v:b.kg,sid:s.id});
 }
 return o;
}
// Tests physiques (m 'perf') : répétitions, secondes, rounds… ; les indicateurs du programme apparaissent même sans valeur.
function perfInds(){const c=typeof currentProgram==='function'&&currentProgram();return c?PE.indicators(c.sport,c.poste,PE.at(c,today()).equip,PE.withCustom(c,PD)).filter(i=>i.m==='perf'):[]}
function seriesPerf(){
 const o={};
 for(const i of perfInds()){const k=i.label.toLowerCase().replace(/\s+/g,' ');o[k]??={n:i.label,p:[],unit:i.unit,better:i.better}}
 for(const m of measures())if(m.m==='perf'&&num(m.v)>0){group(o,m.label,{d:m.date,v:num(m.v),id:m.id});const g=o[String(m.label).trim().toLowerCase().replace(/\s+/g,' ')];if(g&&!g.unit)g.unit=m.unit||''}
 return o;
}
const UNIT={reps:'',s:' s',rounds:' rounds',cm:' cm',m:' m',min:' min',palier:' (palier)'};
function nice(x){const p=10**Math.floor(Math.log10(x)),f=x/p;return(f<=1?1:f<=2?2:f<=2.5?2.5:f<=5?5:10)*p}
const svgEsc=esc;
function draw(box,pts,o){
 if(!pts.length){box.innerHTML=`<div class="none">${esc(o.empty)}</div>`;return}
 const W=box.clientWidth,H=box.clientHeight;if(!W)return;
 const L=48,R=14,Tp=16,B=24,iw=W-L-R,ih=H-Tp-B;
 const ts=pts.map(p=>parse(p.d).getTime()),now=parse(today()).getTime();
 // on part du premier point : pas de vide à gauche quand les données sont récentes
 let x0=Math.min(...ts),x1=Math.max(now,...ts);
 if(x1-x0<864e5*7){x0-=864e5*3;x1+=864e5*3}
 const l2=o.line2||[],vs=[...pts,...l2].map(p=>p.v);if(o.target)vs.push(o.target);
 let lo=Math.min(...vs),hi=Math.max(...vs);
 const span=Math.max(hi-lo,o.minSpan||1),mid=(lo+hi)/2;
 lo=mid-span*.6;hi=mid+span*.6;
 const st=nice(span*1.2/4);lo=Math.floor(lo/st)*st;hi=Math.ceil(hi/st)*st;
 if(o.zero||lo<0)lo=0;
 const X=t=>L+(t-x0)/(x1-x0)*iw,Y=v=>Tp+(1-(v-lo)/(hi-lo))*ih;
 let g='';
 for(let v=lo;v<=hi+st/1e3;v+=st)g+=`<line class="gl" x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${L-6}" y="${Y(v)+4}" text-anchor="end">${svgEsc(o.tick(v))}</text>`;
 // repères de mois
 const months=[];let m=new Date(x0);m=new Date(m.getFullYear(),m.getMonth()+1,1);
 while(m.getTime()<=x1){months.push(m);m=new Date(m.getFullYear(),m.getMonth()+1,1)}
 const every=Math.max(1,Math.ceil(months.length/Math.max(2,Math.floor(iw/70))));
 if(months.length>=2)months.forEach((d,i)=>{if(i%every)return;g+=`<text class="ax" x="${X(d.getTime())}" y="${H-4}" text-anchor="middle">${svgEsc(d.toLocaleDateString('fr-FR',{month:'short'}))}${d.getMonth()===0?' '+String(d.getFullYear()).slice(2):''}</text>`});
 else{g+=`<text class="ax" x="${L}" y="${H-4}">${svgEsc(new Date(x0).toLocaleDateString('fr-FR',{day:'numeric',month:'short'}))}</text><text class="ax" x="${W-R}" y="${H-4}" text-anchor="end">${svgEsc(new Date(x1).toLocaleDateString('fr-FR',{day:'numeric',month:'short'}))}</text>`}
 if(o.target)g+=`<line x1="${L}" x2="${W-R}" y1="${Y(o.target)}" y2="${Y(o.target)}" style="stroke:var(--red);stroke-width:2;stroke-dasharray:6 4"/><text x="${W-R}" y="${Y(o.target)-6}" text-anchor="end" style="font:600 12px var(--font);fill:var(--red)">${svgEsc(o.tlabel)}</text>`;
 const P=pts.map((p,i)=>[X(ts[i]),Y(p.v)]);
 if(l2.length)g+=`<path class="l2" d="${l2.map((p,i)=>(i?'L':'M')+X(parse(p.d).getTime()).toFixed(1)+' '+Y(p.v).toFixed(1)).join('')}"/>`;
 const at2=d=>{const q=l2.filter(p=>p.d<=d).pop();return q&&d>l2[0].d?`, gras seul ${o.fmt(Math.round(q.v*10)/10)}`:''};
 g+=`<path d="${P.map((q,i)=>(i?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1)).join('')}" style="fill:none;stroke:${o.color};stroke-width:2;stroke-linejoin:round;stroke-linecap:round"/>`;
 if(pts.length<=60)g+=P.map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="4" style="fill:${o.color};stroke:var(--card);stroke-width:2"/>`).join('');
 g+=`<line class="hx" y1="${Tp}" y2="${Tp+ih}" style="stroke:var(--mute);stroke-width:1;visibility:hidden"/><circle class="hc" r="6" style="fill:${o.color};stroke:var(--card);stroke-width:2;visibility:hidden"/><rect x="${L}" y="0" width="${iw}" height="${H}" fill="transparent" class="hit"/>`;
 box.innerHTML=`<svg role="img" aria-label="${esc(o.aria)}">${g}</svg><div class="tip" hidden></div>`;
 const svg=box.querySelector('svg'),tip=box.querySelector('.tip'),hx=svg.querySelector('.hx'),hc=svg.querySelector('.hc');
 const show=e=>{const r=svg.getBoundingClientRect(),x=e.clientX-r.left;let bi=0;P.forEach((q,i)=>{if(Math.abs(q[0]-x)<Math.abs(P[bi][0]-x))bi=i});const[q0,q1]=P[bi];
  hx.setAttribute('x1',q0);hx.setAttribute('x2',q0);hx.style.visibility='visible';hc.setAttribute('cx',q0);hc.setAttribute('cy',q1);hc.style.visibility='visible';
  tip.hidden=false;tip.textContent=`${dShort(pts[bi].d)} · ${o.fmt(pts[bi].v)}${at2(pts[bi].d)}`;const tw=tip.offsetWidth/2;tip.style.left=Math.min(Math.max(q0,tw),W-tw)+'px';tip.style.top=q1+'px'};
 const hide=()=>{tip.hidden=true;hx.style.visibility=hc.style.visibility='hidden'};
 svg.addEventListener('pointermove',show);svg.addEventListener('pointerdown',show);svg.addEventListener('pointerleave',hide);
}
function metric(id,pts,o){
 const el=$(id);
 pts=pts.slice().sort((a,b)=>a.d.localeCompare(b.d));
 const from=period?ymd(addD(new Date(),-period)):'';
 const vis=pts.filter(p=>p.d>=from);
 let h='';
 if(o.stat)h+=o.stat(vis);
 else if(pts.length){
  const last=pts[pts.length-1],first=vis[0]||last,dv=last.v-first.v;
  let dl='';
  if(vis.length>1&&Math.abs(dv)>1e-9){const good=o.better==='up'?dv>0:o.better==='down'?dv<0:false;dl=`<span class="delta${good?' good':''}">${dv>0?'+':'−'}${esc(o.fmt(Math.abs(dv)))} sur la période</span>`}
  h+=`<div class="stat"><span class="big">${esc(o.fmt(last.v))}</span><span class="note">le ${esc(dShort(last.d))}</span>${dl}</div>`;
 }
 if(o.extra)h+=o.extra;
 if(o.line2?.length)h+=`<div class="lg"><span><i style="--c:${o.color}"></i>${esc(o.names[0])}</span><span><i class="d"></i>${esc(o.names[1])}</span></div>`;
 h+=`<div class="chart"></div>`;if(o.hint)h+=`<p class="note">${esc(o.hint)}</p>`;
 if(pts.length&&!o.noRows)h+=`<details class="tbl"${o.openRows?' open':''}><summary>Voir les valeurs (${pts.length})</summary>${pts.slice().reverse().map(p=>`<button type="button" class="mrow" ${p.id?`data-m="${esc(p.id)}"`:`data-open="${esc(p.sid)}"`}><span>${esc(parse(p.d).toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'}))}</span><span>${esc(o.fmt(p.v))}${p.sid?' <span class="note">(séance)</span>':''}</span></button>`).join('')}</details>`;
 const wasOpen=el.querySelector('details.tbl')?.open;
 el.innerHTML=h;
 if(wasOpen&&el.querySelector('details.tbl'))el.querySelector('details.tbl').open=true;
 draw(el.querySelector('.chart'),vis,o);
}
function pickSel(sel,o,cur){
 const ks=Object.keys(o).sort((a,b)=>o[b].p.length-o[a].p.length||a.localeCompare(b));
 if(!ks.includes(cur))cur=ks[0]||'';
 $(sel).innerHTML=ks.length?ks.map(k=>`<option value="${esc(k)}">${esc(o[k].n)}</option>`).join(''):'<option value="">—</option>';
 $(sel).value=cur;$(sel).hidden=ks.length<2;
 return cur;
}
function renderProgress(){
 renderSuivi();
 for(const b of document.querySelectorAll('#perSeg button'))b.setAttribute('aria-pressed',+b.dataset.p===period);
 const lc='var(--jaune)',tc='light-dark(#248a3d,#30d158)';
 // poids
 const ne=focusEvent(),lim=ne&&ne.etype==='combat'&&num(ne.wlim)>0&&daysTo(ne.date)>=0?num(ne.wlim):0;
 const pp=seriesPoids().sort((a,b)=>a.d.localeCompare(b.d)),lastP=pp[pp.length-1];
 const me=profiles().find(p=>p.me),from=period?ymd(addD(new Date(),-period)):'';
 const fat=me&&pWeight(me)?BL.poidsGras(pp.filter(p=>p.d>=from),foods().filter(f=>f.date>=from).map(f=>dayBal(me,f.date))):[];
 metric('pPoids',pp,{color:lc,line2:fat,names:['Ton poids','Si tu ne perdais que du gras'],fmt:fmtKg,tick:v=>fmtNum(v),minSpan:2,target:lim||0,tlabel:lim?`limite ${fmtKg(lim)}`:'',better:lim&&lastP&&lastP.v>lim?'down':null,aria:'Évolution du poids',
  empty:'Ta courbe apparaîtra ici.',
  hint:pp.length&&!fat.length?'Coche tes repas dans Nutrition : une deuxième courbe montrera le gras perdu estimé.':'',
  extra:lim&&lastP?`<p class="note" style="margin:0">${lastP.v>lim?`Encore ${esc(fmtKg(lastP.v-lim))} à perdre`:'Sous la limite'} pour ${esc(ne.name)} (J-${daysTo(ne.date)}).</p>`:''});
 // chrono
 const so=seriesTest();selTest=pickSel('selTest',so,selTest);
 metric('pTest',so[selTest]?.p||[],{color:tc,fmt:fmtT,tick:fmtT,minSpan:20,better:'down',aria:'Évolution du chrono',
  empty:'Pas encore de test. Choisis un parcours fixe (par ex. 5 km) et refais-le toutes les 4 à 6 semaines. Ajoute le temps avec « + Test » ou en notant une course au format « Test chrono ».'});
 // charges
 const mo=seriesMax();selEx=pickSel('selEx',mo,selEx);
 metric('pMax',mo[selEx]?.p||[],{color:lc,fmt:fmtKg,tick:v=>fmtNum(v),minSpan:5,better:'up',aria:'Évolution de la charge max',
  empty:'Pas encore de charge. Elles viennent de tes séances de muscu (exercice + kg) ou d\'un record ajouté avec « + Record ».'});
  // tests physiques
 const po=seriesPerf();selPerf=pickSel('selPerf',po,selPerf);const pg=po[selPerf];
 metric('pPerf',pg?.p||[],{color:tc,fmt:v=>fmtNum(v)+(UNIT[pg?.unit]??''),tick:v=>fmtNum(v),minSpan:5,better:pg?.better||'up',aria:'Évolution du test',
  empty:'Pas encore de valeur. Fais le test (au même moment de la semaine, bien échauffé) et note le résultat avec « + Test ».'});
 // régularité
 const wc=weekCounts(),cur=monday(new Date()),ks=Object.keys(wc).sort();
 let start=period?monday(addD(new Date(),-period)):(ks.length?parse(ks[0]):cur);
 const wp=[];for(let w=start;w<=cur;w=addD(w,7))wp.push({d:ymd(w),v:wc[ymd(w)]||0});
 const hasAny=done().length>0;
 metric('pReg',hasAny?wp:[],{color:lc,fmt:v=>`${v} séance${v>1?'s':''}`,tick:v=>Number.isInteger(v)?String(v):'',minSpan:goal,zero:true,target:goal,tlabel:`objectif ${goal}`,noRows:true,aria:'Séances par semaine',
  empty:'Les séances faites apparaîtront ici, semaine par semaine.',
  stat:vis=>{if(!hasAny||!vis.length)return'';const full=vis.filter(p=>p.d!==ymd(cur)),avg=full.length?full.reduce((a,p)=>a+p.v,0)/full.length:vis[0].v,ok=full.filter(p=>p.v>=goal).length;
   return `<div class="stat"><span class="big">${esc(fmtNum(avg))}</span><span class="note">séances / semaine en moyenne</span>${full.length?`<span class="delta">${ok} semaine${ok>1?'s':''} tenue${ok>1?'s':''} sur ${full.length}</span>`:''}</div>`}});
}

/* ---------- échéances ---------- */
const ETYPE={combat:'Combat',course:'Course',evenement:'Événement'};
const PH={base:{n:'Fond',c:'#8e8e93'},prep:{n:'Préparation',c:'#007aff'},aff:{n:'Affûtage',c:'#c93400'},jour:{n:'Jour J',c:'#ff3b30'},recup:{n:'Récupération',c:'#248a3d'}};
const RULE={combat:{prep:56,aff:7,rec:7},course:{prep:56,aff:10,rec:5},evenement:{prep:28,aff:3,rec:2}};
const daysTo=k=>Math.round((parse(k)-parse(today()))/864e5);
const rule=e=>RULE[e.etype]||RULE.evenement;
function phase(e){const r=rule(e),d=daysTo(e.date);if(d===0)return'jour';if(d<0)return -d<=r.rec?'recup':null;if(d<=r.aff)return'aff';if(d<=r.prep)return'prep';return'base'}
function advice(e,p){
 const c=e.etype==='combat';
 return{base:'Construis la base : régularité, technique, volume modéré. La préparation spécifique commencera '+rule(e).prep/7+' semaines avant.',
  prep:c?'Préparation : monte en intensité, sparring et assauts réguliers, travail des rounds à la durée de la compétition.':'Préparation : séances spécifiques (fractionné, allure cible) et sortie longue chaque semaine.',
  aff:c?'Affûtage : on baisse le volume, on garde des touches d\'intensité courtes, on dort bien'+(num(e.wlim)?' et on surveille la pesée':'')+'.':'Affûtage : volume réduit, quelques rappels d\'allure, sommeil et alimentation soignés.',
  jour:'C\'est le jour J. Bonne chance !',
  recup:'Récupération : séances légères, mobilité, on écoute le corps avant de relancer.'}[p]||'';
}
const cdTxt=d=>d===0?'Jour J':d>0?`J-${d}`:`J+${-d}`;
// préparation / affûtage / récupération : désactivable dans le profil (réglage phases:false)
const usePh=()=>items.settings?.phases!==false;
function focusEvent(){const ev=events();return ev.find(e=>daysTo(e.date)>=0)||ev.filter(e=>phase(e)==='recup').pop()||null}
function evCard(e){
 const d=daysTo(e.date),p=usePh()?phase(e):null,r=rule(e),ph=PH[p];
 const tot=r.prep+r.rec,pos=d>r.prep||d<-r.rec?null:(r.prep-d)/tot*100;
 return `<button type="button" class="evc" data-ev="${esc(e.id)}">
  <div class="note">${esc(ETYPE[e.etype]||'Événement')}${e.cat?', '+esc(e.cat):''}, ${esc(parse(e.date).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'}))}</div>
  <h3>${esc(e.name)}</h3>
  ${ph?`<p style="margin:10px 0 0"><span class="ph" style="--pc:${ph.c}">${esc(ph.n)}</span></p><p class="m" style="margin:6px 0 0">${esc(advice(e,p))}</p>`:''}
  ${usePh()?`<div class="tl" aria-hidden="true"><i style="flex:${r.prep-r.aff};background:rgba(255,255,255,.4)"></i><i style="flex:${r.aff};background:var(--jaune)"></i><i style="flex:${r.rec};background:rgba(255,255,255,.75)"></i>${pos!=null?`<span class="now" style="left:calc(${pos}% - 1px)"></span>`:''}</div>
  <div class="tll"><span style="left:0">J-${r.prep}</span><span style="left:${(r.prep-r.aff)/tot*100}%">J-${r.aff}</span><span style="left:${r.prep/tot*100}%">J</span><span style="left:100%">J+${r.rec}</span></div>
  <p class="note" style="margin:2px 0 0"><span style="color:rgba(255,255,255,.4)">■</span> Préparation <span style="color:var(--jaune)">■</span> Affûtage <span style="color:rgba(255,255,255,.75)">■</span> Récupération</p>`:''}
 </button>`;
}
function renderEvents(){
 const ev=events(),f=focusEvent();
 if(!ev.length){$('evNext').innerHTML='';$('evList').innerHTML='';return}
 $('evNext').innerHTML=f?evCard(f):'';
 const up=ev.filter(e=>e!==f&&daysTo(e.date)>=0),past=ev.filter(e=>e!==f&&daysTo(e.date)<0).reverse();
 const row=e=>`<button type="button" class="card" data-ev="${esc(e.id)}"><div class="t"><span>${esc(e.name)}</span><span class="note">${esc(cdTxt(daysTo(e.date)))}</span></div><div class="m">${esc(ETYPE[e.etype]||'Événement')}${e.cat?', '+esc(e.cat):''}, ${esc(parse(e.date).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}))}</div>${e.note?`<div class="m">${esc(e.note)}</div>`:''}</button>`;
 $('evList').innerHTML=(up.length?'<div class="month">À venir</div>'+up.map(row).join(''):'')+(past.length?'<div class="month">Passées</div>'+past.map(row).join(''):'');
}

/* ---------- formulaires mesure / échéance ---------- */
let medit=null,eedit=null;
const M_LBL={poids:['','Poids (kg)','72,5','decimal'],test:['Test (ex. 5 km, 3 km)','Temps (mm:ss ou h:mm:ss)','24:30','numeric'],max:['Exercice','Charge (kg)','80','decimal'],perf:['Test (ex. Pompes en 1 min)','Résultat (nombre)','30','decimal']};
function syncM(){
 const k=$('mKind').value,c=M_LBL[k];
 $('lmLabel').hidden=k==='poids';$('lmLabel').firstChild.textContent=c[0];$('lmVal').firstChild.textContent=c[1];
 $('mVal').placeholder=c[2];$('mVal').inputMode=c[3];$('mLabel').required=k!=='poids';
 const names=k==='test'?Object.values(seriesTest()).map(x=>x.n):k==='max'?Object.values(seriesMax()).map(x=>x.n):k==='perf'?Object.values(seriesPerf()).map(x=>x.n):[];
 if(k==='max')for(const n of['Squat','Développé couché','Soulevé de terre','Tractions lestées','Développé militaire'])if(!names.some(x=>x.toLowerCase()===n.toLowerCase()))names.push(n);
 $('mList').innerHTML=names.map(n=>`<option value="${esc(n)}">`).join('');
}
function openM(m,kind){
 medit=m?.id||null;m=m||{m:kind||'poids'};
 $('mTitle').textContent=medit?'Modifier la mesure':'Nouvelle mesure';
 $('mKind').value=m.m;$('mDate').value=m.date||today();
 const so=seriesTest(),mo=seriesMax();
 $('mLabel').value=m.label??(m.m==='test'?(so[selTest]?.n||'5 km'):m.m==='max'?(mo[selEx]?.n||''):m.m==='perf'?(seriesPerf()[selPerf]?.n||''):'');
 $('mVal').value=m.m==='test'?(m.raw||(m.v?fmtT(m.v):'')):(m.v!=null?String(m.v).replace('.',','):'');
 $('mDel').hidden=!medit;syncM();$('mdlg').showModal();
}
$('mKind').onchange=()=>{const k=$('mKind').value;$('mLabel').value=k==='test'?'5 km':'';syncM()};
$('mVal').oninput=()=>$('mVal').setCustomValidity('');
$('mfrm').addEventListener('submit',e=>{
 e.preventDefault();
 const k=$('mKind').value,raw=$('mVal').value.trim(),v=k==='test'?secs(raw):num(raw);
 if(!(v>0)){$('mVal').setCustomValidity(k==='test'?'Format attendu : 24:30':'Entre un nombre, par ex. 72,5');$('mVal').reportValidity();return}
 if(!$('mDate').value)return;
 const label=k==='poids'?'':$('mLabel').value.trim();
 const it={id:medit||uid(),kind:'measure',m:k,date:$('mDate').value,v,label,raw:k==='test'?raw:'',ts:items[medit]?.ts||Date.now()};
 if(k==='perf'){const g=seriesPerf()[label.toLowerCase().replace(/\s+/g,' ')];it.unit=g?.unit||'';selPerf=label.toLowerCase().replace(/\s+/g,' ')}
 if(k==='test')selTest=label.toLowerCase().replace(/\s+/g,' ');if(k==='max')selEx=label.toLowerCase().replace(/\s+/g,' ');
 $('mdlg').close();medit=null;put(it);
});
$('mCancel').onclick=()=>$('mdlg').close();
function syncE(){const c=$('eType').value==='combat';$('leCat').hidden=!c;$('leLim').hidden=!c}
function openE(ev){
 eedit=ev?.id||null;ev=ev||{};
 $('eTitle').textContent=eedit?'Modifier l\'échéance':'Nouvelle échéance';
 $('eName').value=ev.name||'';$('eDate').value=ev.date||'';$('eType').value=ev.etype||'combat';
 $('eCat').value=ev.cat||'';$('eLim').value=ev.wlim??'';$('eNote').value=ev.note||'';
 $('eDel').hidden=!eedit;syncE();$('edlg').showModal();
}
$('eType').onchange=syncE;
$('efrm').addEventListener('submit',e=>{
 e.preventDefault();if(!$('eName').value.trim()||!$('eDate').value)return;
 const c=$('eType').value==='combat';
 const it={id:eedit||uid(),kind:'event',name:$('eName').value.trim(),date:$('eDate').value,etype:$('eType').value,cat:c?$('eCat').value.trim():'',wlim:c&&$('eLim').value!==''?+$('eLim').value:'',note:$('eNote').value.trim(),ts:items[eedit]?.ts||Date.now()};
 $('edlg').close();eedit=null;put(it);
});
$('eCancel').onclick=()=>$('edlg').close();
$('addEv').onclick=()=>openE(null);
for(const[bid,dlg,get]of[['mDel','mdlg',()=>medit],['eDel','edlg',()=>eedit]]){
 const b=$(bid);
 b.onclick=()=>{if(b.dataset.sure){const id=get();$(dlg).close();drop(id)}else{b.dataset.sure=1;b.textContent='Confirmer la suppression'}};
 $(dlg).addEventListener('close',()=>{b.dataset.sure='';b.textContent='Supprimer';if(dlg==='mdlg')medit=null;else eedit=null});
}
$('selTest').onchange=()=>{selTest=$('selTest').value;renderProgress()};
$('selEx').onchange=()=>{selEx=$('selEx').value;renderProgress()};
$('selPerf').onchange=()=>{selPerf=$('selPerf').value;renderProgress()};
let rzT,rzW=0;const rzF=()=>{clearTimeout(rzT);rzT=setTimeout(()=>{if(tab==='progres')renderProgress()},120)};addEventListener('resize',rzF);try{new ResizeObserver(()=>{const w=$('v-progres').clientWidth;if(w&&w!==rzW){rzW=w;rzF()}}).observe($('v-progres'))}catch(e){}

/* ---------- nutrition ---------- */
const HAB=[{k:'prot',n:'Protéines à chaque repas',s:'Protéines',d:'Viande, poisson, œufs, laitages ou légumineuses'},
 {k:'veg',n:'Fruits et légumes',s:'Fruits & légumes',d:'Au moins 5 portions dans la journée'},
 {k:'clean',n:'Pas d\'écart',s:'Sans écart',d:'Ni sucreries, ni alcool, ni fast-food'},
 {k:'sport',n:'Bien mangé autour de la séance',s:'Autour de la séance',d:'Repas 2 à 3 h avant, collation ou repas après'}];
let wGoal=2.5,nedit=null;
const foodOf=k=>items['food-'+k];
const foods=()=>Object.values(items).filter(x=>x.kind==='food'&&x.date);
const fmtNum2=v=>(Math.round(v*100)/100).toLocaleString('fr-FR');
const fmtL=v=>(Math.round(v*100)/100).toLocaleString('fr-FR')+' L';
const hasSess=k=>sessions().some(s=>s.date===k);
const habsFor=k=>hasSess(k)||foodOf(k)?.h?.sport?HAB:HAB.filter(h=>h.k!=='sport');
function fScore(k){const f=foodOf(k);if(!f)return null;const ms=mealsFor(k),wa=num(f.water)>=wGoal?1:0;
 if(ms.length)return(ms.filter(m=>f.m?.[m.k]==='ok').length+wa)/(ms.length+1);
 if(Object.values(f.h||{}).some(Boolean)){const hs=habsFor(k);return(hs.filter(h=>f.h?.[h.k]).length+wa)/(hs.length+1)}
 return wa}
const scCls=v=>v==null?'':v>=.8?'sc-good':v>=.5?'sc-mid':'sc-low';
const pct=v=>Math.round(v*100)+' %';
const avgOf=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const dLong=k=>parse(k).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
// écart : ce qui a été mangé à la place, avec des calories à peu près (food.x = {midi:{n,kc}})
const XK=[[400,'Léger'],[700,'Normal'],[1000,'Copieux'],[1500,'Énorme']];
// protéines d'un écart : la valeur notée, sinon environ 15 % des calories (repas courant)
const xProt=x=>num(x?.pr)>0?num(x.pr):Math.round(num(x?.kc)*.15/4);
const xFields=(s,x)=>`<div class="xf" data-xf="${s}"><label>À la place, j'ai mangé<input type="text" data-xn value="${esc(x?.n||'')}" placeholder="Ex. kebab frites"></label><label>Calories, à peu près<input type="number" data-xk inputmode="numeric" min="0" max="6000" value="${num(x?.kc)||''}" placeholder="Ex. 900"></label><div class="xq">${XK.map(([v,n])=>`<button type="button" data-xq="${v}">${n}<small>${v}</small></button>`).join('')}</div><label>Protéines en g, si tu sais<input type="number" data-xp inputmode="numeric" min="0" max="400" value="${num(x?.pr)||''}" placeholder="${num(x?.kc)?'Sinon je compte '+xProt({kc:x.kc})+' g':'Sinon je les estime'}"></label></div>`;
const xRead=b=>({n:b.querySelector('[data-xn]').value.trim(),kc:clamp(Math.round(num(b.querySelector('[data-xk]').value)),0,6000)||'',pr:clamp(Math.round(num(b.querySelector('[data-xp]').value)),0,400)||''});
const xTxt=x=>['écart',[x?.n,num(x?.kc)?num(x.kc).toLocaleString('fr-FR')+' kcal, '+(num(x.pr)?'':'≈ ')+xProt(x)+' g de protéines':'calories à noter'].filter(Boolean).join(', ')].filter(Boolean).join(' : ');
document.addEventListener('click',e=>{const q=e.target.closest('[data-xq]');if(!q)return;const i=q.closest('.xf').querySelector('[data-xk]');i.value=q.dataset.xq;i.dispatchEvent(new Event('change',{bubbles:true}))});
function putFood(k,p){const o=foodOf(k)||{id:'food-'+k,kind:'food',date:k,water:0,h:{},note:'',ts:Date.now()};put({...o,...p,h:{...(o.h||{}),...(p.h||{})},m:{...(o.m||{}),...(p.m||{})},x:{...(o.x||{}),...(p.x||{})}})}
function nTips(){
 const f=focusEvent(),p=f&&usePh()?phase(f):null,c=f?.etype==='combat',t=[];
 if(hasSess(today()))t.push('Séance aujourd\'hui : bois un peu plus que d\'habitude (environ un demi-litre par heure d\'effort) et prévois un vrai repas ou une collation dans les 2 heures qui suivent.');
 const P={prep:'Phase de préparation : la charge monte, garde des féculents les jours de séance, c\'est ton carburant.',
  aff:c?'Affûtage : approche la limite de poids progressivement, sans régime brutal ni déshydratation volontaire. Rien de nouveau dans l\'assiette.':'Affûtage : repas habituels, un peu plus de féculents les 2 ou 3 derniers jours, rien de nouveau le jour J.',
  jour:'Jour J : repas habituel environ 3 heures avant, puis de l\'eau par petites gorgées.',
  recup:'Récupération : protéines et féculents dans les heures qui suivent l\'effort, et réhydrate-toi bien.'};
 if(P[p])t.push(P[p]);
 if(!t.length)t.push('Vise simple : des protéines à chaque repas, des fruits et légumes, de l\'eau tout au long de la journée. La régularité compte plus que la perfection.');
 return t;
}
function renderFood(){
 const k=today(),f=foodOf(k),w=num(f?.water);
 const me0=profiles().find(p=>p.me),dp0=me0&&pWeight(me0)&&mealsFor(k).length?dayPlan(me0,k):null;
 $('nToday').innerHTML=todayMeals(k,f)+(dp0&&!dp0.x?macroWarn(me0,k,dp0):'')
  +`<div class="nwt"><div><b>Eau : ${esc(fmtNum2(w))} L sur ${esc(fmtNum(wGoal))}</b>${waterSvg(w)}</div><button type="button" class="mb2" data-water="0.25" aria-label="Ajouter un verre d'eau (25 cl)">+ 1 verre</button></div>${w>0?'<button type="button" class="mlk" data-water="-0.25">Retirer un verre</button>':''}`;
 const nmO=$('nMore').querySelector('details')?.open;
 $('nMore').innerHTML=dp0?`<details class="mex mrow1"${nmO?' open':''}><summary>Glucides et lipides</summary><div class="ggs">${macroInfo(me0,k,dp0)}${dp0.x?'<p class="note">Sans compter ton écart.</p>':''}</div></details>`:'';
 $('nNoteB').innerHTML=`<button type="button" class="mli" data-nd="${k}"><span><b>Ma note du jour</b><small>${f?.note?esc(f.note):'Faim, fringales, ressenti'}</small></span></button>`;
 // semaine
 const ws=monday(new Date()),days=Array.from({length:7},(_,i)=>ymd(addD(ws,i)));
 const sco=days.map(d=>d<=k?fScore(d):null),avg=avgOf(sco.filter(v=>v!=null));
 const lavg=avgOf(Array.from({length:7},(_,i)=>fScore(ymd(addD(ws,i-7)))).filter(v=>v!=null));
 const nd=sco.filter(v=>v!=null).length;
 const good=sco.filter(v=>v!=null&&v>=.8).length;
 renderFat();
 $('nWeek').innerHTML=`<p class="note">${avg==null?'Rien de noté pour l\'instant.':`${good?good:'Aucune'} journée${good>1?'s':''} bien tenue${good>1?'s':''} sur ${nd} notée${nd>1?'s':''}${lavg!=null?`, ${lavg>avg+.02?'un peu moins bien que':avg>lavg+.02?'mieux que':'comme'} la semaine dernière`:''}.`}</p>
  <div class="nweek">${days.map((d,i)=>{const v=sco[i];return`<button type="button" class="${d===k?'today ':''}${v>=.8?'ok':''}" data-nd="${d}"${d>k?' disabled':''} aria-label="${esc(dLong(d))}${v==null?'':v>=.8?', bien tenue':', en partie tenue'}"><span class="tr"><i style="height:${v==null?0:Math.max(6,v*100)}%"></i></span>${DN[i]}</button>`}).join('')}</div>
  <p class="note">Une journée bien tenue : repas prévus suivis et objectif d'eau atteint. Touche un jour pour le compléter.</p>`;
 // poids
 const ps=seriesPoids().sort((a,b)=>a.d.localeCompare(b.d)),lp=ps[ps.length-1];
 let wh='';
 if(!lp)wh='<p class="note">Aucune pesée pour l\'instant. Une pesée par semaine, le matin à jeun, suffit pour suivre la tendance.</p>';
 else{
  const lim=ymd(addD(parse(lp.d),-6)),ref=[...ps].reverse().find(p=>p.d<=lim);
  let dl='';if(ref){const df=lp.v-ref.v,nj=Math.round((parse(lp.d)-parse(ref.d))/864e5);dl=`${df>0?'+':df<0?'−':'±'}${esc(fmtKg(Math.abs(df)))} en ${nj} jours`}
  wh=`<div class="stat"><span class="big">${esc(fmtKg(lp.v))}</span><span class="delta">${dl?dl+' · ':''}pesée du ${esc(fmtDay(parse(lp.d)))}</span></div>`;
  const ev=focusEvent(),dd=ev?daysTo(ev.date):-1;
  if(ev&&ev.etype==='combat'&&num(ev.wlim)>0&&dd>=0){
   const gap=lp.v-num(ev.wlim);
   if(gap>0){const rate=gap/Math.max(dd/7,1/7);
    wh+=`<p class="ntip">${esc(ev.name)} (${esc(cdTxt(dd))}) : encore <b>${esc(fmtKg(gap))}</b> pour passer sous ${esc(fmtKg(num(ev.wlim)))}, soit environ ${esc(fmtKg(rate))} par semaine.</p>`+
     (rate>1?'<p class="ntip" style="color:var(--tx)">C\'est un rythme élevé. Mieux vaut en parler à ton coach ou à un diététicien du sport plutôt que de couper brutalement.</p>':'<p class="note">Rythme raisonnable : continue doucement, sans sauter de repas.</p>')}
   else wh+=`<p class="ntip">Tu es sous la limite de ${esc(fmtKg(num(ev.wlim)))} pour ${esc(ev.name)}. Garde le cap.</p>`;
  }
 }
 $('nWeight').innerHTML=wh+'<button type="button" class="mb2 mb2w" data-addm="poids">Ajouter une pesée</button>';
 renderMeals();
 $('nTips').innerHTML=nTips().map(t=>`<p class="ntip">${esc(t)}</p>`).join('');
 for(const b of document.querySelectorAll('#wgSeg button'))b.setAttribute('aria-pressed',+b.dataset.wg===wGoal);
 renderHomeFood(k,f,w);nHead();
}
// eau : un toucher = un verre de 25 cl
function waterSvg(w){const n=Math.max(4,Math.round(wGoal/.25)),on=Math.min(n,Math.round(w/.25));
 return `<svg class="wtk" viewBox="0 0 ${n*18} 44" style="--n:${n}" aria-hidden="true">${Array.from({length:n},(_,i)=>`<path class="${i<on?'on':''}" d="M${7+i*18} 4${i<on?`Q${7+i*18+(i%3-1)*2} 22 ${7+i*18+(i%2?1:-1)} 40`:'V40'}"/>`).join('')}</svg>`}
// ce que le mur dit de la nutrition, selon la page ouverte
// jauge du mur : prévu sur besoin, le trait marque le besoin
const mGauge=(l,v,need,u)=>{const f=x=>Math.round(x).toLocaleString('fr-FR'),r=need?v/need:0;
 return`<div class="mg"><span>${esc(l)}</span><b>${f(v)}<small> sur ${f(need)} ${u}</small></b><div class="mg-t" role="meter" aria-label="${esc(l)}" aria-valuemin="0" aria-valuemax="${Math.round(need)}" aria-valuenow="${Math.round(v)}"><i style="width:${Math.min(100,r*80)}%"></i><em></em></div></div>`};
function nHead(){
 // même hauteur pour les trois sous-onglets : la ligne jaune ne bouge pas quand on change
 const el=$('nHead');el.style.minHeight='';if(tab==='nutrition')el.style.minHeight=Math.max(...['jour','semaine','courses'].map(s=>{nHeadOf(s);return el.offsetHeight}))+'px';nHeadOf(nSeg)}
document.fonts?.addEventListener?.('loadingdone',()=>{if(tab==='nutrition')nHead()});
function nHeadOf(nSeg){
 const mur=(h,p)=>`<p class="mur-h">${esc(h)}</p>${p?`<p class="mur-p">${esc(p)}</p>`:''}`,k=today();
 let h='';
 if(nSeg==='jour'){
  const f=foodOf(k),ms=mealsFor(k),left=['pdj','midi','col','soir'].map(x=>ms.find(m=>m.k===x)).filter(m=>m&&!f?.m?.[m.k]),N={pdj:'le petit-déjeuner',midi:'le déjeuner',col:'la collation',soir:'le dîner'};
  const ps=profiles().filter(p=>pWeight(p)>0),me=profiles().find(p=>p.me),dp=me&&pWeight(me)&&ms.length?dayPlan(me,k):null,ok=dp&&dp.pr>=.9*dayProt(me);
  if(!ms.length)h=mur('On prévoit tes repas ?','Une fois la semaine remplie, la liste de courses se fait toute seule.');
  else{const t=!left.length?(ms.every(m=>f?.m?.[m.k]==='ok')?'Tous tes repas sont suivis':'C\'est fini pour aujourd\'hui'):left.length<3?`Il te reste ${left.map(m=>N[m.k]).join(' et ')}`:left.length===ms.length?`${NB[left.length].replace(/^./,c=>c.toUpperCase())} repas prévus aujourd'hui`:`Encore ${NB[left.length]} repas`;
   h=mur(t+(left.length===1&&ok?', et tes protéines sont bonnes.':'.'),'')+(dp&&ps.length>1?`<div class="mg2"><div class="mg2-h"><span></span><span>Calories</span><span>Protéines</span></div>${ps.map(p=>{const t=p.me?dp:dayPlanOf(p,k);return`<div class="mg2-r"><b class="mg2-n">${esc(p.name)}</b>${mGauge('Calories de '+p.name,Math.round(t.e/10)*10,Math.round(dayKcal(p,k)/10)*10,'')}${mGauge('Protéines de '+p.name,t.pr,dayProt(p),'g')}</div>`}).join('')}</div>`:dp?`<div class="mgs">${mGauge(dp.x?'Calories du jour':'Calories prévues',Math.round(dp.e/10)*10,Math.round(dayKcal(me,k)/10)*10,'kcal')}${mGauge(dp.x?'Protéines du jour':'Protéines prévues',dp.pr,dayProt(me),'g')}</div>`:'')}
 }else if(nSeg==='semaine'){
  const pl=planOf(mWeek);let n=0,v=0;for(let i=0;i<7;i++)for(const x of SLOTS)if(x.k!=='col'||hasCol(ymd(addD(mWeek,i))))recipe(pl.slots?.[i+'-'+x.k])?n++:v++;
  h=mur(n?`${n} repas prévu${n>1?'s':''}.`:'Rien de prévu pour l\'instant.',v?`${v} case${v>1?'s':''} encore vide${v>1?'s':''}.`:'La semaine est complète.');$('mFill').hidden=ymd(addD(mWeek,6))<today();$('mFill').textContent=!myIngs().length?'Créer mes aliments':envOf(pl).length?'Changer mes envies':'Choisir mes envies';$('mClear').hidden=!n;
 }else{
  const sh=shopList(mWeek),got=planOf(mWeek).got||{},n=sh.filter(x=>!got[x.k]).length,cw=ymd(mWeek)===ymd(monday(new Date()));
  // les absences et les invités à venir expliquent les quantités : on les dit tant qu'il y en a peu
  const pl=planOf(mWeek),np=profiles().length,wh=[];for(let i=0;i<7;i++){const d=ymd(addD(mWeek,i));if(d>=today())for(const x of SLOTS){const key=i+'-'+x.k,t=whoTxt(pl,key);if(t&&x.k!=='col'&&pl.slots?.[key]&&!foodOf(d)?.m?.[x.k])wh.push(`${parse(d).toLocaleDateString('fr-FR',{weekday:'long'})} ${{pdj:'matin',midi:'midi',soir:'soir'}[x.k]} : ${t}`)}}
  const wt=wh.length>2?` ${wh.length} repas avec un absent ou un invité.`:wh.map(t=>' '+t[0].toUpperCase()+t.slice(1)+'.').join(''),wk=cw?'cette semaine':'la semaine du '+fmtDay(mWeek);
  h=!sh.length?mur('Rien à acheter.','Choisis des repas dans la semaine : la liste se remplit toute seule.'):!n?mur('Tout est dans le panier.',`Pour ${wk}${np>1?', à '+np:''}.`):np>1?mur(`Courses pour ${np}.`,`Encore ${n} article${n>1?'s':''} pour ${wk}.${wt}`):mur(`Encore ${n} article${n>1?'s':''}.`,`Pour les repas de ${wk}.${wt}`)}
 $('nHead').innerHTML=h}
// accueil : eau et repas prévus aujourd'hui
function renderHomeFood(k,f,w){
 const h=new Date().getHours(),ms=mealsFor(k),L={pdj:['Ce matin',11],midi:['Ce midi',15],col:['Collation',18],soir:['Ce soir',24]};
 const nx=['pdj','midi','col','soir'].map(x=>ms.find(m=>m.k===x)).find(m=>m&&!f?.m?.[m.k]&&h<L[m.k][1]);
 $('hFood').innerHTML=(nx?`<button type="button" class="mfd" data-tab="nutrition"><small>${L[nx.k][0]}</small>${esc(nx.r.name)}</button>`
   :ms.length?'<button type="button" class="mfd" data-tab="nutrition"><small>Repas</small>C\'est tout pour aujourd\'hui</button>'
   :'<button type="button" class="mfd" data-goplan><small>Repas</small>Prévoir mes repas</button>')
  +`<button type="button" class="mb2" data-water="0.25" aria-label="Ajouter un verre d'eau. ${esc(fmtNum2(w))} litres bus sur ${esc(fmtNum(wGoal))}">+ 1 verre d'eau<small>${esc(fmtNum2(w))} sur ${esc(fmtL(wGoal))}</small></button>`;
}
// profil : initiale et nom
function renderMe(){
 const me=profiles().find(p=>p.me),nm=(me?.name||'').trim();
 $('meIni').textContent=nm?nm[0].toUpperCase():'';$('meBtn').classList.toggle('noname',!nm);
 const sp=typeof currentProgram==='function'&&currentProgram()?pgSport(currentProgram().sport):null;
 renderPf(nm,me);
}
// profil : six lignes, chacune ouvre sa page (même principe que le Suivi)
let pfPage='',pfFrom='semaine';
const PF=['objectifs','echeances','foyer','recettes','reglages'];
function pfGo(p){pfPage=p;history.pushState({pf:p},'');renderMe();scrollTo(0,0)}
// les polices changent la longueur des textes : hauteur du mur recalculée quand elles sont là
document.fonts?.addEventListener?.('loadingdone',()=>{if(tab==='profil')renderMe()});
function pfBack(){if(history.state?.pf||(!pfPage&&history.state?.pfIn)){history.back();return}if(pfPage){pfPage='';renderMe();scrollTo(0,0)}else showTab(pfFrom)}
addEventListener('popstate',e=>{if(tab!=='profil'||location.hash!=='#profil')return;pfPage=e.state?.pf||'';renderMe();scrollTo(0,0)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-pf]');if(b)pfGo(b.dataset.pf);else if(e.target.closest('[data-pfback]'))pfBack()});
function evSay(e){const d=daysTo(e.date),lp=seriesPoids().sort((a,b)=>a.d.localeCompare(b.d)).pop(),lim=num(e.wlim);
 const h=d>1?`${e.name} dans ${d} jours.`:d===1?`${e.name}, c'est demain.`:d===0?`${e.name}, c'est aujourd'hui.`:`${e.name}, c'est passé. Récupère.`;
 const gap=lp&&lim>0?Math.round((lp.v-lim)*10)/10:null;
 return[h,d<0||gap==null?'':gap>0?`Encore ${fmtKg(gap)} pour passer sous ${fmtKg(lim)}.`:`Tu es sous la limite de ${fmtKg(lim)}.`]}
function renderPf(nm,me){
 const ev=focusEvent(),ps=profiles(),nr=myRecipes().length,ni=myIngs().length,pl=(n,w)=>`${n} ${w}${n>1?'s':''}`;
 const mur=(h,p)=>`<p class="mur-h">${esc(h)}</p>${p?`<p class="mur-p">${esc(p)}</p>`:''}`,row=(k,t,d)=>`<button type="button" class="mli" ${k==='timer'?'data-pftimer':`data-pf="${k}"`}><span><b>${t}</b><small>${esc(d)}</small></span></button>`;
 const obj=`${goal} séances par semaine, ${fmtL(wGoal)} d'eau`,rec=nr||ni?[nr?pl(nr,'recette'):'',ni?pl(ni,'ingrédient'):''].filter(Boolean).join(', '):'';
 const evs=ev?evSay(ev):null,upc=events().filter(e=>daysTo(e.date)>=0);
 const H={'':()=>evs?mur(...evs):me?mur(`Salut${nm?' '+nm:''}.`,'Aucune échéance en vue. Un combat ou une course à préparer ?'):mur('On fait connaissance ?','Ton âge, ta taille et ton poids servent à calculer tes portions.'),
  objectifs:()=>mur(obj+' par jour.'),echeances:()=>evs?mur(...evs):mur('Rien en vue pour l\'instant.','Ajoute un combat, une course ou un événement. Ton programme s\'allège tout seul juste avant.'),
  foyer:()=>mur(ps.length?`${pl(ps.length,'personne')} à table.`:'Qui mange à la maison ?','Les portions et les courses sont calculées pour chacun, selon ses goûts.'),
  recettes:()=>mur(rec?rec.replace(/^./,c=>c.toUpperCase())+'.':'Tes recettes, à ta façon.','Tu les retrouves en préparant ta semaine de repas.'),reglages:()=>mur('Réglages et compte.')};
 // mur de même hauteur sur toutes les pages (celle du texte le plus long) : la ligne jaune ne bouge pas
 const hd=$('pfHead'),top=p=>{hd.innerHTML=`<button type="button" class="mbk" data-pfback>${p?'Profil':'Retour'}</button>`+H[p]();return hd.offsetHeight};
 hd.style.minHeight='';if(tab==='profil')hd.style.minHeight=Math.max(...Object.keys(H).map(top))+'px';top(pfPage);
 $('pfHome').innerHTML=(me?'':'<button type="button" class="mb1" data-pe="new-me">Créer mon profil</button>')
  +row('objectifs','Mes objectifs',obj)+row('echeances','Mes échéances',upc.length?`${upc[0].name}, ${parse(upc[0].date).toLocaleDateString('fr-FR',{day:'numeric',month:'long'})}`:'Aucune pour l\'instant')
  +row('foyer','Foyer et goûts',ps.length?pl(ps.length,'personne'):'Personne pour l\'instant')+row('recettes','Recettes et ingrédients',rec||'Aucune recette pour l\'instant')
  +row('timer','Minuteur de rounds','Rounds, repos et bips')+row('reglages','Réglages et compte','Thème, sauvegarde, connexion');
 for(const d of document.querySelectorAll('[data-pfp]'))d.hidden=d.dataset.pfp!==pfPage}
function openN(k){
 nedit=k;const f=foodOf(k)||{};
 $('nTitle').textContent=k===today()?'Aujourd\'hui':dLong(k);
 $('nWater').value=f.water?String(f.water):'';
 {const ms=mealsFor(k);$('nHabs').innerHTML=ms.length?ms.map(m=>`<label class="chk" style="justify-content:space-between">${esc(m.n)} · ${esc(m.r.name)}<select data-mk="${m.k}" style="width:auto"><option value="">—</option><option value="ok"${f.m?.[m.k]==='ok'?' selected':''}>Suivi</option><option value="ecart"${f.m?.[m.k]==='ecart'?' selected':''}>Écart</option></select></label>${xFields(m.k,f.x?.[m.k]).replace('class="xf"',`class="xf"${f.m?.[m.k]==='ecart'?'':' hidden'}`)}`).join(''):'<p class="note">Aucun repas prévu ce jour-là dans le planning.</p>'}
 $('nNote').value=f.note||'';$('nDel').hidden=!foodOf(k);$('ndlg').showModal();
}
$('nfrm').addEventListener('submit',e=>{e.preventDefault();const k=nedit;if(!k)return;const m={};for(const c of $('nHabs').querySelectorAll('[data-mk]'))m[c.dataset.mk]=c.value;const x={};for(const b of $('nHabs').querySelectorAll('.xf:not([hidden])'))x[b.dataset.xf]=xRead(b);$('ndlg').close();putFood(k,{x,water:Math.max(0,Math.round(num($('nWater').value)*100)/100),m,note:$('nNote').value.trim()})});
$('nHabs').addEventListener('change',e=>{const s=e.target.dataset.mk;if(s)$('nHabs').querySelector(`[data-xf="${s}"]`).hidden=e.target.value!=='ecart'});
$('nCancel').onclick=()=>$('ndlg').close();
$('nDel').onclick=()=>{const b=$('nDel');if(b.dataset.sure){const k=nedit;$('ndlg').close();drop('food-'+k)}else{b.dataset.sure=1;b.textContent='Confirmer'}};
$('ndlg').addEventListener('close',()=>{const b=$('nDel');b.dataset.sure='';b.textContent='Effacer la journée';nedit=null});

/* ---------- repas & courses ---------- */
// ingrédients : kcal/100 g, rayon, poids d'une pièce (facultatif)
const ING={
 poulet:{n:'Blanc de poulet',k:120,r:'Boucherie, poisson'},dinde:{n:'Escalope de dinde',k:110,r:'Boucherie, poisson'},
 boeuf:{n:'Bœuf haché 5 %',k:125,r:'Boucherie, poisson'},saumon:{n:'Pavé de saumon',k:200,r:'Boucherie, poisson'},
 cabillaud:{n:'Dos de cabillaud',k:80,r:'Boucherie, poisson'},jambon:{n:'Jambon blanc',k:115,r:'Frais'},
 oeuf:{n:'Œufs',k:140,r:'Frais',p:60,pn:'œuf'},fblanc:{n:'Fromage blanc 0 %',k:50,r:'Frais'},skyr:{n:'Skyr',k:60,r:'Frais'},
 ygrec:{n:'Yaourt grec',k:110,r:'Frais'},lait:{n:'Lait demi-écrémé',k:46,r:'Frais',u:'mL'},emmental:{n:'Emmental râpé',k:380,r:'Frais'},
 feta:{n:'Feta',k:260,r:'Frais'},mozza:{n:'Mozzarella',k:250,r:'Frais'},
 riz:{n:'Riz',k:350,r:'Épicerie'},pates:{n:'Pâtes',k:355,r:'Épicerie'},quinoa:{n:'Quinoa',k:370,r:'Épicerie'},
 semoule:{n:'Semoule',k:360,r:'Épicerie'},lentilles:{n:'Lentilles corail',k:340,r:'Épicerie'},
 pchiche:{n:'Pois chiches (conserve)',k:140,r:'Épicerie'},hrouge:{n:'Haricots rouges (conserve)',k:110,r:'Épicerie'},
 thon:{n:'Thon au naturel',k:115,r:'Épicerie'},avoine:{n:'Flocons d\'avoine',k:370,r:'Épicerie'},
 sauce:{n:'Sauce tomate',k:40,r:'Épicerie'},coco:{n:'Lait de coco',k:180,r:'Épicerie',u:'mL'},
 huile:{n:'Huile d\'olive',k:900,r:'Épicerie',u:'mL'},cacahuete:{n:'Beurre de cacahuète',k:600,r:'Épicerie'},
 amandes:{n:'Amandes',k:600,r:'Épicerie'},miel:{n:'Miel',k:300,r:'Épicerie'},tortilla:{n:'Tortillas de blé',k:300,r:'Épicerie',p:60,pn:'tortilla'},
 pain:{n:'Pain complet',k:240,r:'Boulangerie'},
 brocoli:{n:'Brocoli',k:34,r:'Fruits et légumes'},courgette:{n:'Courgettes',k:17,r:'Fruits et légumes'},
 poivron:{n:'Poivrons',k:26,r:'Fruits et légumes'},tomate:{n:'Tomates',k:18,r:'Fruits et légumes'},
 epinards:{n:'Épinards',k:23,r:'Fruits et légumes'},carotte:{n:'Carottes',k:41,r:'Fruits et légumes'},
 hverts:{n:'Haricots verts',k:31,r:'Fruits et légumes'},salade:{n:'Salade',k:15,r:'Fruits et légumes'},
 oignon:{n:'Oignons',k:40,r:'Fruits et légumes'},champi:{n:'Champignons',k:22,r:'Fruits et légumes'},
 pdt:{n:'Pommes de terre',k:77,r:'Fruits et légumes'},patate:{n:'Patates douces',k:86,r:'Fruits et légumes'},
 avocat:{n:'Avocats',k:160,r:'Fruits et légumes',p:150,pn:'avocat'},banane:{n:'Bananes',k:89,r:'Fruits et légumes',p:120,pn:'banane'},
 pomme:{n:'Pommes',k:52,r:'Fruits et légumes',p:150,pn:'pomme'},frouges:{n:'Fruits rouges surgelés',k:45,r:'Surgelés'}};
const RAYS=['Fruits et légumes','Boucherie, poisson','Frais','Boulangerie','Épicerie','Surgelés','Divers'];
const R0=[
 ['b-porridge','Porridge banane cacahuète','pdj',{avoine:70,lait:250,banane:120,cacahuete:15}],
 ['b-skyr','Skyr, fruits rouges et avoine','pdj',{skyr:200,frouges:100,avoine:40,miel:10}],
 ['b-oeufs','Œufs brouillés, pain complet, tomate','pdj',{oeuf:180,pain:80,huile:5,tomate:100}],
 ['b-pouletriz','Poulet, riz, brocoli','repas',{poulet:150,riz:80,brocoli:200,huile:10}],
 ['b-bowl','Bowl saumon quinoa avocat','repas',{saumon:130,quinoa:70,avocat:75,salade:50,tomate:100}],
 ['b-bolo','Pâtes bolognaise maison','repas',{pates:90,boeuf:130,sauce:150,oignon:50,emmental:15}],
 ['b-curry','Curry de lentilles corail et riz','repas',{lentilles:80,coco:60,tomate:150,epinards:100,riz:50,oignon:50}],
 ['b-wrap','Wraps dinde crudités','repas',{tortilla:120,dinde:120,salade:40,tomate:100,fblanc:50}],
 ['b-cabillaud','Cabillaud, patate douce, haricots verts','repas',{cabillaud:160,patate:250,hverts:200,huile:10}],
 ['b-omelette','Omelette champignons et pommes de terre','repas',{oeuf:180,champi:150,pdt:250,emmental:20,huile:5}],
 ['b-chili','Chili con carne et riz','repas',{boeuf:130,hrouge:120,riz:70,poivron:100,sauce:100,oignon:50}],
 ['b-pchiche','Salade pois chiches, feta, poivron','repas',{pchiche:200,feta:50,tomate:150,poivron:100,huile:10,pain:50}],
 ['b-semoule','Dinde, semoule et légumes poêlés','repas',{dinde:140,semoule:80,courgette:200,carotte:100,huile:10}],
 ['b-thon','Pâtes au thon et tomates','repas',{pates:90,thon:120,tomate:150,huile:10}],
 ['b-saumonriz','Saumon, riz, épinards','repas',{saumon:130,riz:75,epinards:150}],
 ['b-caprese','Pâtes jambon mozzarella tomates','repas',{pates:90,jambon:80,mozza:60,tomate:150,huile:5}],
 ['b-fblanc','Fromage blanc, banane, amandes','col',{fblanc:200,banane:120,amandes:15}],
 ['b-tartine','Tartine cacahuète banane','col',{pain:60,cacahuete:20,banane:120}],
 ['b-shake','Shake lait, banane, avoine','col',{lait:300,banane:120,avoine:40}],
 ['b-yaourt','Yaourt grec, miel, fruits rouges','col',{ygrec:150,miel:10,frouges:100}]
].map(([id,name,meal,g])=>({id,name,meal,ing:Object.entries(g).map(([k,q])=>({k,q})),base:true}));
// protéines des ingrédients de base (g pour 100 g, cru)
const PRO={poulet:23,dinde:24,boeuf:21,saumon:20,cabillaud:18,jambon:20,oeuf:12.5,fblanc:7.5,skyr:10,ygrec:4,lait:3.3,emmental:28,feta:15,mozza:18,
 riz:7,pates:12.5,quinoa:13,semoule:12,lentilles:24,pchiche:7,hrouge:7,thon:25,avoine:13,sauce:1.5,coco:1.6,huile:0,cacahuete:25,amandes:21,miel:.4,tortilla:8.5,
 pain:9,brocoli:2.8,courgette:1.2,poivron:.9,tomate:.9,epinards:2.9,carotte:.8,hverts:1.8,salade:1.3,oignon:1.2,champi:3,pdt:2,patate:1.6,avocat:2,banane:1.1,pomme:.3,frouges:1};
for(const[k,v]of Object.entries(PRO))ING[k].pr=v;
// glucides et lipides pour 100 g (cru, valeurs moyennes type Ciqual) : affichés en information seulement
const GLI={poulet:[0,2],dinde:[0,1.5],boeuf:[0,5],saumon:[0,13],cabillaud:[0,.7],jambon:[1,3.5],oeuf:[.5,10],fblanc:[4,.2],skyr:[4,.2],ygrec:[4,8],lait:[4.8,1.6],
 emmental:[0,29],feta:[1,21],mozza:[1,18],riz:[77,.7],pates:[71,1.5],quinoa:[64,6],semoule:[72,1.5],lentilles:[50,1.5],pchiche:[16,2.5],hrouge:[13,.5],thon:[0,1],
 avoine:[59,7],sauce:[6,.5],coco:[3,18],huile:[0,100],cacahuete:[14,50],amandes:[8,53],miel:[80,0],tortilla:[50,7],pain:[41,3],brocoli:[3,.4],courgette:[2,.3],
 poivron:[4.5,.3],tomate:[3,.2],epinards:[1.5,.4],carotte:[7.5,.2],hverts:[4,.2],salade:[1.5,.2],oignon:[7,.2],champi:[.5,.3],pdt:[16,.1],patate:[19,.1],
 avocat:[2,15],banane:[20,.3],pomme:[12,.2],frouges:[7,.3]};
for(const[k,[g,l]]of Object.entries(GLI)){ING[k].gl=g;ING[k].li=l}
// ingrédient d'une ligne de recette : base intégrée, ou aliment Ciqual (ses valeurs sont recopiées dans la ligne, k = 'c:code')
// ingrédient créé par l'utilisateur (doc kind 'ingredient', valeurs pour 100 g) : ligne k = 'u:<id>', valeurs à jour s'il est modifié
const myIng=x=>{const i=String(x.k).startsWith('u:')&&items[x.k.slice(2)];return i?.kind==='ingredient'?{n:i.name,k:num(i.kc),pr:num(i.pr),gl:num(i.gl),li:num(i.li),r:AL.byK[AL.typeOf(i)].r,t:AL.typeOf(i)}:null};
// catégories d'ingrédients mises en pause (ex. « Espagne » au retour en France) : réglage settings.ingOff, leurs ingrédients ne sont plus proposés
const ingOff=()=>items.settings?.ingOff||[];
// type d'un ingrédient (viande, féculent…) : js/aliments.js. La catégorie (cat) sert d'étiquette libre, ex. « Espagne »
// étiquettes créées (settings.ingCats) + celles déjà utilisées par un ingrédient
const ingCats=()=>[...new Set([...(items.settings?.ingCats||[]),...Object.values(items).filter(x=>x.kind==='ingredient'&&x.cat).map(x=>x.cat)])].sort((a,b)=>a.localeCompare(b,'fr'));
const putSet=p=>put({...(items.settings||{}),id:'settings',kind:'settings',goal,...p});
const myIngs=()=>Object.values(items).filter(x=>x.kind==='ingredient').sort((a,b)=>String(a.name).localeCompare(b.name,'fr'));
const uLine=i=>({k:'u:'+i.id,c:1,n:i.name,kc:num(i.kc),pr:num(i.pr),gl:num(i.gl),li:num(i.li),r:AL.byK[AL.typeOf(i)].r});
const ingOf=x=>ING[x.k]||myIng(x)||(x.c?{n:x.n,k:num(x.kc),pr:num(x.pr),gl:num(x.gl),li:num(x.li),r:x.r||'Divers'}:null);
const kc=x=>{const i=ingOf(x);return i?i.k*num(x.q)/100:0};
const pc=x=>{const i=ingOf(x);return i?num(i.pr)*num(x.q)/100:0};
const gc=x=>{const i=ingOf(x);return i?num(i.gl)*num(x.q)/100:0};
const lc=x=>{const i=ingOf(x);return i?num(i.li)*num(x.q)/100:0};
// type d'une ligne de recette (js/aliments.js), aussi pour les anciennes lignes de la liste générique ; '' si inconnu
const lineType=x=>{const i=ingOf(x);return i?i.t||AL.typeOf({name:i.n,kc:i.k,pr:i.pr,gl:i.gl,li:i.li}):''};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
// quantités d'un repas pour une personne : js/assiette.js (calories et protéines du repas, limites par type d'aliment)
function scaleFor(r,target,w,protT,sport){
 const ing=r.ing||[];
 if(!ing.some(x=>ingOf(x))){const f=target/recKcal(r);return ing.map(x=>({...x,q:num(x.q)*f}))}
 const q=AS.portions(ing.map(x=>{const i=ingOf(x);return{type:lineType(x),name:i?.n,kc:num(i?.k),pr:num(i?.pr),gl:num(i?.gl),li:num(i?.li),q:num(x.q)}}),{kcal:target,prot:protT,w,sport});
 return ing.map((x,i)=>({...x,q:q[i]}))}
const SLOTS=[{k:'pdj',n:'Petit-déj',m:'pdj'},{k:'midi',n:'Déjeuner',m:'repas'},{k:'soir',n:'Dîner',m:'repas'},{k:'col',n:'Collation',m:'col'}];
const MEALN={pdj:'Petit-déjeuner',repas:'Déjeuner ou dîner',col:'Collation'};
const PCOL=['#5856d6','#ff9500','#34c759','#ff2d55','#007aff'];
// type affiché dans « Mes ingrédients » ('' : tous)
let icType='';
const mOpen=new Set([today()]);document.addEventListener('toggle',e=>{const d=e.target?.dataset?.md;if(d){if(e.target.open)mOpen.add(d);else mOpen.delete(d)}},true);
let mWeek=monday(new Date()),pedit=null,redit=null,sedit=null;
const profiles=()=>Object.values(items).filter(x=>x.kind==='profile').sort((a,b)=>(b.me?1:0)-(a.me?1:0)||(a.ts||0)-(b.ts||0));
const myRecipes=()=>Object.values(items).filter(x=>x.kind==='recipe'&&!x.own).sort((a,b)=>a.name.localeCompare(b.name,'fr'));
// recettes de base (R0) retirées des choix pour l'instant : seules les recettes perso sont proposées
// (R0 reste pour lire les plannings déjà faits)
const allRecipes=()=>myRecipes();
const recipe=id=>id?(String(id).startsWith('gen-')?genRecipe(id):String(id).startsWith('mix:')?mixRecipe(id):items[id]?.kind==='recipe'?items[id]:R0.find(r=>r.id===id)):null;
// recette d'une personne pour un repas : sa variante s'il y en a une, sinon le plat commun
const recFor=(pl,key,p)=>recipe(pl.alt?.[key]?.[p.id]||pl.slots?.[key]);
const recKcal=r=>num(r.kcal)>0?num(r.kcal):Math.round((r.ing||[]).reduce((s,x)=>s+(ingOf(x)?ingOf(x).k*num(x.q)/100:0),0))||(r.meal==='repas'?600:r.meal==='pdj'?450:250);
const recProt=r=>(r.ing||[]).some(x=>ingOf(x))?Math.round((r.ing||[]).reduce((a,x)=>a+pc(x),0)):null;
const planId=w=>'plan-'+ymd(w);
const planOf=w=>items[planId(w)]||{id:planId(w),kind:'mealplan',week:ymd(w),slots:{},got:{}};
const pWeight=p=>{if(p.me){const s=seriesPoids().sort((a,b)=>a.d.localeCompare(b.d));if(s.length)return s[s.length-1].v}return num(p.w)};
const pWeights=p=>p.me?seriesPoids().map(x=>({d:x.d,v:x.v})):(p.wh||[]);
const bmr=p=>{const w=pWeight(p),h=num(p.h)||175,a=num(p.age)||30;return 10*w+6.25*h-5*a+(p.sex==='f'?-161:5)};
const sessOn=d=>sessions().filter(s=>s.date===d);
const sessKcal=(p,d,fait)=>sessOn(d).filter(s=>!fait||s.status==='done').reduce((t,s)=>t+(num(s.dur)||60)*pWeight(p)*(3+.8*(num(s.int)||6))/60*.75,0);
function dayKcal(p,d){
 const b=bmr(p);if(!pWeight(p))return 0;
 let e=b*(num(p.act)||1.35)+(p.me?sessKcal(p,d):(num(p.sess)||0)*400/7);
 e+=num(p.goal)*7700/7;
 e*=num(p.adj)||1;
 return Math.max(b*1.15,e);
}
// dépense réelle d'un jour passé : sans l'objectif de poids, et seulement les séances faites
const dayBurn=(p,d)=>(bmr(p)*(num(p.act)||1.35)+(p.me?sessKcal(p,d,true):(num(p.sess)||0)*400/7))*(num(p.adj)||1);
// ce qui a été mangé un jour passé : les repas cochés et les écarts notés (petit-déjeuner facultatif).
// why : jour laissé de côté, car on ne sait pas assez ce qui a été mangé
function dayBal(me,d){if(d>=today())return null;const f=foodOf(d);let eaten=0,n=0;
 for(const m of mealsFor(d)){const v=f?.m?.[m.k];if(!v)continue;n++;
  if(v==='ecart'){const kc=num(f.x?.[m.k]?.kc);if(!kc)return{d,why:'Écart sans calories'};eaten+=kc}
  else eaten+=portions(m.r,d,m.k).find(x=>x.p.id===me.id)?.e||0}
 if(!n)return null;const need=dayBurn(me,d);
 return eaten<need/2?{d,why:'Très peu de repas cochés, un oubli ?'}:{d,eaten,need}}
// variation sur la balance pendant une semaine (deux pesées à 5-10 jours d'écart)
function wkScale(w){const a=ymd(w),z=ymd(addD(w,6)),ps=seriesPoids().sort((x,y)=>x.d.localeCompare(y.d)),b=ps.filter(x=>x.d>=a&&x.d<=z).pop();if(!b)return null;
 const r=[...ps].reverse().find(x=>{const n=(parse(b.d)-parse(x.d))/864e5;return n>=5&&n<=10});return r?Math.round((b.v-r.v)*10)/10:null}
const fatTxt=g=>g.kg>0?`≈ ${fmtKg(g.kg)} de gras en moins`:g.kg<0?`≈ ${Math.round(-g.kcal/100)*100} kcal en trop`:'À l\'équilibre';
function renderFat(){
 const me=profiles().find(p=>p.me),ws=monday(new Date()),ok=me&&pWeight(me)>0;
 const l=!ok?[]:[0,1,2,3].map(i=>{const w=addD(ws,-7*i),js=Array.from({length:7},(_,j)=>dayBal(me,ymd(addD(w,j)))).filter(Boolean),g=BL.gras(js.map(x=>x.why?null:x));return{...g,out:js.filter(x=>x.why),s:wkScale(w),t:i===0?'Cette semaine':i===1?'Semaine dernière':'Semaine du '+w.toLocaleDateString('fr-FR',{day:'numeric',month:'long'})}});
 const has=l.filter(x=>x.n),fix=l.slice(0,2).flatMap(x=>x.out).sort((a,b)=>b.d.localeCompare(a.d)).slice(0,3);
 $('nFatV').textContent=l[0]?.n?fatTxt(l[0]):l[1]?.n?fatTxt(l[1])+' la semaine dernière':'';
 $('nFat').innerHTML=(!ok?'<p class="note">Ajoute ton profil et une pesée pour estimer le gras perdu chaque semaine.</p>'
  :has.length?`<h2 class="svh">Gras perdu, à peu près</h2><ul class="svt fat">${has.map(x=>`<li><span>${esc(x.t)}<small>${x.n} jour${x.n>1?'s':''} compté${x.n>1?'s':''}${x.s!=null?`, balance ${esc(sgnKg(x.s))}`:''}</small></span>${x.kg>0?`<strong>≈ ${esc(fmtKg(x.kg))}</strong>`:`<b>${esc(fatTxt(x))}</b>`}</li>`).join('')}</ul>`
  :'<p class="note">Coche les repas que tu as mangés et je t\'estime le gras perdu dès demain.</p>')
  +(fix.length?`<h2 class="svh">Jours à compléter</h2>${fix.map(x=>`<button type="button" class="mli" data-nd="${x.d}"><span><b>${esc(dLong(x.d).replace(/^./,c=>c.toUpperCase()))}</b><small>${esc(x.why)}</small></span></button>`).join('')}`:'')
  +(ok?`<p class="note">Je compte les repas cochés et les écarts notés. Un repas mangé mais pas coché gonfle le chiffre.</p>`:'')
  +(ok&&!num(me.goal)?`<p class="note">Tes portions sont calculées pour garder ton poids, donc tu resteras proche de l'équilibre.</p><button type="button" class="mlk" data-pe="${esc(me.id)}">Changer mon objectif</button>`:'')}
function share(p,d,slot){const tr=p.me&&sessOn(d).length;if(slot==='col')return tr?.1:0;if(slot==='pdj')return .2;return tr?.35:.4}
const slotKcal=(p,d,slot)=>dayKcal(p,d)*share(p,d,slot);
// protéines visées : g par kg selon le nombre de séances par semaine, un peu plus en perte de poids (protège les muscles)
const protKg=p=>{const n=p.me?num(goal):num(p.sess);return(n>=3?1.8:n>=1?1.5:1.2)+(num(p.goal)<0?.2:0)};
const dayProt=p=>Math.round(pWeight(p)*protKg(p));
const slotProt=(p,d,slot)=>dayProt(p)*share(p,d,slot);
const hasCol=d=>profiles().some(p=>p.me)&&sessOn(d).length>0;
const r5=g=>Math.max(5,Math.round(g/5)*5);
// œufs : comptés en pièces, aussi pour ceux de Nico (sauf les blancs en brique)
const oeufPc=k=>{const m=myIng({k});return m?.t==='oeuf'&&!/blanc|liquide|poudre/i.test(m.n)?ING.oeuf:null};
function qtyTxt(k,g,shop){const i=ING[k]||oeufPc(k);
 if(i?.p){const n=g/i.p,v=shop?Math.ceil(n-.15):i===ING.oeuf?Math.max(1,Math.round(n)):Math.max(.5,Math.round(n*2)/2);return`${String(v).replace('.',',')} ${i.pn}${v>1?'s':''}`}
 if(shop&&g>=1000)return(Math.round(g/100)/10).toLocaleString('fr-FR')+(i?.u==='mL'?' L':' kg');
 return r5(g)+' '+(i?.u||'g')}
function portion1(p,r,d,slot){const t=slotKcal(p,d,slot);let ing;
 // repas composé à la main (r.fix) : quantités saisies pour moi ; les autres du foyer ont la même chose, ajustée à leurs besoins
 if(r.fix){const me=profiles().find(x=>x.me),f=!me||p.id===me.id||!slotKcal(me,d,slot)?1:clamp(t/slotKcal(me,d,slot),.5,2);ing=(r.ing||[]).map(x=>({...x,q:num(x.q)*f}))}
 else ing=scaleFor(r,t,pWeight(p),slotProt(p,d,slot),p.me&&sessOn(d).length>0);
 if(p.inv>1)ing=ing.map(x=>({...x,q:num(x.q)*p.inv}));
 const known=ing.some(x=>ingOf(x));
 return{p,r,ing,e:known?ing.reduce((a,x)=>a+kc(x),0):t*(p.inv||1),pr:known?ing.reduce((a,x)=>a+pc(x),0):null,gl:known?ing.reduce((a,x)=>a+gc(x),0):0,li:known?ing.reduce((a,x)=>a+lc(x),0):0}}
// qui mange un repas du planning : le foyer, moins les absents (plan.abs {case: [profil]}), plus les invités (plan.inv {case: nombre}).
// Un invité a une portion moyenne ; ses quantités sont pour tous les invités du repas
const guest=n=>({id:'inv',name:n>1?n+' invités':'Invité',inv:n,sex:'m',age:35,h:170,w:70,act:1.35,sess:0,goal:0});
const eaters=(slot,key,pl)=>{const ps=profiles().filter(p=>slot!=='col'||p.me);if(!key||slot==='col')return ps;
 const out=pl?.abs?.[key]||[],n=num(pl?.inv?.[key]);return[...ps.filter(p=>!out.includes(p.id)),...(n?[guest(n)]:[])]};
function portions(r,d,slot){return eaters(slot).map(p=>portion1(p,r,d,slot))}
// portions d'un repas du planning, chacun avec sa recette (plat commun ou variante)
function slotPortions(pl,key,d,slot){return eaters(slot,key,pl).map(p=>{const r=recFor(pl,key,p);return r?portion1(p,r,d,slot):null}).filter(Boolean)}
const kcTxt=po=>'≈ '+Math.round(po.e/10)*10+' kcal'+(po.pr!=null?', '+Math.round(po.pr)+' g prot.':'');
// repas déjà mangé (suivi) ou remplacé (écart) : plus rien à acheter pour lui
function shopList(w){
 const pl=planOf(w),tot={},inf={};
 for(let i=0;i<7;i++){const d=ymd(addD(w,i));
  for(const s of SLOTS){if(!pl.slots?.[i+'-'+s.k]||(s.k==='col'&&!hasCol(d))||foodOf(d)?.m?.[s.k])continue;
   for(const po of slotPortions(pl,i+'-'+s.k,d,s.k))for(const x of po.ing){const i=ingOf(x),key=i?x.k:'x:'+String(x.k).toLowerCase().trim();tot[key]=(tot[key]||0)+num(x.q);if(i)inf[key]=i}}}
 return Object.entries(tot).filter(([,g])=>g>0).map(([k,g])=>({k,g,n:inf[k]?.n||k.slice(2).replace(/^./,c=>c.toUpperCase()),r:inf[k]?.r||'Divers'}));
}
function recal(p){
 const ws=pWeights(p).filter(x=>x.d).sort((a,b)=>a.d.localeCompare(b.d)),cur=ymd(monday(new Date()));
 if(p.cal===cur)return null;
 const last=ws[ws.length-1];
 const young=Date.now()-(p.ts||0)<7*864e5;
 if(!last||daysTo(last.d)<-10)return young?null:{p,need:true};
 const ref=[...ws].reverse().find(x=>(parse(last.d)-parse(x.d))/864e5>=6&&(parse(last.d)-parse(x.d))/864e5<=28);
 if(!ref)return young?null:{p,need:true};
 const days=(parse(last.d)-parse(ref.d))/864e5,rate=(last.v-ref.v)/days*7,target=num(p.goal),diff=rate-target;
 let adj=num(p.adj)||1,dir=0;
 if(diff>.15&&adj>.8){dir=-1;adj=Math.max(.8,Math.round((adj-.05)*100)/100)}
 else if(diff<-.15&&adj<1.2){dir=1;adj=Math.min(1.2,Math.round((adj+.05)*100)/100)}
 let sx='';
 const ad=adherence(addD(monday(new Date()),-7));
 if(ad&&ad.n>=5&&ad.r<.7&&dir<0){dir=0;adj=num(p.adj)||1;sx=` Tu as suivi ${ad.ok} repas prévus sur ${ad.n} la semaine dernière : avant de réduire, essaie de tenir le plan une semaine.`}
 else if(ad&&ad.n>=5)sx=` Repas suivis la semaine dernière : ${ad.ok} sur ${ad.n}.`;
 if(p.me){const lw=ymd(addD(monday(new Date()),-7)),n=done().filter(s=>ymd(monday(parse(s.date)))===lw).length;
  sx+=` La semaine dernière : ${n} séance${n>1?'s':''} sur ${goal}.`+(n<goal?' Moins de séances, donc moins de besoins : les portions des jours sans séance sont déjà plus petites.':'')}
 return{p,rate,target,dir,adj,sx,fast:rate<-1};
}
// repas prévus un jour, pour moi ; avec out, aussi ceux que je ne prends pas à la maison
function mealsFor(d,out){const w=monday(parse(d)),i=Math.round((parse(d)-w)/864e5),pl=planOf(w),me=profiles().find(p=>p.me);
 return SLOTS.filter(s=>s.k!=='col'||hasCol(d)).map(s=>{const key=i+'-'+s.k;return{k:s.k,n:s.n,key,w,r:me?recFor(pl,key,me):recipe(pl.slots?.[key]),out:!!me&&!!pl.abs?.[key]?.includes(me.id)}}).filter(x=>x.r&&(out||!x.out))}
// total du jour : les repas prévus, et pour un écart ce qui a été mangé à la place (x : nombre d'écarts comptés).
// Un écart sans calories garde le repas prévu, faute de mieux
function dayPlan(me,d){let e=0,pr=0,gl=0,li=0,n=0,x=0;const f=foodOf(d);
 for(const m of mealsFor(d)){const ec=f?.m?.[m.k]==='ecart'&&num(f.x?.[m.k]?.kc)>0?f.x[m.k]:null;
  if(ec){e+=num(ec.kc);pr+=xProt(ec);n++;x++;continue}
  const po=portions(m.r,d,m.k).find(q=>q.p.id===me.id);if(po){e+=po.e;pr+=po.pr||0;gl+=po.gl||0;li+=po.li||0;n++}}
 return{e,pr,gl,li,n,x}}
// total prévu un jour pour une autre personne du foyer (on ne suit pas ce qu'elle mange vraiment)
function dayPlanOf(p,d){if(p.me)return dayPlan(p,d);const w=monday(parse(d)),i=Math.round((parse(d)-w)/864e5),pl=planOf(w);let e=0,pr=0,n=0;
 for(const s of SLOTS){const po=slotPortions(pl,i+'-'+s.k,d,s.k).find(x=>x.p.id===p.id);if(po){e+=po.e;pr+=po.pr||0;n++}}return{e,pr,n,x:0}}
// « 185 g de poulet, 145 g de riz » : la protéine et le féculent d'une assiette (sinon ses deux premiers aliments)
const qn=x=>{const q=qtyTxt(x.k,num(x.q)),n=low1(ingOf(x)?.n||x.k);return / (g|mL)$/.test(q)?q+(/^(huile|[aeiouéèêàâîœæ])/i.test(n)?" d'":' de ')+n:q};
const plateTxt=po=>{const m=po.ing.filter(x=>['viande','poisson','oeuf','legsec','feculent'].includes(lineType(x)));return(m.length>1?m:po.ing).slice(0,2).map(qn).join(', ')};
// absents et invités d'une case, en mots
const whoTxt=(pl,key)=>{const a=profiles().filter(p=>pl.abs?.[key]?.includes(p.id)).map(p=>p.name),n=num(pl.inv?.[key]);return[a.length?'sans '+a.join(' et '):'',n?(n>1?n+' invités':'un invité'):''].filter(Boolean).join(', ')};
// glucides et lipides : en information, avec des repères (ACSM / CIO) et une alerte seulement si c'est vraiment bas
// lipides : 20 à 35 % des calories, au moins 0,8 g/kg ; glucides : 3 à 5 g/kg pour environ 1 h d'entraînement par jour
function macroInfo(me,d,dp){const w=pWeight(me)||70,kcal=dayKcal(me,d);
 const lMin=Math.round(Math.max(.8*w,.2*kcal/9)),lMax=Math.round(.35*kcal/9),gMin=Math.round(3*w),gMax=Math.round(5*w),f=v=>Math.round(v).toLocaleString('fr-FR');
 return`<div class="mac"><span>Glucides <b>${f(dp.gl)} g</b><small>repère ${f(gMin)} à ${f(gMax)} g</small></span><span>Lipides <b>${f(dp.li)} g</b><small>repère ${f(lMin)} à ${f(lMax)} g</small></span></div>`}
function macroWarn(me,d,dp){const w=pWeight(me)||70,kcal=dayKcal(me,d),sess=sessOn(d).length>0;
 const lMin=Math.round(Math.max(.8*w,.2*kcal/9)),lMax=Math.round(.35*kcal/9),gMin=Math.round(3*w),gMax=Math.round(5*w),f=v=>Math.round(v).toLocaleString('fr-FR');
 // alertes seulement quand la journée est presque entièrement prévue (sinon il manque juste des repas)
 const full=dp.e>=.8*kcal,warn=[];if(full&&dp.li<lMin*.9)warn.push(`Lipides un peu bas : ajoute une source de bonnes graisses (huile d'olive, avocat, oléagineux, poisson gras).`);
 if(full&&sess&&dp.gl<gMin*.9)warn.push(`Jour de séance : glucides un peu justes pour t'entraîner, ajoute des féculents ou un fruit.`);
 return warn.map(t=>`<p class="mac-w">${esc(t)}</p>`).join('')}
// jauge prévu / besoin : vert entre 90 et 110 %, orange en dessous, rouge au-dessus
function gauge(lbl,v,need,unit,big){const r=need?v/need:0,cls=r>1.1?'hi':r>=.9?'ok':'lo',pct=Math.round(r*100);
 return`<div class="gg ${cls}${big?' big':''}"><div class="gg-h"><span>${lbl}</span><b>${esc(Math.round(v).toLocaleString('fr-FR'))}<small> / ${esc(Math.round(need).toLocaleString('fr-FR'))} ${unit}</small></b></div><div class="gg-t" role="meter" aria-label="${lbl}" aria-valuemin="0" aria-valuemax="${Math.round(need)}" aria-valuenow="${Math.round(v)}"><i style="width:${Math.min(100,r*100/1.25)}%"></i><em style="left:${100/1.25}%"></em></div>${big?`<small class="gg-s">${pct} % du besoin${cls==='ok'?', c\'est bon':cls==='lo'?`, encore ≈ ${esc(Math.round(need-v).toLocaleString('fr-FR'))} ${unit} à prévoir`:`, ≈ ${esc(Math.round(v-need).toLocaleString('fr-FR'))} ${unit} de trop`}</small>`:''}</div>`}
function todayMeals(k,f){const ms=mealsFor(k,true),wk=planOf(monday(parse(k))),many=profiles().length>1,me=profiles().find(p=>p.me),di=(parse(k).getDay()+6)%7;
 if(!ms.length)return`<button type="button" class="mb1" data-goplan>Prévoir mes repas</button>`;
 return ['pdj','midi','col','soir'].map(x=>SLOTS.find(s=>s.k===x)).filter(s=>s.k!=='col'||hasCol(k)||ms.some(m=>m.k==='col')).map(s=>{const m=ms.find(y=>y.k===s.k),nm=s.k==='pdj'?'Petit-déjeuner':s.n;
  if(!m)return`<div class="nm"><button type="button" class="nm-n" data-slotd="${di}-${s.k}"><b>Choisir un repas</b><small>${nm}</small></button></div>`;
  const all=slotPortions(wk,m.key,k,m.k),po=me?all.find(x=>x.p.id===me.id):null,v=f?.m?.[m.k]||'',ea=v!=='ecart'&&s.k!=='col'&&(many||all.length>1);
  return`<div class="nm"><button type="button" class="nm-n" data-slotd="${m.key}"><b>${esc(m.r.name)}</b><small>${nm}${m.out?', sans toi':v!=='ecart'&&!ea&&po?.pr!=null?`, ${Math.round(po.pr)} g de protéines`:''}${v==='ecart'?', '+esc(xTxt(f.x?.[m.k])):''}</small>${ea?`<span class="pp">${all.map(y=>`<span><b>${esc(y.p.name)}</b><span>${esc(plateTxt(y))}</span></span>`).join('')}</span>`:''}</button>${m.out?'':`<button type="button" class="nm-c${v==='ecart'?' ec':''}" data-meal="${m.k}" data-mv="${v==='ecart'?'ecart':'ok'}" aria-pressed="${v==='ok'}" aria-label="${esc(nm)} : ${v==='ecart'?'écart, toucher pour effacer':'suivi'}"></button>`}</div>`}).join('')}
function adherence(w){let n=0,ok=0;for(let i=0;i<7;i++){const d=ymd(addD(w,i));if(d>=today())break;for(const m of mealsFor(d)){n++;if(foodOf(d)?.m?.[m.k]==='ok')ok++}}return n?{n,ok,r:ok/n}:null}
const tasteTxt=p=>{const t=p.taste||{},v=Object.values(t.v||{}),l=v.filter(x=>x>0).length,d=v.filter(x=>x<0).length;
 return[t.diet&&t.diet!=='tout'?DIETS[t.diet]:'',l?l+' 👍':'',d?d+' 👎':'',(t.al||[]).length?'sans '+t.al.map(a=>ALLERG[a].toLowerCase()).join(', '):''].filter(Boolean).join(' · ')||'Mange de tout'};
const sgnKg=v=>(v>0?'+':v<0?'−':'±')+(Math.round(Math.abs(v)*100)/100).toLocaleString('fr-FR')+' kg';
function renderMeals(){
 const ps=profiles(),k=today();
 // recalibrage
 const nt=ps.filter(p=>!p.taste);
 $('mCal').innerHTML=(nt.length?`<div class="cal"><b>Vos goûts</b><p class="ntip">${nt.length===1&&nt[0].me?'Dis-moi ce que tu aimes ou pas':'Indique ce que chacun aime ou pas'}, ton régime et tes allergies : je proposerai des repas qui conviennent, et des assiettes composées avec les aliments aimés.</p><div class="acts2">${nt.map(p=>`<button type="button" class="pri" data-gt="${esc(p.id)}">${p.me?'Mes goûts':'Goûts de '+esc(p.name)}</button>`).join('')}</div></div>`:'')+(ps.length?'':'<div class="cal"><b>Planifier repas et courses</b><p class="ntip">Crée ton profil pour obtenir des portions adaptées à ton poids, ton objectif et tes séances. Tu pourras ajouter ton ou ta partenaire ensuite.</p><div class="acts2"><button type="button" class="pri" data-pe="new-me">Créer mon profil</button></div></div>')+ps.map(recal).filter(Boolean).map(c=>{const n=esc(c.p.name);
  if(c.need)return`<div class="cal"><b>Tes portions de la semaine${ps.length>1?' : '+n:''}</b><p class="ntip">Il me faut deux pesées à au moins 6 jours d'écart (la dernière de moins de 10 jours) pour ajuster les portions.</p><div class="acts2">${c.p.me?'<button type="button" data-addm="poids" class="pri">+ Pesée</button>':`<button type="button" data-pe="${esc(c.p.id)}" class="pri">Noter son poids</button>`}<button type="button" data-calok="${esc(c.p.id)}">Plus tard</button></div></div>`;
  const tgt=c.target<0?`l'objectif est ${sgnKg(c.target)}`:c.target>0?`l'objectif est ${sgnKg(c.target)}`:'l\'objectif est de rester stable';
  const msg=c.dir<0?`Ça va moins vite que prévu : je propose des portions un peu plus petites (−5 %).`:c.dir>0?`Ça va plus vite que prévu : je propose des portions un peu plus grandes (+5 %).`:'Tu es dans le rythme : on garde les mêmes portions.';
  return`<div class="cal"><b>Tes portions de la semaine${ps.length>1?' : '+n:''}</b><p class="ntip">Tendance ${esc(sgnKg(c.rate))} par semaine, ${esc(tgt)}. ${esc(msg)}${esc(c.sx)}</p>${c.fast?'<p class="ntip">Perte rapide (plus d\'1 kg par semaine) : attention à ne pas trop couper, surtout avec l\'entraînement.</p>':''}
   <div class="acts2">${c.dir?`<button type="button" class="pri" data-calapp="${esc(c.p.id)}" data-adj="${c.adj}">Appliquer</button><button type="button" data-calok="${esc(c.p.id)}">Garder tel quel</button>`:`<button type="button" class="pri" data-calok="${esc(c.p.id)}">OK</button>`}</div></div>`}).join('');
 // foyer
 $('mProf').innerHTML=ps.length?ps.map((p,i)=>{const w=pWeight(p),e=Math.round(dayKcal(p,k)/10)*10;
  const g=num(p.goal),gt=g<0?'Perdre '+sgnKg(g).slice(1)+'/sem':g>0?'Prendre '+sgnKg(g).slice(1)+'/sem':'Garder son poids';
  return`<button type="button" class="prow" style="--c:${PCOL[i%PCOL.length]}" data-pe="${esc(p.id)}"><span class="av" aria-hidden="true">${esc((p.name||'?')[0].toUpperCase())}</span><span><b>${esc(p.name)}${p.me?' (moi)':''}</b><small>${w?esc(fmtKg(w)):'Poids manquant'}, ${esc(gt.toLowerCase())}${p.taste?', '+esc(tasteTxt(p)):''}${num(p.adj)&&num(p.adj)!==1?`, portions ${num(p.adj)>1?'+':'−'}${Math.round(Math.abs(num(p.adj)-1)*100)} %`:''}</small></span><span class="kc">${w?`≈ ${e.toLocaleString('fr-FR')} kcal<small>${dayProt(p)} g de protéines</small>`:''}</span></button>`}).join('')
  :'<p class="note">Commence par créer ton profil : les portions et les courses sont calculées pour chaque personne du foyer.</p><button type="button" class="prow" data-pe="new-me"><span class="av" aria-hidden="true">+</span><span><b>Créer mon profil</b><small>Taille, âge, objectif. Ton poids vient de tes pesées.</small></span></button>';
 // semaine
 const pl=planOf(mWeek),cw=ymd(mWeek)===ymd(monday(new Date()));
 $('mWk').textContent=cw?'Cette semaine':'Semaine du '+fmtDay(mWeek);
 $('mDays').innerHTML=Array.from({length:7},(_,i)=>{const d=ymd(addD(mWeek,i)),dd=parse(d),col=hasCol(d);
  const sl=SLOTS.filter(s=>s.k!=='col'||col).map(s=>{const key=i+'-'+s.k,r=recipe(pl.slots?.[key]),va=!!pl.alt?.[key];
   const po=r?slotPortions(pl,key,d,s.k):[],me=po.map(x=>x.p.name+(va?' : '+x.r.name+', ':' ')+kcTxt(x)).join(' · ')+(r&&whoTxt(pl,key)?' · '+whoTxt(pl,key):'');
   return`<button type="button" class="slot${r?'':' empty'}" data-slot="${key}"><span class="sl">${s.n}</span><span class="rn">${r?(va?'Chacun son plat':esc(r.name)):'Choisir un repas'}${r&&me?`<small><br>${esc(me)}</small>`:''}</span></button>`}).join('');
  const me=ps.find(p=>p.me),dp=me&&pWeight(me)?dayPlan(me,d):null;
  const nm=SLOTS.filter(x=>pl.slots?.[i+'-'+x.k]&&(x.k!=='col'||col)).length,open=mOpen.has(d);
  return`<details class="mday${d===k?' today':''}" data-md="${d}"${open?' open':''}><summary><span class="dsq${d===k?' td':''}">${DN[i]}</span><span class="pg-n"><b>${esc(dd.toLocaleDateString('fr-FR',{day:'numeric',month:'long'}))}${col?', séance':''}</b><small>${nm?`${nm} repas${dp&&dp.n?', '+esc((Math.round(dp.e/10)*10).toLocaleString('fr-FR'))+' kcal, '+Math.round(dp.pr)+' g de protéines':' prévu'+(nm>1?'s':'')}`:'Rien de prévu'}</small></span></summary>${dp&&dp.n?`<div class="ggs sm">${gauge('Calories',dp.e,dayKcal(me,d),'kcal')}${gauge('Protéines',dp.pr,dayProt(me),'g')}${dp.x?'':macroInfo(me,d,dp)+macroWarn(me,d,dp)}</div>`:''}${sl}</details>`}).join('');
 // courses
 const sh=shopList(mWeek),got=pl.got||{};
 $('mShop').innerHTML=sh.length?(ps.length?'':'<p class="note">Ajoute au moins une personne au foyer pour calculer les quantités.</p>')+RAYS.map(r=>{const it=sh.filter(x=>x.r===r).sort((a,b)=>a.n.localeCompare(b.n,'fr'));
  return it.length?`<div class="ray">${esc(r)}</div><div class="shopg">${it.map(x=>`<button type="button" class="shop" data-got="${esc(x.k)}" aria-pressed="${!!got[x.k]}"><span class="ck" aria-hidden="true"></span><span>${esc(x.n)}</span><span class="q">${esc(qtyTxt(x.k,x.g,true))}</span></button>`).join('')}</div>`:''}).join('')
  :'<button type="button" class="mb1" data-goplan>Prévoir mes repas</button>';
 $('mCopy').hidden=!sh.length;
 {const n=sh.filter(x=>!got[x.k]).length;$('nSegC').textContent=n&&ymd(mWeek)===ymd(monday(new Date()))?`Courses, ${n}`:'Courses'};nHead();
 // recettes perso
 const mr=myRecipes();
 const mi=myIngs();
 const off=ingOff(),here=AL.TYPES.filter(t=>mi.some(i=>AL.typeOf(i)===t.k));if(icType&&!here.some(t=>t.k===icType))icType='';
 const L=mi.map(i=>({i,t:AL.typeOf(i)})).filter(x=>!icType||x.t===icType),ord=k=>AL.TYPES.findIndex(t=>t.k===k);if(!icType)L.sort((a,b)=>ord(a.t)-ord(b.t));
 const old=$('mIng').querySelector('.tyf')?.scrollLeft||0;
 $('mIng').innerHTML=(mi.length?'':`<p class="note">Crée ici les aliments que tu manges vraiment, avec leurs valeurs pour 100 g (sur l'étiquette).</p>`)
  +(here.length>1?`<div class="tyf" role="group" aria-label="Type d'aliment">${[{k:'',n:'Tout'},...here].map(t=>`<button type="button" data-ict="${t.k}" aria-pressed="${icType===t.k}">${esc(t.n)}</button>`).join('')}</div>`:'')
  +L.map(({i,t})=>`<button type="button" class="rpick${off.includes(i.cat||'')?' ioff':''}" data-ie="${esc(i.id)}">${esc(i.name)}<small>${icType?'':esc(AL.byK[t].n)+', '}${esc(per100(uLine(i)))}${i.cat?', '+esc(i.cat):''}</small></button>`).join('');
 // étiquettes : mise en pause (ses ingrédients ne sont plus proposés) et suppression (les ingrédients restent)
 const tags=ingCats();
 $('mTag').innerHTML=(tags.length?'<h2 class="nsec">Mes étiquettes</h2>':'')+tags.map(c=>{const n=mi.filter(i=>i.cat===c).length,o=off.includes(c);
  return`<div class="tagl"><span><b>${esc(c)}</b><small>${n?`${n} ingrédient${n>1?'s':''}`:'Aucun ingrédient'}${o?', en pause':''}</small></span>${n?`<button type="button" class="mb2" data-icoff="${esc(c)}">${o?'Reprendre':'Mettre en pause'}</button>`:''}<button type="button" class="mb2 icdel" data-icdel="${esc(c)}" aria-label="Supprimer l'étiquette ${esc(c)}">Supprimer</button></div>`}).join('')
  +(off.includes('')&&mi.some(i=>!i.cat)?`<div class="tagl"><span><b>Sans étiquette</b><small>En pause</small></span><button type="button" class="mb2" data-icoff="">Reprendre</button></div>`:'');
 $('mIng').querySelector('.tyf')?.scrollTo(old,0);
 $('mRec').innerHTML=(mr.length?'':`<p class="note">Ajoute tes recettes pour les retrouver dans le planning.</p>`)+mr.map(r=>`<button type="button" class="rpick" data-re="${esc(r.id)}">${esc(r.name)}<small>${esc(MEALN[r.meal]||'')} · ≈ ${recKcal(r)} kcal${recProt(r)!=null?' · '+recProt(r)+' g prot.':''} la portion de base</small></button>`).join('');
}
// profil
function openP(p){
 pedit=p?.id||null;const me=p?p.me:!profiles().some(x=>x.me);
 $('pTitle').textContent=p?p.name:'Nouvelle personne';
 $('pName').value=p?.name||(me?'Nico':'');$('pMe').checked=!!me;$('pSex').value=p?.sex||'m';$('pAge').value=p?.age||'';$('pH').value=p?.h||'';
 $('pW').value=p?.w||'';$('pAct').value=String(p?.act||1.35);$('pS').value=p?.sess??'';$('pGoal').value=String(p?.goal??0);
 $('pDel').hidden=!p;$('pTaste').hidden=!p;syncP();$('pdlg').showModal();
}
function syncP(){const me=$('pMe').checked,lw=seriesPoids().length;$('lpS').hidden=me;
 $('pW').placeholder=me&&lw?'Dernière pesée utilisée':'72';
 $('pInfo').textContent=me?(lw?'Ton poids vient de ta dernière pesée et les jours de séance (prévus ou faits) augmentent tes portions.':'Ajoute une pesée dans Progrès, ou indique ton poids ici en attendant.'):'Mets à jour son poids ici chaque semaine pour le recalibrage.'}
$('pMe').onchange=syncP;
$('pCancel').onclick=()=>$('pdlg').close();
$('pfrm').addEventListener('submit',e=>{e.preventDefault();
 const o=pedit?items[pedit]:null,w=num($('pW').value),me=$('pMe').checked;
 if(me&&!w&&!seriesPoids().length){$('pW').focus();return}
 if(!me&&!w){$('pW').focus();return}
 const wh=[...(o?.wh||[])];if(w&&!me&&(!wh.length||wh[wh.length-1].v!==w)){const t=today();const j=wh.findIndex(x=>x.d===t);if(j>=0)wh[j]={d:t,v:w};else wh.push({d:t,v:w})}
 const p={...(o||{}),id:o?.id||'prof-'+uid(),kind:'profile',name:$('pName').value.trim()||'?',me,sex:$('pSex').value,age:num($('pAge').value)||'',h:num($('pH').value)||'',w:w||'',
  act:+$('pAct').value,sess:me?'':num($('pS').value),goal:+$('pGoal').value,adj:o?.adj||1,wh,ts:o?.ts||Date.now()};
 if(me)for(const x of profiles())if(x.me&&x.id!==p.id)put({...x,me:false});
 $('pdlg').close();put(p);if(!o)openG(p);
});
$('pDel').onclick=()=>{const b=$('pDel');if(b.dataset.sure){const id=pedit;$('pdlg').close();drop(id)}else{b.dataset.sure=1;b.textContent='Confirmer'}};
$('pdlg').addEventListener('close',()=>{const b=$('pDel');b.dataset.sure='';b.textContent='Retirer du foyer';pedit=null});
// choix d'une recette
let sVar=[],sMode='';
function openS(key,keep){
 if(!keep||sedit!==key)sMode='idees';sedit=key;const[i,s]=key.split('-'),sl=SLOTS.find(x=>x.k===s),d=ymd(addD(mWeek,+i)),pl=planOf(mWeek),r=recipe(pl.slots?.[key]),va=pl.alt?.[key];
 const ps=eaters(s,key,pl),ctx=ctxFor(pl,key);
 $('sTitle').textContent=`${parse(d).toLocaleDateString('fr-FR',{weekday:'long'}).replace(/^./,c=>c.toUpperCase())}, ${sl.n.toLowerCase()}`;const mv=foodOf(d)?.m?.[s]||'';
 if(r){const po=slotPortions(pl,key,d,s),rows=[];
  for(const y of po)for(const x of y.ing){const id=ingOf(x)?x.k:'x:'+x.k;if(!rows.some(z=>z.id===id))rows.push({id,k:x.k,n:ingOf(x)?.n||x.k})}
  const cell=(y,z)=>{const x=y.ing.find(x=>(ingOf(x)?x.k:'x:'+x.k)===z.id);return x?esc(qtyTxt(x.k,num(x.q))):'—'};
  $('sCur').innerHTML=`<div class="pcard"><div class="hd"><h3>${va?'Chacun son plat':esc(r.name)}</h3></div>${va?`<p class="note">${po.map(y=>esc(y.p.name+' : '+y.r.name)).join('<br>')}</p>`:''}${s==='col'?'':(()=>{const n=num(pl.inv?.[key]);return`<div class="qm"><b>Qui mange ?</b><div>${profiles().map(p=>{const on=!pl.abs?.[key]?.includes(p.id);return`<button type="button" data-who="${esc(p.id)}" aria-pressed="${on}">${esc(p.name)}</button>`}).join('')}${n?`<span class="qm-i"><button type="button" data-inv="-1" aria-label="Un invité de moins">−</button><span>${n} invité${n>1?'s':''}</span><button type="button" data-inv="1" aria-label="Un invité de plus">+</button></span>`:'<button type="button" class="qm-a" data-inv="1">+ Invité</button>'}</div></div>`})()}${po.length?`<table class="ptab"><tr><th>Ingrédient</th>${po.map(x=>`<th>${esc(x.p.name)}</th>`).join('')}</tr>${rows.map(z=>`<tr><td>${esc(z.n)}</td>${po.map(y=>`<td>${cell(y,z)}</td>`).join('')}</tr>`).join('')}<tr><td><b>Énergie (kcal)</b></td>${po.map(y=>`<td><b>≈ ${Math.round(y.e/10)*10}</b></td>`).join('')}</tr>${po.some(y=>y.pr!=null)?`<tr><td><b>Protéines (g)</b></td>${po.map(y=>`<td><b>${y.pr!=null?'≈ '+Math.round(y.pr):'?'}</b></td>`).join('')}</tr>`:''}</table>`:'<p class="note">Ajoute une personne au foyer pour voir les portions.</p>'}
   ${d<=today()?`<div class="seg" role="group" aria-label="Ce repas"><button type="button" data-meal="${s}" data-mj="${d}" data-mv="ok" aria-pressed="${mv==='ok'}">Suivi</button><button type="button" data-meal="${s}" data-mj="${d}" data-mv="ecart" aria-pressed="${mv==='ecart'}">Écart</button></div>${mv==='ecart'?xFields(s,foodOf(d)?.x?.[s]):''}`:''}
   ${(()=>{const c=po.filter(y=>{const t=slotKcal(y.p,d,s);return!y.r.fix&&t>0&&y.e<t*.9});return c.length?`<p class="note">Il manque ${c.map(y=>`≈ ${Math.round((slotKcal(y.p,d,s)-y.e)/10)*10} kcal${po.length>1?' pour '+esc(y.p.name):''}`).join(' et ')} : ajoute du pain, un fruit ou des noix.</p>`:''})()}<p class="note">Quantités crues, arrondies. ${s==='col'?'Collation d\'après séance, comptée seulement pour toi.':''}</p>
   <div class="qd">${r.own?`<button type="button" data-own="edit">Modifier mes ingrédients</button>`:`<button type="button" id="sOther">Autre idée</button>`}<button type="button" data-pick="">Laisser vide</button></div></div>`}
 else $('sCur').innerHTML='';
 for(const x of r?.ing||[])ctx.n[x.k]=(ctx.n[x.k]||0)+1;
 const best=rank(ps,sl,ctx).filter(x=>x.r.id!==r?.id||va).slice(0,4);
 sVar=ps.length>1?variants(ps,sl,ctx).slice(0,3):[];
 const why=x=>ps.map(p=>{const w=noWhy(p,x);return w?`${p.name} : ${w}`:''}).filter(Boolean).join(' · ');
 const all=allRecipes().filter(x=>x.meal===sl.m).map(x=>({x,w:why(x)})).sort((a,b)=>(a.w?1:0)-(b.w?1:0));
 const tabs=`<div class="s3">${[['own','Composer mon repas'],['idees',ps.length>1?'Idées pour vous':'Idées pour toi'],['toutes','Toutes les recettes']].map(([m,l])=>`<button type="button" data-smode="${m}" aria-pressed="${sMode===m}">${l}</button>`).join('')}</div>`;
 const ideas=(best.length?`<div class="ray">${ps.length>1?'Idées pour tout le monde':'Idées pour toi'}</div>`+best.map(({r:x})=>`<button type="button" class="rpick" data-pick="${esc(x.id)}">${esc(x.name)}<small>${x.gen?'Composé avec tes aliments':esc((x.ing||[]).map(y=>ingOf(y)?.n||y.k).join(', '))}</small></button>`).join(''):(ps.some(p=>p.taste)?'<p class="note">Aucune recette ne convient à tout le monde : essaie « Chacun son plat ».</p>':''))
  +(sVar.length?`<div class="ray">Chacun son plat</div><p class="note">${sl.m==='repas'?'Même accompagnement, une protéine différente pour chacun.':'Chacun le sien, selon ses goûts.'}</p>`+sVar.map((v,j)=>`<button type="button" class="rpick" data-var="${j}">${esc(v.name)}</button>`).join(''):'')
  ;const allH=all.map(({x,w})=>`<button type="button" class="rpick${w?' no':''}" data-pick="${esc(x.id)}" aria-pressed="${!va&&x.id===r?.id}">${esc(x.name)}<small>${w?'Ne convient pas · '+esc(w):esc((x.ing||[]).map(y=>ingOf(y)?.n||y.k).join(', '))}</small></button>`).join('');
 $('sList').innerHTML=tabs+(sMode==='idees'?ideas||`<p class="note">Pas d'idée pour ce repas avec ${envOf(pl).length?'tes envies de la semaine':'tes ingrédients'} : il en faudrait d'autres.</p>`:sMode==='toutes'?allH||'<p class="note">Pas encore de recette perso pour ce repas. Ajoute-en dans ton profil, « Recettes et ingrédients ».</p>':'');
 if(!$('sdlg').open)$('sdlg').showModal();
 $('sdlg').scrollTop=0;
}
function setSlot(key,id,alt){const pl=planOf(mWeek),slots={...(pl.slots||{})},al={...(pl.alt||{})};
 delete al[key];if(alt){al[key]=alt;slots[key]=Object.values(alt)[0]}else if(id)slots[key]=id;else delete slots[key];
 const auto={...(pl.auto||{})},abs={...(pl.abs||{})},inv={...(pl.inv||{})};delete auto[key];if(!slots[key]){delete abs[key];delete inv[key]}
 put({...pl,slots,alt:al,auto,abs,inv,ts:pl.ts||Date.now()})}
// écart noté depuis la fiche du repas : enregistré dès qu'un champ change
$('sCur').addEventListener('change',e=>{const b=e.target.closest('.xf');if(b&&sedit)putFood(ymd(addD(mWeek,+sedit.split('-')[0])),{x:{[b.dataset.xf]:xRead(b)}})});
$('sCancel').onclick=()=>$('sdlg').close();
$('sdlg').addEventListener('click',e=>{if(!sedit)return;
 const who=e.target.closest('[data-who]'),inv=e.target.closest('[data-inv]');
 if(who||inv){const pl=planOf(mWeek),ab=new Set(pl.abs?.[sedit]||[]);let n=num(pl.inv?.[sedit]);
  if(who)ab.has(who.dataset.who)?ab.delete(who.dataset.who):ab.add(who.dataset.who);else n=Math.min(12,Math.max(0,n+ +inv.dataset.inv));
  if(!n&&profiles().length&&profiles().every(p=>ab.has(p.id))){toast('Garde au moins une personne, ou laisse ce repas vide');return}
  const y=$('sdlg').scrollTop;put({...pl,abs:{...(pl.abs||{}),[sedit]:[...ab]},inv:{...(pl.inv||{}),[sedit]:n},ts:pl.ts||Date.now()});openS(sedit,true);$('sdlg').scrollTop=y;return}
 const o=e.target.closest('#sOther');
 if(o){const pl=planOf(mWeek),[i,s]=sedit.split('-'),sl=SLOTS.find(x=>x.k===s),ps=eaters(s,sedit,pl),ctx=ctxFor(pl,sedit),cur=pl.slots?.[sedit],va=pl.alt?.[sedit];
  if(va){const v=variants(ps,sl,ctx).find(v=>JSON.stringify(v.alt)!==JSON.stringify(va));if(v){setSlot(sedit,null,v.alt);openS(sedit)}return}
  for(const x of recipe(cur)?.ing||[])ctx.n[x.k]=(ctx.n[x.k]||0)+2;const n=rank(ps,sl,ctx).find(x=>x.r.id!==cur);if(n){setSlot(sedit,n.r.id);openS(sedit)}else toast('Pas d\'autre idée pour l\'instant');return}
 const sm=e.target.closest('[data-smode]');if(sm){if(sm.dataset.smode==='own'){const r=recipe(planOf(mWeek).slots?.[sedit]);openR(r?.own?r:null,sedit);return}sMode=sMode===sm.dataset.smode?'':sm.dataset.smode;openS(sedit,true);return}
 const ow=e.target.closest('[data-own]');if(ow){const r=recipe(planOf(mWeek).slots?.[sedit]);openR(ow.dataset.own==='edit'&&r?.own?r:null,sedit);return}
 const v=e.target.closest('[data-var]');if(v){setSlot(sedit,null,sVar[+v.dataset.var].alt);openS(sedit);return}
 const b=e.target.closest('[data-pick]');if(!b)return;setSlot(sedit,b.dataset.pick);
 if(b.dataset.pick)openS(sedit);else $('sdlg').close()});
// recettes perso
// recherche dans ses propres ingrédients. La table Ciqual ne sert plus qu'à préremplir la fiche d'un ingrédient
const norm=t=>String(t).toLowerCase().replace(/œ/g,'oe').replace(/æ/g,'ae').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
let CQ=null;
const loadCQ=()=>CQ||(CQ=fetch('data/ciqual.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{for(const a of d.f)a.s=norm(a[1]);return d}).catch(()=>{CQ=null;return null}));
// src : '' tous mes ingrédients, 't:' + type, ou une étiquette
function findFoods(q,src=''){
 const w=norm(q).split(/[\s,]+/).filter(Boolean),off=ingOff();
 return myIngs().filter(i=>(src.startsWith('t:')?AL.typeOf(i)===src.slice(2):!src||i.cat===src)&&!off.includes(i.cat||'')&&w.every(x=>norm(i.name).includes(x))).slice(0,40).map(uLine)}
// valeurs moyennes pour 100 g d'un aliment courant : base intégrée, puis table Ciqual (Anses)
async function refFoods(q){
 const w=norm(q).split(/[\s,]+/).filter(Boolean),hit=t=>w.every(x=>t.includes(x));if(!w.length)return[];
 const base=Object.values(ING).filter(i=>hit(norm(i.n))).slice(0,2).map(i=>({n:i.n,kc:i.k,pr:i.pr,gl:i.gl,li:i.li})),d=await loadCQ();if(!d)return base.length?base:null;
 return[...base,...d.f.filter(a=>hit(a.s)).sort((a,b)=>(a.s.startsWith(w[0])?0:1)-(b.s.startsWith(w[0])?0:1)||a[1].length-b[1].length).slice(0,8-base.length).map(a=>({n:a[1],kc:a[2],pr:a[3],gl:a[4],li:a[5]}))]}
const foodOfLine=x=>ING[x.k]?{k:x.k}:x.c?{k:x.k,c:1,n:x.n,kc:x.kc,pr:x.pr,gl:x.gl,li:x.li,r:x.r}:null;
const per100=f=>{const i=ingOf(f);return i?`${Math.round(i.k)} kcal · ${String(Math.round(num(i.pr)*10)/10).replace('.',',')} g prot. / 100 g`:''};
const ingRow=(x={})=>{const f=foodOfLine(x);return`<div class="ingr"${f?` data-f="${esc(JSON.stringify(f))}"`:''}><input type="text" data-in value="${esc(ingOf(x)?.n||x.k||'')}" placeholder="Ingrédient (ex. poulet, lentilles…)" aria-label="Ingrédient" autocomplete="off"><input type="number" data-iq inputmode="decimal" min="0" value="${esc(x.q||'')}" placeholder="g" aria-label="Quantité en grammes"><button type="button" data-irm aria-label="Retirer">✕</button><small class="ii">${f?esc(per100(f)):''}</small><div class="sugg" hidden></div></div>`};
const rowFood=row=>{try{return row.dataset.f?JSON.parse(row.dataset.f):null}catch{return null}};
function rTot(){let e=0,pr=0,gl=0,li=0,n=0,u=0;for(const row of $('rIng').querySelectorAll('.ingr')){const q=num(row.querySelector('[data-iq]').value),f=rowFood(row);
  if(!q||!row.querySelector('[data-in]').value.trim())continue;if(f){e+=kc({...f,q});pr+=pc({...f,q});gl+=gc({...f,q});li+=lc({...f,q});n++}else u++}
 const bar=(l,v,max,unit,c)=>`<div class="gg" style="--gc:${c}"><div class="gg-h"><span>${l}</span><b>${esc(Math.round(v).toLocaleString('fr-FR'))} <small>${unit}</small></b></div><div class="gg-t"><i style="width:${Math.min(100,v/max*100)}%"></i></div></div>`;
 $('rTot').innerHTML=n?`<span class="rt-h">${rOwn?'Total du repas':'Total d\'une portion'}${u?` (sans ${u} ingrédient${u>1?'s':''} inconnu${u>1?'s':''})`:''}</span><div class="ggs">${bar('Calories',Math.round(e/10)*10,1200,'kcal','var(--orange)')}${bar('Protéines',pr,80,'g','var(--blue)')}</div><div class="mac"><span>Glucides <b>${Math.round(gl)} g</b></span><span>Lipides <b>${Math.round(li)} g</b></span></div>`:''}
let rOwn=null;
function openR(r,ownKey){redit=r?.id||null;rOwn=ownKey||null;const sl=ownKey&&SLOTS.find(x=>x.k===ownKey.split('-')[1]);
 $('rTitle').textContent=ownKey?'Mon repas':r?'Ma recette':'Nouvelle recette';$('rName').value=r?.name||(ownKey?'Mon '+sl.n.toLowerCase():'');$('rMeal').value=r?.meal||sl?.m||'repas';
 $('rMealL').hidden=$('rKcalL').hidden=!!ownKey;$('rLeg').textContent=ownKey?'Ingrédients et quantités pour toi (cru)':'Ingrédients pour 1 portion (cru)';$('rDelB').hidden=!!ownKey;
 fillSrc();$('rIng').innerHTML=(r?.ing?.length?r.ing:[{},{},{}]).map(ingRow).join('');$('rKcal').value=r?.kcal||'';$('rDel').hidden=!r;rTot();$('rdlg').showModal()}
$('rAddI').onclick=()=>$('rIng').insertAdjacentHTML('beforeend',ingRow());
// « Chercher dans » : tous mes ingrédients, un type ou une étiquette
function fillSrc(){const sel=$('rSrc'),cur=sel.value,off=ingOff(),mi=myIngs().filter(i=>!off.includes(i.cat||''));
 const o=(v,l)=>`<option value="${esc(v)}">${esc(l)}</option>`,ty=AL.TYPES.map(t=>[t,mi.filter(i=>AL.typeOf(i)===t.k).length]).filter(x=>x[1]),tg=ingCats().filter(c=>mi.some(i=>i.cat===c));
 sel.innerHTML=o('','Tous mes ingrédients')+(ty.length?`<optgroup label="Par type">${ty.map(([t,n])=>o('t:'+t.k,`${t.n} (${n})`)).join('')}</optgroup>`:'')+(tg.length?`<optgroup label="Par étiquette">${tg.map(c=>o(c,`${c} (${mi.filter(i=>i.cat===c).length})`)).join('')}</optgroup>`:'');
 sel.value=[...sel.options].some(x=>x.value===cur)?cur:''}
$('rSrc').onchange=()=>{for(const row of $('rIng').querySelectorAll('.ingr')){const b=row.querySelector('.sugg');b.hidden=true;b.innerHTML=''}
 const row=[...$('rIng').querySelectorAll('.ingr')].find(r=>!r.querySelector('[data-in]').value.trim());if(row){row.querySelector('[data-in]').focus();suggest(row)}};
// une seule liste ouverte à la fois
$('rIng').addEventListener('focusin',e=>{if(!e.target.matches('[data-in]'))return;const row=e.target.closest('.ingr');for(const b of $('rIng').querySelectorAll('.sugg'))if(!row.contains(b))b.hidden=true;if(!rowFood(row))suggest(row)});
function suggest(row){const q=row.querySelector('[data-in]').value,box=row.querySelector('.sugg'),src=$('rSrc').value,res=findFoods(q,src);
 row._res=res;box.hidden=false;
 box.innerHTML=(res.length?'':`<p class="note">${q.trim()?'Tu n\'as pas encore cet aliment.':'Tu n\'as pas encore créé d\'aliment ici.'}</p>`)
  +res.map((f,i)=>`<button type="button" class="sg" data-sg="${i}">${esc(f.n)}<small>${esc(per100(f))}</small></button>`).join('')
  +`<button type="button" class="sg" data-sgnew>+ Créer ${q.trim()?`« ${esc(q.trim())} »`:'un ingrédient'}</button>`}
function pickFood(row,f){row.dataset.f=JSON.stringify(foodOfLine({...f,kc:f.kc}));row.querySelector('[data-in]').value=f.n;row.querySelector('.ii').textContent=per100(f);
 const box=row.querySelector('.sugg');box.hidden=true;box.innerHTML='';const q=row.querySelector('[data-iq]');if(!q.value)q.focus();rTot()}
$('rIng').addEventListener('input',e=>{const row=e.target.closest('.ingr');if(!row)return;
 if(e.target.matches('[data-in]')){delete row.dataset.f;row.querySelector('.ii').textContent='';suggest(row)}rTot()});
$('rIng').addEventListener('keydown',e=>{if(e.key!=='Enter'||!e.target.matches('[data-in]'))return;e.preventDefault();const row=e.target.closest('.ingr');if(row._res?.length&&!row.querySelector('.sugg').hidden)pickFood(row,row._res[0])});
$('rIng').onclick=e=>{const b=e.target.closest('[data-irm]');if(b){b.parentElement.remove();rTot();return}
 const nw=e.target.closest('[data-sgnew]');if(nw){const row=nw.closest('.ingr');openI(null,row,row.querySelector('[data-in]').value.trim(),$('rSrc').value);return}
 const s=e.target.closest('[data-sg]');if(s){const row=s.closest('.ingr');pickFood(row,row._res[+s.dataset.sg])}};
$('rCancel').onclick=()=>$('rdlg').close();
$('rfrm').addEventListener('submit',e=>{e.preventDefault();const o=redit?items[redit]:null;
 const byN=Object.fromEntries(Object.entries(ING).map(([k,i])=>[i.n.toLowerCase(),k]));
 const ing=[...$('rIng').querySelectorAll('.ingr')].map(row=>{const n=row.querySelector('[data-in]').value.trim(),q=num(row.querySelector('[data-iq]').value),f=rowFood(row);
  if(!n||!q)return null;if(f)return{...f,q};return{k:byN[n.toLowerCase()]||n,q}}).filter(Boolean);
 const own=rOwn;
 const r={...(o||{}),id:o?.id||(own?'rec-own-':'rec-')+uid(),kind:'recipe',name:$('rName').value.trim()||(own?'Mon repas':''),meal:$('rMeal').value,ing,kcal:own?'':num($('rKcal').value)||'',ts:o?.ts||Date.now(),...(own?{own:true,fix:true}:{})};
 if(!r.name)return;if(own&&!ing.length){toast('Ajoute au moins un ingrédient avec sa quantité');return}
 $('rdlg').close();put(r);
 if(own){setSlot(own,r.id);openS(own);toast('Repas enregistré')}else toast(o?'Recette mise à jour':'Recette ajoutée')});
$('rDel').onclick=()=>{const b=$('rDel');if(b.dataset.sure){const id=redit;$('rdlg').close();drop(id)}else{b.dataset.sure=1;b.textContent='Confirmer'}};
$('rdlg').addEventListener('close',()=>{const b=$('rDel');b.dataset.sure='';b.textContent='Supprimer la recette';redit=null;rOwn=null});
// mes ingrédients : création depuis l'éditeur de recette (choisi aussitôt dans la ligne) ou depuis le profil
let iedit=null,iRow=null,iType='',iTouched=false,iRef=[];
const IV=[['iKc','kc'],['iPr','pr'],['iGl','gl'],['iLi','li']];
function renderIT(){$('iType').innerHTML=AL.TYPES.map(t=>`<button type="button" data-it="${t.k}" aria-pressed="${iType===t.k}">${esc(t.b)}</button>`).join('');if(iType)$('iTypeE').hidden=true}
// src : ce qui était choisi dans « Chercher dans » (type ou étiquette), repris dans la fiche
function openI(i,row,name,src=''){iedit=i?.id||null;iRow=row||null;$('iTitle').textContent=i?'Mon ingrédient':'Nouvel ingrédient';$('iOk').textContent=i?'Enregistrer':'Ajouter';
 $('iName').value=i?.name||name||'';const st=src.startsWith('t:')?src.slice(2):'';
 iTouched=!!(i||st);iType=i?AL.typeOf(i):st||AL.byName(name||'');renderIT();$('iTypeE').hidden=true;$('iRef').hidden=true;
 $('iCat').innerHTML=[['','Aucune'],...ingCats().map(c=>[c,c]),['__new','+ Nouvelle étiquette…']].map(([v,l])=>`<option value="${esc(v)}">${esc(l)}</option>`).join('');
 $('iCat').value=i?.cat||(st?'':src);$('iNew').value='';$('iNewL').hidden=true;for(const[f,k]of IV)$(f).value=i?.[k]??'';
 $('iDelB').hidden=!i;$('idlg').showModal();$('idlg').scrollTop=0}
$('iCancel').onclick=()=>$('idlg').close();
$('iCat').onchange=()=>{const n=$('iCat').value==='__new';$('iNewL').hidden=!n;if(n)$('iNew').focus()};
// le type suit le nom tant qu'il n'a pas été choisi à la main
$('iName').addEventListener('input',()=>{$('iRef').hidden=true;if(!iTouched){iType=AL.byName($('iName').value);renderIT()}});
$('iType').onclick=e=>{const b=e.target.closest('[data-it]');if(b){iType=b.dataset.it;iTouched=true;renderIT()}};
// préremplir : valeurs moyennes d'un aliment au nom proche
$('iPre').onclick=async()=>{const q=$('iName').value.trim(),box=$('iRef');if(!q){$('iName').focus();return}
 const res=await refFoods(q);if($('iName').value.trim()!==q)return;iRef=res||[];box.hidden=false;
 box.innerHTML=iRef.length?iRef.map((f,i)=>`<button type="button" class="sg" data-ir="${i}">${esc(f.n)}<small>${Math.round(num(f.kc))} kcal, ${esc(String(Math.round(num(f.pr)*10)/10).replace('.',','))} g de protéines</small></button>`).join(''):`<p class="note">${res?'Rien trouvé avec ce nom. Essaie plus court, ou recopie l\'étiquette.':'Pas de réseau : recopie les valeurs de l\'étiquette.'}</p>`};
$('iRef').onclick=e=>{const f=iRef[e.target.closest('[data-ir]')?.dataset.ir];if(!f)return;for(const[x,k]of IV)$(x).value=f[k]==null||f[k]===''?'':Math.round(num(f[k])*10)/10;$('iRef').hidden=true};
$('mAddI').onclick=()=>openI(null);
$('ifrm').addEventListener('submit',e=>{e.preventDefault();const o=iedit?items[iedit]:null,name=$('iName').value.trim();if(!name)return;
 if(!iType){$('iTypeE').hidden=false;$('iType').scrollIntoView({block:'center'});return}
 const v=f=>{const x=$(f).value;return x===''?'':Math.max(0,num(x))};
 let cat=$('iCat').value;if(cat==='__new'){cat=$('iNew').value.trim();if(!cat){$('iNew').focus();return}
  const ex=ingCats().find(c=>norm(c)===norm(cat));if(ex)cat=ex;else putSet({ingCats:[...(items.settings?.ingCats||[]),cat]})}
 const it={...(o||{}),id:o?.id||'ing-'+uid(),kind:'ingredient',name,type:iType,cat,kc:v('iKc'),pr:v('iPr'),gl:v('iGl'),li:v('iLi'),ts:o?.ts||Date.now()};
 const row=iRow;$('idlg').close();put(it);if($('rdlg').open)fillSrc();if(row&&row.isConnected)pickFood(row,uLine(it));toast(o?'Ingrédient mis à jour':'Ingrédient ajouté')});
$('iDel').onclick=()=>{const b=$('iDel');if(b.dataset.sure){const id=iedit;$('idlg').close();drop(id)}else{b.dataset.sure=1;b.textContent='Confirmer'}};
$('idlg').addEventListener('close',()=>{const b=$('iDel');b.dataset.sure='';b.textContent="Supprimer l'ingrédient";iedit=null;iRow=null});
/* ---------- goûts et propositions de repas ---------- */
const DIETS={tout:'Je mange de tout',sansporc:'Sans porc (ou halal)',pesco:'Pas de viande, poisson oui',vege:'Végétarien'};
const ALLERG={gluten:'Gluten',lactose:'Lactose',oeuf:'Œufs',poisson:'Poisson',coque:'Fruits à coque',arachide:'Arachide'};
// étiquettes d'un ingrédient (régime, allergènes) : connues pour la base intégrée, devinées d'après le nom sinon
const TAGK={poulet:'viande',dinde:'viande',boeuf:'viande',jambon:'viande porc',saumon:'poisson',cabillaud:'poisson',thon:'poisson',oeuf:'oeuf',
 fblanc:'lactose',skyr:'lactose',ygrec:'lactose',lait:'lactose',emmental:'lactose',feta:'lactose',mozza:'lactose',
 pates:'gluten',semoule:'gluten',avoine:'gluten',tortilla:'gluten',pain:'gluten',amandes:'coque',cacahuete:'arachide'};
const TAGRX=[['porc',/porc|jambon|lard|saucis|chorizo|bacon|rillette|pancetta/],
 ['viande',/porc|jambon|lard|saucis|chorizo|bacon|boeuf|veau|poulet|dinde|agneau|mouton|canard|viande|steak|lapin|merguez|gibier|abat/],
 ['poisson',/poisson|saumon|thon|cabillaud|colin|crevette|moule|sardine|maquereau|truite|merlu|surimi|crustace|mollusque|calamar|hareng|anchois/],
 ['gluten',/\bble\b|pain|pates|semoule|farine|avoine|seigle|orge|biscuit|tortilla|couscous|boulgour|chapelure/],
 ['lactose',/lait|fromage|yaourt|creme|beurre|emmental|mozzarella|feta|skyr|ricotta|comte/],
 ['oeuf',/(^|[^b])oeuf/],['coque',/amande|noix|noisette|cajou|pistache/],['arachide',/cacahuete|arachide/]];
function tagsOf(x){const mt=!ING[x.k]&&AL.byK[ingOf(x)?.t]?.tag;if(ING[x.k])return(TAGK[x.k]||'').split(' ').filter(Boolean);const n=norm(ingOf(x)?.n||x.k);return TAGRX.filter(([,rx])=>rx.test(n)).map(([t])=>t).concat(mt||[])}
const tasteOf=p=>p.taste||{};
// goût pour un ingrédient : 1 j'aime, -1 je n'aime pas. Les goûts donnés sur l'ancienne liste (« poulet ») valent pour « Poulet fermier »
const tasteV=(v,x)=>{if(!v)return 0;if(v[x.k]!=null)return v[x.k];if(!String(x.k).startsWith('u:'))return 0;
 const n=norm(ingOf(x)?.n||'');for(const k in v)if(ING[k]&&(n===norm(ING[k].n)||!['lait','pomme','miel'].includes(k)&&new RegExp('\\b'+k).test(n)))return v[k];return 0};
// ce qui empêche une recette de convenir à une personne ('' si elle convient)
function noWhy(p,r){const t=tasteOf(p),al=t.al||[],bad=new Set();
 for(const x of r.ing||[]){const tg=tagsOf(x),n=ingOf(x)?.n||x.k;
  if(tasteV(t.v,x)===-1||al.some(a=>tg.includes(a))||t.diet==='vege'&&(tg.includes('viande')||tg.includes('poisson'))||t.diet==='pesco'&&tg.includes('viande')||t.diet==='sansporc'&&tg.includes('porc'))bad.add(n)}
 return[...bad].join(', ')}
const likeScore=(p,r)=>(r.ing||[]).reduce((a,x)=>a+(tasteV(tasteOf(p).v,x)===1?1:0),0);
// anciennes assiettes composées avec la liste générique : gardées seulement pour lire les plannings déjà faits
const GP={poulet:130,dinde:130,boeuf:125,saumon:120,cabillaud:150,thon:120,oeuf:150},GS={riz:75,pates:85,quinoa:70,semoule:75,lentilles:70,pdt:250,patate:250},
 GV={brocoli:'brocoli',courgette:'courgettes',poivron:'poivrons',hverts:'haricots verts',epinards:'épinards',carotte:'carottes',champi:'champignons',tomate:'tomates'};
const GPN={poulet:'Poulet',dinde:'Dinde',boeuf:'Bœuf haché',saumon:'Saumon',cabillaud:'Cabillaud',thon:'Thon',oeuf:'Œufs'},
 GSN={riz:'riz',pates:'pâtes',quinoa:'quinoa',semoule:'semoule',lentilles:'lentilles corail',pdt:'pommes de terre',patate:'patate douce'};
function genRecipe(id){const[,p,s,v]=String(id).split('-');if(!GP[p]||!GS[s]||!GV[v])return null;
 return{id,gen:true,meal:'repas',name:`${GPN[p]}, ${GSN[s]} et ${GV[v]}`,ing:[{k:p,q:GP[p]},{k:s,q:GS[s]},{k:v,q:200},{k:'huile',q:10}]}}
// repas composé avec ses ingrédients : id 'mix:repas:ing-a+ing-b', l'assiette se recalcule pour chacun
const mixId=(m,L)=>`mix:${m}:${L.map(i=>i.id).join('+')}`;
function mixRecipe(id){const[,meal,ids]=String(id).split(':'),L=(ids||'').split('+').map(i=>items[i]).filter(i=>i?.kind==='ingredient');if(!L.length)return null;
 // nom : le plat, puis « + » ce qui l'accompagne (fruit, fromage, noix) ; l'huile n'y est pas, sauf s'il ne reste qu'elle
 const T=L.map(x=>[x,AL.typeOf(x)]),side=([x,t])=>meal==='repas'?t==='fruit'||t==='laitier'||t==='gras':t==='gras',M=T.filter(x=>!side(x)),X=T.filter(x=>side(x)&&M.length&&!(x[1]==='gras'&&num(x[0].kc)>=720)),n=(M.length?M:T).map(([x],j)=>j?low1(x.name):x.name);
 return{id,gen:true,meal,name:(n.length>1?n.slice(0,-1).join(', ')+' et '+n[n.length-1]:n[0])+X.map(([x])=>' + '+low1(x.name)).join(''),ing:L.map(i=>({...uLine(i),q:AS.portionBase({...i,type:AL.typeOf(i)})}))}}
const low1=t=>{t=String(t);return/^[A-ZÀ-ÖØ-ÞŒ][^A-ZÀ-ÖØ-Þ]/.test(t)?t[0].toLowerCase()+t.slice(1):t};
// « Mes envies » : aliments choisis pour la semaine (mealplan.env) ; sans choix, tous ses ingrédients non mis en pause
const envOf=pl=>(pl.env||[]).filter(id=>items[id]?.kind==='ingredient');
const poolOf=pl=>{const e=envOf(pl),off=ingOff();return(e.length?e.map(id=>items[id]):myIngs().filter(i=>!off.includes(i.cat||''))).map(i=>({...i,type:AL.typeOf(i)}))};
const okFor=(ps,i)=>ps.every(p=>!noWhy(p,{ing:[uLine(i)]}));
const mainProt=r=>(r.ing||[]).find(x=>['viande','poisson','oeuf','legsec'].includes(lineType(x)))?.k||'';
// déjà prévu cette semaine (pour varier) et protéines des repas voisins (même jour, même repas la veille)
function ctxFor(pl,key){const[i,s]=key.split('-'),used={},n={},avoid=new Set(),ids=k=>[...new Set([pl.slots?.[k],...Object.values(pl.alt?.[k]||{})].filter(Boolean))];
 for(const k in pl.slots||{})if(k!==key)for(const id of ids(k)){used[id]=(used[id]||0)+1;for(const x of recipe(id)?.ing||[])n[x.k]=(n[x.k]||0)+1}
 for(const k of[`${i}-pdj`,`${i}-midi`,`${i}-soir`,`${+i-1}-${s}`])if(k!==key)for(const id of ids(k)){const r=recipe(id);if(r)avoid.add(mainProt(r))}
 return{used,n,avoid,pool:poolOf(pl),env:new Set(envOf(pl)),d:ymd(addD(parse(pl.week||pl.id.slice(5)),+i)),s}}
const ingScore=(ps,ctx)=>i=>ps.reduce((a,p)=>a+tasteV(tasteOf(p).v,{k:'u:'+i.id}),0)-1.2*(ctx.n['u:'+i.id]||0)-(ctx.avoid.has('u:'+i.id)?3:0);
// un repas composé pour ps ; il est complété si l'un d'eux est loin de ses calories
function mix(ps,sl,ctx,fixe,pool){pool=pool||ctx.pool.filter(i=>okFor(ps,i));
 const L=AS.compose(pool,sl.m,{fixe,score:ingScore(ps,ctx),neuf:ctx.env.size?i=>ctx.env.has(i.id)&&!ctx.n['u:'+i.id]:null,
  court:l=>{const r=mixRecipe(mixId(sl.m,l));return ps.some(p=>{const t=slotKcal(p,ctx.d,ctx.s);return t>0&&portion1(p,r,ctx.d,ctx.s).e<t*.92})}});
 return L?mixRecipe(mixId(sl.m,L)):null}
// une recette entre dans « Mes envies » si ses protéines et féculents en font partie
const inEnv=(r,ctx)=>!ctx.env.size||(r.ing||[]).every(x=>!['viande','poisson','oeuf','legsec','feculent'].includes(lineType(x))||String(x.k).startsWith('u:')&&ctx.env.has(x.k.slice(2)));
// recettes perso et repas composés qui conviennent à tous, des plus adaptés aux moins adaptés (un peu de hasard pour varier)
function rank(ps,sl,ctx,n=12){const out=allRecipes().filter(r=>r.meal===sl.m&&inEnv(r,ctx)&&ps.every(p=>!noWhy(p,r))).map(r=>({r,s:ps.reduce((a,p)=>a+likeScore(p,r),0)+.5-3*(ctx.used[r.id]||0)-(ctx.avoid.has(mainProt(r))?3:0)+Math.random()*.8}));
 const seen=new Set(),pool=ctx.pool.filter(i=>okFor(ps,i)),sc=ingScore(ps,ctx);
 // chaque idée déjà trouvée rend ses aliments moins probables dans la suivante, pour de vraies alternatives
 const loc={...ctx,n:{...ctx.n}};
 for(let j=0;j<n;j++){const r=mix(ps,sl,loc,null,pool);if(!r)break;for(const x of r.ing)loc.n[x.k]=(loc.n[x.k]||0)+.7;if(seen.has(r.id))continue;seen.add(r.id);
  // moyenne des goûts et de la variété, pour qu'un repas de 5 aliments ne passe pas devant une recette par sa seule longueur
  out.push({r,s:r.ing.reduce((a,x)=>a+sc({id:x.k.slice(2)}),0)/r.ing.length-2*(ctx.used[r.id]||0)+Math.random()*.4})}
 return out.sort((a,b)=>b.s-a.s)}
// variantes : même féculent et même légume pour tous, chacun sa protéine
function variants(ps,sl,ctx){if(!ps.some(p=>p.taste))return[];const alt=pick=>Object.fromEntries(ps.map((p,j)=>[p.id,pick[j].id]));
 if(sl.m!=='repas'){const pick=ps.map(p=>rank([p],sl,ctx,4)[0]?.r);if(pick.some(x=>!x)||new Set(pick.map(r=>r.id)).size<2)return[];
  return[{s:0,alt:alt(pick),name:ps.map((p,j)=>`${p.name} : ${pick[j].name}`).join(' · ')}]}
 const out=[],com=ctx.pool.filter(i=>okFor(ps,i)),sc=ingScore(ps,ctx),P=i=>['viande','poisson','oeuf','legsec'].includes(i.type),best=(L,f)=>L.map(i=>({i,s:f(i)+Math.random()*.8})).sort((a,b)=>b.s-a.s)[0]?.i;
 for(let j=0;j<6;j++){const fec=best(com.filter(AS.fecRepas),sc),leg=best(com.filter(i=>i.type==='legume'),sc);if(!fec||!leg)break;
  const pr=ps.map(p=>best(ctx.pool.filter(i=>P(i)&&okFor([p],i)),ingScore([p],ctx)));if(pr.some(x=>!x)||new Set(pr.map(i=>i.id)).size<2)continue;
  const pick=ps.map((p,k)=>mix([p],{m:'repas'},{...ctx,env:new Set()},{prot:pr[k],fec,leg}));if(pick.some(x=>!x))continue;
  const a=alt(pick);if(out.some(v=>JSON.stringify(v.alt)===JSON.stringify(a)))continue;
  out.push({s:ps.reduce((t,p,k)=>t+likeScore(p,pick[k]),0),alt:a,name:`${fec.name} et ${low1(leg.name)} · `+ps.map((p,k)=>`${p.name} : ${low1(pr[k].name)}`).join(' · ')})}
 return out.sort((a,b)=>b.s-a.s)}
// questionnaire de goûts
let gedit=null,gdraft=null;
function openG(p){gedit=p.id;const t=p.taste||{};gdraft={diet:t.diet||'tout',al:[...(t.al||[])],v:{...(t.v||{})}};
 $('gTitle').textContent='Goûts · '+p.name;$('gDiet').value=gdraft.diet;renderG();$('gdlg').showModal();$('gdlg').scrollTop=0}
function renderG(){
 $('gAl').innerHTML=Object.entries(ALLERG).map(([k,n])=>`<button type="button" class="gchip" data-al="${k}" aria-pressed="${gdraft.al.includes(k)}">${esc(n)}</button>`).join('');
 const by=AL.TYPES.map(t=>[t.n,myIngs().filter(i=>AL.typeOf(i)===t.k)]).filter(x=>x[1].length),off=i=>!!noWhy({taste:{diet:gdraft.diet,al:gdraft.al}},{ing:[uLine(i)]});
 $('gFood').innerHTML=by.map(([f,L])=>`<div class="ray">${esc(f)}</div><div class="chips">${L.map(i=>{const k='u:'+i.id,v=tasteV(gdraft.v,{k}),o=off(i);
  return`<button type="button" class="gchip" data-gv="${k}" data-v="${o?'off':v}"${o?' disabled':''} aria-label="${esc(i.name)} : ${o?'exclu':v>0?'j\'aime':v<0?'je n\'aime pas':'neutre'}">${v>0&&!o?'👍 ':v<0&&!o?'👎 ':''}${esc(i.name)}</button>`}).join('')}</div>`).join('')||'<p class="note">Crée d\'abord tes ingrédients dans ton profil : tu pourras dire ici lesquels tu aimes.</p>'}
$('gDiet').onchange=()=>{gdraft.diet=$('gDiet').value;renderG()};
$('gdlg').addEventListener('click',e=>{const a=e.target.closest('[data-al]');if(a){const k=a.dataset.al;gdraft.al=gdraft.al.includes(k)?gdraft.al.filter(x=>x!==k):[...gdraft.al,k];renderG();return}
 const g=e.target.closest('[data-gv]');if(g){const k=g.dataset.gv,v=tasteV(gdraft.v,{k});gdraft.v[k]=v===0?1:v>0?-1:0;renderG()}});
$('gCancel').onclick=()=>$('gdlg').close();
$('gfrm').addEventListener('submit',e=>{e.preventDefault();const p=items[gedit];$('gdlg').close();if(!p)return;put({...p,taste:gdraft});toast('Goûts enregistrés : les idées de repas en tiennent compte')});
$('gdlg').addEventListener('close',()=>{gedit=null});
$('pTaste').onclick=()=>{const p=pedit&&items[pedit];if(p){$('pdlg').close();openG(p)}};
// actions
$('mAddP').onclick=()=>openP(null);$('mAddR').onclick=()=>openR(null);
$('mPrev').onclick=()=>{mWeek=addD(mWeek,-7);renderMeals()};$('mNext').onclick=()=>{mWeek=addD(mWeek,7);renderMeals()};
// « Mes envies » : choisir ses aliments de la semaine, puis faire les menus avec
let envSel=new Set();
$('mFill').onclick=()=>{if(!myIngs().length){openI(null);return}envSel=new Set(envOf(planOf(mWeek)));$('eWk').textContent=ymd(mWeek)===ymd(monday(new Date()))?'cette semaine':'la semaine du '+fmtDay(mWeek);renderE();$('vdlg').showModal();$('vdlg').scrollTop=0};
function renderE(){const off=ingOff(),L=myIngs().filter(i=>envSel.has(i.id)||!off.includes(i.cat||'')),n=envSel.size;
 $('eList').innerHTML=AL.TYPES.map(t=>[t,L.filter(i=>AL.typeOf(i)===t.k)]).filter(x=>x[1].length).map(([t,l])=>`<h3>${esc(t.n)}</h3><div class="chips">${l.map(i=>`<button type="button" data-env="${esc(i.id)}" aria-pressed="${envSel.has(i.id)}">${esc(i.name)}</button>`).join('')}</div>`).join('');
 const m=AS.manque((n?L.filter(i=>envSel.has(i.id)):L).map(i=>({...i,type:AL.typeOf(i)})));
 $('eMiss').textContent=m.length?`Pour des repas complets, il manque ${m.length>1?m.slice(0,-1).join(', ')+' et '+m[m.length-1]:m[0]}.`:'';
 $('eGo').textContent=n?`Faire mes menus avec ${n} aliment${n>1?'s':''}`:'Faire mes menus avec tous mes aliments'}
$('eList').onclick=e=>{const b=e.target.closest('[data-env]');if(!b)return;const k=b.dataset.env,y=$('vdlg').scrollTop;envSel.has(k)?envSel.delete(k):envSel.add(k);renderE();$('vdlg').scrollTop=y;$('eList').querySelector(`[data-env="${CSS.escape(k)}"]`)?.focus({preventScroll:true})};
$('vCancel').onclick=()=>$('vdlg').close();
$('vfrm').addEventListener('submit',e=>{e.preventDefault();$('vdlg').close();fillWeek([...envSel])});
// Remplit la semaine à partir d'aujourd'hui. Ce que l'appli avait proposé (plan.auto) est refait ;
// les repas choisis à la main, déjà mangés ou passés ne bougent pas.
function fillWeek(env){const old=planOf(mWeek),pl={...old,env,slots:{...(old.slots||{})},alt:{...(old.alt||{})},auto:{...(old.auto||{})}},todo=[];let n=0;
 for(let i=0;i<7;i++){const d=ymd(addD(mWeek,i));if(d<today())continue;
  for(const s of SLOTS){const key=i+'-'+s.k;if(s.k==='col'&&!hasCol(d)||foodOf(d)?.m?.[s.k]||pl.slots[key]&&!pl.auto[key])continue;delete pl.slots[key];delete pl.alt[key];delete pl.auto[key];todo.push([i,s,key])}}
 for(const[i,s,key]of todo){const ps=eaters(s.k,key,pl),ctx=ctxFor(pl,key),c=rank(ps,s,ctx,6)[0];
  // plat commun d'abord ; chacun son plat si rien ne convient à tous, ou une fois pour une envie que l'un d'eux ne mange pas
  const solo=ps.length>1&&s.m==='repas'?ctx.pool.filter(x=>ctx.env.has(x.id)&&['viande','poisson','oeuf','legsec'].includes(x.type)&&!ctx.n['u:'+x.id]&&!okFor(ps,x)&&ps.some(p=>okFor([p],x))):[];
  const v=ps.length>1&&(!c||solo.length)?variants(ps,s,ctx).find(v=>!c||solo.some(x=>Object.values(v.alt).some(id=>id.split(/[:+]/).includes(x.id)))):null;
  if(c&&!v)pl.slots[key]=c.r.id;else if(v){pl.alt[key]=v.alt;pl.slots[key]=Object.values(v.alt)[0]}else continue;
  pl.auto[key]=1;n++}
 put({...pl,ts:pl.ts||Date.now()});toast(n?`${n} repas prévu${n>1?'s':''}, touche une case pour changer`:todo.length?'Pas assez d\'aliments pour faire des menus':'Rien à remplir : tes repas sont déjà choisis',()=>put(old))}
$('mClear').onclick=()=>{const pl=planOf(mWeek);if(!Object.keys(pl.slots||{}).length)return;const old={...pl};put({...pl,slots:{},alt:{},auto:{},abs:{},inv:{},got:{}});toast('Semaine vidée',()=>put(old))};
$('mCopy').onclick=async()=>{const sh=shopList(mWeek),txt=`Courses (${$('mWk').textContent.toLowerCase()})\n`+RAYS.map(r=>{const it=sh.filter(x=>x.r===r);return it.length?`\n${r}\n`+it.map(x=>`- ${x.n} : ${qtyTxt(x.k,x.g,true)}`).join('\n'):''}).join('');
 try{await navigator.clipboard.writeText(txt);toast('Liste copiée, colle-la dans Notes ou un message')}catch(e){toast('Copie impossible sur cet appareil')}};
document.addEventListener('click',e=>{
 const gt=e.target.closest('[data-gt]');if(gt){const p=items[gt.dataset.gt];if(p)openG(p);return}
 const pe=e.target.closest('[data-pe]');if(pe){openP(pe.dataset.pe==='new-me'?null:items[pe.dataset.pe]);return}
 const sl=e.target.closest('[data-slot]');if(sl){openS(sl.dataset.slot);return}
 const sd=e.target.closest('[data-slotd]');if(sd){mWeek=monday(new Date());renderMeals();openS(sd.dataset.slotd);return}
 const ml=e.target.closest('[data-meal]');if(ml){const k=ml.dataset.mj||today(),cur=foodOf(k)?.m?.[ml.dataset.meal];putFood(k,{m:{[ml.dataset.meal]:cur===ml.dataset.mv?'':ml.dataset.mv}});if(ml.closest('#sdlg')&&sedit){const y=$('sdlg').scrollTop;openS(sedit,true);$('sdlg').scrollTop=y}return}
 const gp=e.target.closest('[data-goplan]');if(gp){if(tab!=='nutrition')showTab('nutrition');setNSeg('semaine');mWeek=monday(new Date());renderMeals();scrollTo(0,0);return}
 const g=e.target.closest('[data-got]');if(g){const pl=planOf(mWeek);put({...pl,got:{...(pl.got||{}),[g.dataset.got]:!pl.got?.[g.dataset.got]},ts:pl.ts||Date.now()});return}
 const re=e.target.closest('[data-re]');if(re){openR(items[re.dataset.re]);return}
 const ict=e.target.closest('[data-ict]');if(ict){icType=ict.dataset.ict;renderMeals();return}
 const icd=e.target.closest('[data-icdel]');if(icd){const c=icd.dataset.icdel,L=myIngs().filter(i=>i.cat===c),st={ingCats:items.settings?.ingCats||[],ingOff:ingOff()};
  for(const i of L)put({...i,cat:''});putSet({ingCats:st.ingCats.filter(x=>x!==c),ingOff:st.ingOff.filter(x=>x!==c)});
  toast('Étiquette supprimée',()=>{for(const i of L)if(items[i.id])put({...items[i.id],cat:c});putSet(st)});return}
 const io=e.target.closest('[data-icoff]');if(io){const c=io.dataset.icoff,off=ingOff();put({...(items.settings||{}),id:'settings',kind:'settings',goal,ingOff:off.includes(c)?off.filter(x=>x!==c):[...off,c]});return}
 const ie=e.target.closest('[data-ie]');if(ie){const i=items[ie.dataset.ie];if(i)openI(i);return}
 const ok=e.target.closest('[data-calok]');if(ok){const p=items[ok.dataset.calok];if(p)put({...p,cal:ymd(monday(new Date()))});return}
 const ap=e.target.closest('[data-calapp]');if(ap){const p=items[ap.dataset.calapp];if(p){const old={...p};put({...p,adj:+ap.dataset.adj,cal:ymd(monday(new Date()))});toast('Portions ajustées',()=>put(old))}return}
});


/* ---------- programmes ---------- */
/* Catalogue : js/programmes-data.js ; moteur (cycles, dosage, placement) : js/programmes.js.
   Le choix de l'utilisateur est un doc kind 'program' ; un seul en cours (sans `ended`). */
const PD=window.carnetProgData,PE=window.carnetProg,BL=window.carnetBilan,RC=window.carnetRecords,AL=window.carnetAliments,AS=window.carnetAssiette,CG=window.carnetCalendrier;
const programs=()=>Object.values(items).filter(x=>x.kind==='program');
const currentProgram=()=>programs().filter(p=>!p.ended).sort((a,b)=>(b.ts||0)-(a.ts||0))[0]||null;
const pgSport=id=>PD.SPORTS.find(s=>s.id===id)||(id==='perso'?{id:'perso',n:'Mon programme',club:null,ind:['poids'],postes:[{id:'perso',n:'Perso',sessions:[]}]}:undefined);
const pgPoste=(sp,id)=>sp?.postes.find(p=>p.id===id)||sp?.postes[0];
const DL=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'];
let wiz=null,pgWeek=null,pgRep=null,pgAddOpen=false,pgTag=null,pgSel=null,pgMenu=false,pgTtl='';const pgOpen=new Set();
document.addEventListener('toggle',e=>{const k=e.target?.dataset?.pgk;if(k){if(e.target.open)pgOpen.add(k);else pgOpen.delete(k)}},true);
function pgPhase(){if(!usePh())return null;const ev=focusEvent();const ph=ev?phase(ev):null;return ph==='aff'||ph==='jour'?'aff':ph==='recup'?'recup':null}
const TESTN={rm:'Test 1RM',lourd:'Test lourd',max:'Test répétitions'};
function fmtDose(e){const u=e.unit;if(e.test)return TESTN[e.test];
 if(u==='min')return `${e.s>1?e.s+' × ':''}${e.r} min`;if(u==='rounds')return `${e.r} rounds de 2 min`;if(u==='m')return `${e.r} m`;
 return `${e.s} × ${e.r}${u==='s'?' s':''}`}
function pgSessTpl(cur,s,date,status,week){
 const b={kind:'session',status,date,type:s.type,sub:'',dur:s.dur,int:'',form:'',rounds:'',roundMin:'',theme:'',ex:[],dist:'',time:'',note:''};
 if(s.club){b.note=s.n+'.';return b}
 const rd=s.ex.find(e=>e.unit==='rounds');
 if(s.type==='savate'&&rd){b.rounds=rd.r;b.roundMin=2;b.theme=s.ex.map(e=>e.exo.n).join(', ')}
 if(s.type==='course')b.sub=s.ex.some(e=>e.exo.role==='fractionne'||e.exo.role==='seuil')?'Fractionné':s.ex.some(e=>e.exo.role==='sortie-longue')?'Sortie longue':'Footing';
 if(s.type==='muscu')b.ex=s.ex.map(e=>({n:e.exo.n,s:String(e.s),r:e.unit==='reps'?String(e.r):`${e.r} ${e.unit}`,kg:''}));
 b.note=`${s.n} · semaine ${week} sur 4.`+(s.type!=='muscu'?' '+s.ex.map(e=>`${e.exo.n} : ${fmtDose(e)}`).join(' ; ')+'.':'');
 return b}
const pgKg=e=>e.test?0:hPose(e,e.kg||(e.unit==='reps'?num(lastEx()[e.exo.n.toLowerCase()]?.kg):0));
function exRows(s,edit){return `<ul class="pg-ex">${s.ex.map(e=>`<li><span>${esc(e.exo.n)}<small>${esc(e.exo.cons)}</small>${edit&&!/^(echauffement|retour-calme)/.test(e.exo.role)?`<button type="button" class="pg-rep" data-wz="rep" data-v="${esc(e.slotKey)}">Remplacer</button>`:''}</span><b>${esc(fmtDose(e))}${!edit&&pgKg(e)>0?' à '+esc(fmtKg(pgKg(e))):''}</b></li>`
  +(edit&&pgRep===e.slotKey?`<li class="pg-alt"><div class="chips">${(()=>{const al=PE.alternatives(e.exo.id,wiz.d.equip,PD,wiz.d.gear);return al.length?al.map(a=>`<button type="button" class="gchip" data-wz="swap" data-v="${esc(e.slotKey)}|${esc(a.id)}">${esc(a.n)}</button>`).join(''):'<span class="note">Pas d\'autre exercice équivalent avec ce matériel.</span>'})()}</div></li>`:'')).join('')}</ul>`}

/* parcours de choix */
function wzStart(from,step){const g1=gearNext(from)[0]||null;if(from)from=PE.at(from,from.start>today()?from.start:today());wiz={step:step||'sport',edit:(step==='prop'||step==='perso')&&from?from.id:null,d:{perWeek:4,weeks:8,clubDays:[],matchDay:null,swaps:{},removed:[],added:[],dur:{},level:'reg',...(from?JSON.parse(JSON.stringify(from)):{})}};
 if(!step){delete wiz.d.ended;if(from){wiz.d.clubDays=[...PE.clubDays({...from,periodes:(from.periodes||[]).filter(p=>p.type==='club'&&!p.to)},today())];wiz.d.perWeek=(from.periodes||[]).filter(p=>p.type==='rythme'&&!p.to&&p.from<=today()).pop()?.n||from.perWeek||4;
  wiz.cp=(from.periodes||[]).filter(p=>p.type==='coupure'&&(!p.to||p.to>=today())).map(p=>({from:p.from,rep:p.to?plus(p.to,1):''}));wiz.rp=(from.periodes||[]).filter(p=>p.type==='repos'&&p.to>=today())}wiz.g0=from?{equip:from.equip,gear:from.gear}:null;wiz.g1=g1;wiz.d.swaps={};wiz.d.removed=[];wiz.d.added=[];wiz.d.dur={}}
 pgRep=null;pgAddOpen=false;renderProg();scrollTo(0,0)}
const WZ=['sport','poste','equip','level','week','prop'];
// premier programme (wiz.auto) : quatre questions en tout, les jours de club seulement pour les sports qui en ont
const wzSkip=x=>x==='poste'?pgSport(wiz.d.sport).postes.length<2:x==='week'&&wiz.auto&&!pgSport(wiz.d.sport).club;
const wzNum=()=>!wiz.auto?'':wiz.step==='sport'?'Question 1 sur 4. ':`Question ${WZ.filter(x=>x!=='prop'&&!wzSkip(x)).indexOf(wiz.step)+1} sur 4. `;
function wzNext(){let i=WZ.indexOf(wiz.step)+1;while(wzSkip(WZ[i])){if(WZ[i]==='poste')wiz.d.poste=pgSport(wiz.d.sport).postes[0].id;i++}wiz.step=WZ[i];renderProg();scrollTo(0,0)}
function wzBack(){if(wiz.edit||wiz.step==='sport'){wiz=null;renderProg();return}if(wiz.step==='perso0'||wiz.step==='perso'){wiz.step=wiz.step==='perso'?'perso0':'sport';if(wiz.step==='sport'&&isNew()){showTab('semaine');return}renderProg();scrollTo(0,0);return}let i=WZ.indexOf(wiz.step)-1;while(wzSkip(WZ[i]))i--;wiz.step=WZ[i];if(wiz.step==='sport'&&isNew()){showTab('semaine');return}renderProg();scrollTo(0,0)}
// Un programme démarre le lundi : aujourd'hui si c'est lundi, sinon lundi prochain.
const pgStartDate=()=>{const d=new Date();return d.getDay()===1?today():ymd(addD(monday(d),7))};
// périodes du nouveau programme : coupures saisies dans l'assistant, et repos déjà notés
const wzPer=sp=>[...(sp?.club&&wiz.d.clubDays.length?(wiz.cp||[]).filter(c=>c.from).map((c,i)=>({id:'pe-'+i+'-'+uid(),type:'coupure',from:c.from,to:c.rep?plus(c.rep,-1):null})):[]),...(wiz.rp||[])];
async function wzLaunch(){
 const first=wiz.auto,home=()=>{if(first)showTab('semaine')};
 const d=wiz.d,cur=currentProgram(),t=today();
 if(d.sport==='perso'){const cs=pcClean(d.custom);if(!cs.length){toast('Ajoute au moins une séance avec un exercice');return}
  const pd={name:(d.name||'').trim()||'Mon programme',custom:cs,perWeek:d.perWeek||cs.length,weeks:d.weeks||null};
  if(wiz.edit){const base=items[wiz.edit];if(base)await put({...base,...pd});toast('Programme enregistré')}
  else{if(cur)await put({...cur,ended:t});await put({id:'pg-'+t+'-'+uid().slice(-4),kind:'program',sport:'perso',poste:'perso',equip:2,gears:gearNext(cur),periodes:wzPer(null),level:'reg',clubDays:[],matchDay:null,start:pgStartDate(),swaps:{},removed:[],added:[],dur:{},...pd,ts:Date.now()});
   toast(pgStartDate()===t?'Programme lancé, bonne séance !':'Programme prêt, il démarre lundi')}
  wiz=null;renderProg();scrollTo(0,0);home();return}
 if(wiz.edit){const base=items[wiz.edit];if(base){await put({...base,...(d.gi>=0?{gears:base.gears.map((g,i)=>i===d.gi?{...g,swaps:d.swaps}:g)}:{swaps:d.swaps}),removed:d.removed,added:d.added,dur:d.dur,weeks:d.weeks||null});toast('Programme ajusté')}wiz=null;renderProg();return}
 if(cur)await put({...cur,ended:t});
 const sp=pgSport(d.sport);
 await put({id:'pg-'+t+'-'+uid().slice(-4),kind:'program',sport:d.sport,poste:d.poste,equip:d.equip,gear:d.gear||null,gears:gearNext(cur),periodes:wzPer(sp),level:d.level,perWeek:d.perWeek,
  clubDays:sp.club?d.clubDays:[],matchDay:sp.match?d.matchDay??null:null,start:pgStartDate(),swaps:d.swaps,removed:d.removed,added:d.added,dur:d.dur,weeks:d.weeks||null,ts:Date.now()});
 wiz=null;renderProg();scrollTo(0,0);home();toast(pgStartDate()===t?'Programme lancé, bonne séance !':'Programme prêt, il démarre lundi')}
function wzAct(a,v){
 const d=wiz?.d;if(!d)return;
 if(a==='back')return wzBack();
 if(a==='cancel'){wiz=null;renderProg();return}
 const reset=()=>{d.swaps={};d.removed=[];d.added=[];d.dur={}};
 if(a==='sport'){if(d.sport!==v){d.poste=null;d.clubDays=[];d.matchDay=null;reset();
  // Athlète : six jours par semaine, sans date de fin ; les autres gardent les réglages habituels
  if(v==='athlete'){d.perWeek=6;d.weeks=null}else if(d.sport==='athlete'){d.perWeek=4;d.weeks=8}}d.sport=v;return wzNext()}
 if(a==='poste'){if(d.poste!==v)reset();d.poste=v;return wzNext()}
 if(a==='equip'){d.swaps={};if(v==='same'){d.equip=wiz.g0.equip;d.gear=wiz.g0.gear}else if(v==='next'){d.equip=wiz.g1.equip;d.gear=wiz.g1.gear}else{d.equip=+v;d.gear=null}return wzNext()}
 if(a==='level'){d.level=v;if(wiz.auto&&!wiz.pw&&d.sport!=='athlete')d.perWeek=v==='deb'?3:4;return wzNext()}
 if(a==='toweek'){wiz.step='week';renderProg();scrollTo(0,0);return}
 if(a==='pw'){d.perWeek=+v;wiz.pw=true;d.removed=[];d.added=[]}
 if(a==='weeks')d.weeks=+v||null;
 if(a==='club'){const n=+v,i=d.clubDays.indexOf(n);if(i>=0)d.clubDays.splice(i,1);else d.clubDays.push(n);d.clubDays.sort((x,y)=>x-y)}
 if(a==='match')d.matchDay=+v<0?null:+v;
 if(a==='cpadd')(wiz.cp??=[]).push({from:'',rep:''});
 if(a==='cprm')wiz.cp.splice(+v,1);
 if(a==='vue')wiz.vue=v;
 if(a==='next'){if(d.clubDays.length&&(wiz.cp||[]).some(c=>!c.from||c.rep&&c.rep<=c.from)){toast('Vérifie les dates de la coupure');return}wiz.vue=null;return wzNext()}
 if(a==='rep')pgRep=pgRep===v?null:v;
 if(a==='swap'){const[k,id]=v.split('|');d.swaps[k]=id;pgRep=null}
 if(a==='rm'){const i=d.added.lastIndexOf(v);if(i>=0)d.added.splice(i,1);else d.removed.push(v)}
 if(a==='addopen')pgAddOpen=!pgAddOpen;
 if(a==='add'){const i=d.removed.indexOf(v);if(i>=0)d.removed.splice(i,1);else d.added.push(v);pgAddOpen=false}
 if(a==='launch')return wzLaunch();
 // programme perso
 if(a==='perso0'){wiz.step='perso0';d.sport='perso';d.poste='perso';d.copyEq??=1;renderProg();scrollTo(0,0);return}
 if(a==='copyeq')d.copyEq=+v;
 if(a==='pzero'){d.custom=[pcNew(0)];d.name='';d.perWeek=3;wiz.step='perso';renderProg();scrollTo(0,0);return}
 if(a==='pcopy'){const[spi,poi]=v.split('|'),sp=pgSport(spi),po=pgPoste(sp,poi),ks=[...new Set(po.sessions)];
  const w=PE.buildWeek({sport:spi,poste:poi,equip:d.copyEq,level:d.level||'reg',perWeek:ks.length,start:today(),clubDays:[]},PD,today());
  const seen=new Set();d.custom=w.sessions.filter(x=>!x.club&&x.ex.length&&!seen.has(x.key)&&seen.add(x.key)).map((x,i)=>({k:'c'+i,n:x.n,type:x.type,ex:x.ex.map((e,j)=>({k:j,id:e.exo.id,s:e.s,r:e.r,rest:e.rest}))}));
  d.name=sp.n+(sp.postes.length>1?' · '+po.n:'')+' (perso)';d.perWeek=Math.min(6,d.custom.length);wiz.step='perso';renderProg();scrollTo(0,0);return}
 if(a==='paddS'){d.custom.push(pcNew(d.custom.length))}
 if(a==='prmS'){d.custom.splice(+v,1)}
 if(a==='prmE'){const[i,j]=v.split('|').map(Number);d.custom[i]?.ex.splice(j,1)}
 if(a==='pupE'){const[i,j]=v.split('|').map(Number),ex=d.custom[i]?.ex;if(ex&&j>0)[ex[j-1],ex[j]]=[ex[j],ex[j-1]]}
 renderProg()}
const pcNew=i=>({k:'s'+Date.now().toString(36)+i,n:'Séance '+(i+1),type:'muscu',ex:[]});
const pcClean=cs=>(cs||[]).map(c=>({...c,n:(c.n||'').trim()||'Séance',ex:(c.ex||[]).filter(e=>PD.EXOS.some(x=>x.id===e.id))})).filter(c=>c.ex.length);
const ROLE_N={'force-haut':'Pousser (pectoraux, épaules)',tirage:'Tirer (dos)','force-bas':'Jambes',ischios:'Ischios et fessiers',mollets:'Mollets',biceps:'Biceps',triceps:'Triceps',gainage:'Gainage et abdos',prevention:'Épaules et dos',trapezes:'Trapèzes',explo:'Explosivité','puissance-haut':'Puissance haut du corps',cardio:'Cardio',rounds:'Boxe',endurance:'Course',fractionne:'Course : fractionné','sortie-longue':'Course : sortie longue',seuil:'Course : seuil',souplesse:'Mobilité',mobilite:'Mobilité et étirements au temps'};
function pcExoSelect(i){const by={};for(const e of PD.EXOS)(by[e.role]??=[]).push(e);
 const roles=Object.keys(ROLE_N).filter(r=>by[r]).concat(Object.keys(by).filter(r=>!ROLE_N[r]));
 return `<select class="pc-add" data-pcadd="${i}" aria-label="Ajouter un exercice"><option value="">+ Ajouter un exercice</option>${roles.map(r=>`<optgroup label="${esc(ROLE_N[r]||'Autres')}">${by[r].map(e=>`<option value="${esc(e.id)}">${esc(e.n)}</option>`).join('')}</optgroup>`).join('')}</select>`}
const UNIT_N={reps:'reps',s:'s',min:'min',rounds:'rounds'};
function renderPerso(head){const d=wiz.d;
 return head(wiz.edit?'Modifier mon programme':'Créer mon programme','Mes séances','Choisis les exercices de chaque séance, avec séries et répétitions. Le repos entre les séries est réglé tout seul.')
  +`<div class="pcard"><label class="pc-l">Nom du programme<input data-pcn value="${esc(d.name||'')}" placeholder="Mon programme" maxlength="40"></label></div>`
  +(d.custom||[]).map((c,i)=>`<div class="pcard pg-blk pc-s" style="--c:${(T[c.type]||TYPES[0]).c}">
   <div class="pc-h"><input class="pc-n" data-pcs="${i}" value="${esc(c.n)}" aria-label="Nom de la séance" maxlength="40"><select data-pct="${i}" aria-label="Type de séance">${TYPES.filter(t=>['muscu','course','cardio','savate','mobilite'].includes(t.id)).map(t=>`<option value="${t.id}"${t.id===c.type?' selected':''}>${esc(t.n)}</option>`).join('')}</select></div>
   ${c.ex.length?`<ul class="pc-ex">${c.ex.map((e,j)=>{const x=PD.EXOS.find(y=>y.id===e.id);if(!x)return'';return `<li><span class="pc-en">${esc(x.n)}</span>
    <span class="pc-d"><input inputmode="numeric" data-pce="${i}|${j}|s" value="${esc(e.s)}" aria-label="Séries"><i>×</i><input inputmode="numeric" data-pce="${i}|${j}|r" value="${esc(e.r)}" aria-label="Répétitions"><small>${UNIT_N[x.unit]||''}</small></span>
    <span class="pc-b">${j?`<button type="button" data-wz="pupE" data-v="${i}|${j}" aria-label="Monter">↑</button>`:''}<button type="button" data-wz="prmE" data-v="${i}|${j}" aria-label="Retirer ${esc(x.n)}">×</button></span></li>`}).join('')}</ul>`:'<p class="note">Aucun exercice pour l\'instant.</p>'}
   ${pcExoSelect(i)}
   <div class="pg-acts"><button type="button" data-wz="prmS" data-v="${i}">Supprimer la séance</button></div></div>`).join('')
  +`<div class="pg-acts"><button type="button" data-wz="paddS">Ajouter une séance</button></div>`
  +`<div class="pcard"><h3 class="pg-q" style="margin-top:0">Séances par semaine</h3><div class="seg" role="group" aria-label="Séances par semaine">${[1,2,3,4,5,6].map(n=>`<button type="button" data-wz="pw" data-v="${n}" aria-pressed="${(d.perWeek||0)===n}">${n}</button>`).join('')}</div>
   <p class="note" style="margin:6px 0 0">Les séances s'enchaînent dans l'ordre, puis ça recommence.</p>
   <h3 class="pg-q">Durée du programme</h3><div class="seg" role="group" aria-label="Durée du programme">${[[4,'4 sem.'],[8,'8 sem.'],[12,'12 sem.'],[0,'Sans fin']].map(([v,l])=>`<button type="button" data-wz="weeks" data-v="${v}" aria-pressed="${(d.weeks||0)===v}">${l}</button>`).join('')}</div></div>`
  +`<div class="pg-acts"><button type="button" class="go" data-wz="launch">${wiz.edit?'Enregistrer':'Lancer ce programme'}</button></div>`}
document.addEventListener('input',e=>{if(!wiz||wiz.step!=='perso')return;const t=e.target,d=wiz.d;
 if(t.matches('[data-pcn]'))d.name=t.value;
 else if(t.matches('[data-pcs]'))d.custom[+t.dataset.pcs].n=t.value;
 else if(t.matches('[data-pce]')){const[i,j,f]=t.dataset.pce.split('|');const e2=d.custom[+i]?.ex[+j];if(e2)e2[f]=Math.max(1,parseInt(t.value)||0)||''}});
document.addEventListener('change',e=>{if(!wiz||wiz.step!=='perso')return;const t=e.target,d=wiz.d;
 if(t.matches('[data-pct]')){d.custom[+t.dataset.pct].type=t.value;renderProg()}
 else if(t.matches('[data-pcadd]')&&t.value){const x=PD.EXOS.find(y=>y.id===t.value),c=d.custom[+t.dataset.pcadd];
  if(x&&c){const r=x.unit==='s'?30:x.unit==='min'?20:x.unit==='rounds'?5:10;c.ex.push({k:Date.now().toString(36),id:x.id,s:x.unit==='min'||x.unit==='rounds'?1:3,r})}renderProg()}});
function wzTiles(list,a,sel){return `<div class="pg-tiles">${list.map(x=>`<button type="button" class="rpick" data-wz="${a}" data-v="${esc(x.id)}" aria-pressed="${sel===x.id}">${esc(x.n)}${x.d?`<small>${esc(x.d)}</small>`:''}</button>`).join('')}</div>`}
function renderWizard(){
 const d=wiz.d,sp=pgSport(d.sport),po=pgPoste(sp,d.poste);
 const head=(k,t,n)=>{pgTtl=k;$('pgHead').innerHTML=(wiz.step!=='sport'||currentProgram()?`<button type="button" class="mbk" data-wz="back">${wiz.edit||wiz.step==='sport'?'Annuler':'Retour'}</button>`:'')+`<p class="mur-h">${esc(t)}</p>${n?`<p class="mur-p">${esc(n)}</p>`:''}`;return''};
 let h='';
 if(wiz.step==='sport'){const ids=[...(PD.SHOWN||PD.SPORTS.map(x=>x.id))];if(d.sport&&d.sport!=='perso'&&!ids.includes(d.sport))ids.push(d.sport);
  h=head('Nouveau programme','Tu veux travailler quoi ?',wzNum()+'Tu pourras tout ajuster ensuite.')+wzTiles(ids.map(pgSport).filter(Boolean),'sport',d.sport)+`<div class="pg-tiles"><button type="button" class="rpick pc-new" data-wz="perso0">Créer mon programme<small>Tes séances, tes exercices.</small></button></div>`}
 else if(wiz.step==='perso0')h=head('Créer mon programme','Comment veux-tu commencer ?')+`<div class="pg-tiles"><button type="button" class="rpick" data-wz="pzero">Partir de zéro<small>Une séance vide, tu ajoutes tes exercices.</small></button></div><h2 class="nsec">Ou copier un programme proposé</h2><div class="pcard"><h3 class="pg-q" style="margin-top:0">Avec quel matériel ?</h3><div class="seg" role="group" aria-label="Matériel">${PD.EQUIP.map(q=>`<button type="button" data-wz="copyeq" data-v="${q.id}" aria-pressed="${d.copyEq===q.id}">${esc(q.n)}</button>`).join('')}</div></div><div class="pg-tiles">${(PD.SHOWN||[]).map(pgSport).filter(Boolean).flatMap(sp=>sp.postes.map(po=>`<button type="button" class="rpick" data-wz="pcopy" data-v="${esc(sp.id+'|'+po.id)}">${esc(sp.n)}${sp.postes.length>1?', '+esc(po.n.toLowerCase()):''}<small>Tu pourras tout modifier.</small></button>`)).join('')}</div>`
 else if(wiz.step==='perso')h=renderPerso(head)
 else if(wiz.step==='poste')h=head(sp.n,sp.id==='course'?'Quelle distance ?':sp.id==='muscu'?'Quel objectif ?':sp.id==='natation'?'Quelle spécialité ?':'Quel poste ?',wzNum())+wzTiles(sp.postes,'poste',d.poste);
 else if(wiz.step==='equip')h=head(sp.n,'Quel matériel as-tu ?',wzNum()+'Les exercices s\'adaptent : sans matériel, rien qui demande une salle.')+(wiz.g0?.gear?wzTiles([{id:'same',n:'Mon matériel actuel',d:gearTxt(wiz.g0)}],'equip',d.gear?'same':''):'')+(wiz.g1?wzTiles([{id:'next',n:`Mon matériel à partir du ${fmtDay(parse(wiz.g1.from)).replace(/\.$/,'')}`,d:gearTxt(wiz.g1)}],'equip',''):'')+wzTiles(PD.EQUIP,'equip',d.gear?null:d.equip);
 else if(wiz.step==='level')h=head(sp.n,'Quel est ton niveau ?',wzNum()+'Il règle le volume des séances.')+wzTiles(PD.LEVELS,'level',d.level);
 else if(wiz.step==='week'){
  h=head(sp.n,sp.club?'Tu vas quand au club ?':'Ta semaine',wiz.auto&&sp.club?wzNum():'')+`<div class="pcard"><h3 class="pg-q">Combien de séances par semaine${sp.club?', club compris'+(sp.match?' (hors match)':''):''} ?</h3>
   <div class="seg" role="group" aria-label="Séances par semaine">${[2,3,4,5,6].map(n=>`<button type="button" data-wz="pw" data-v="${n}" aria-pressed="${d.perWeek===n}">${n}</button>`).join('')}</div>
   ${sp.club?`<h3 class="pg-q">Tes jours d'entraînement au club</h3><div class="chips">${DL.map((l,i)=>`<button type="button" class="gchip" data-wz="club" data-cd="${i}" aria-pressed="${d.clubDays.includes(i)}">${l}</button>`).join('')}</div>
   <p class="note" style="margin:4px 0 0">La préparation physique se place les autres jours.${d.clubDays.length>=d.perWeek?' Tu as au moins autant de jours de club que de séances : il restera 1 séance de prépa.':''}</p>${d.clubDays.length?`<h3 class="pg-q">Une coupure du club est prévue ?</h3><p class="note" style="margin:0 0 8px">Vacances, été… Pendant ce temps, tu passes à une semaine sans club.</p>${(wiz.cp||[]).map((c,i)=>`<label class="gq-l">Début de la coupure<input type="date" data-wzc="${i}" data-k="from" value="${esc(c.from)}"></label><label class="gq-l">Jour de la reprise, si tu le connais<input type="date" data-wzc="${i}" data-k="rep" value="${esc(c.rep)}"></label><button type="button" class="mlk" data-wz="cprm" data-v="${i}">Retirer cette coupure</button>`).join('')}<div class="pg-acts"><button type="button" data-wz="cpadd">${wiz.cp?.length?'Ajouter une autre coupure':'Ajouter une coupure'}</button></div>`:''}`:''}
   ${sp.match?`<h3 class="pg-q">Ton jour de match</h3><div class="chips"><button type="button" class="gchip" data-wz="match" data-cd="-1" aria-pressed="${d.matchDay==null}">Pas de match fixe</button>${DL.map((l,i)=>`<button type="button" class="gchip" data-wz="match" data-cd="${i}" aria-pressed="${d.matchDay===i}">${l}</button>`).join('')}</div>
   <p class="note" style="margin:4px 0 0">Pas de préparation physique la veille du match, sauf si la semaine est trop pleine.</p>`:''}
   <div class="pg-acts"><button type="button" class="go" data-wz="next">Voir le programme</button></div></div>`;
 }else{
  const st=wiz.edit?d.start:pgStartDate(),ref=wiz.edit&&today()>st?today():st;
  // avec une coupure notée, on peut regarder les deux semaines : avec le club et sans
  const pe=wiz.edit?d.periodes||[]:wzPer(sp),cds=sp.club?PE.clubDays({...d,periodes:pe.filter(p=>p.type==='club')},ref):[],deux=cds.length&&pe.some(p=>p.type==='coupure');
  const vue=deux?wiz.vue||(PE.periode({periodes:pe},'coupure',ref)?'sans':'club'):'club';
  const w=PE.buildWeek({...d,periodes:null,annules:null,clubDays:vue==='sans'?[]:cds,start:st,phase:wiz.edit?pgPhase():null},PD,ref);
  const keys=[...new Set(po.sessions)];
  h=head(wiz.edit?'Ajuster le programme':'Programme proposé',wiz.auto?'Ton programme est prêt.':`${sp.n}${sp.postes.length>1?', '+po.n.toLowerCase():''}`,
   `${gearTxt(d)}, niveau ${PD.LEVELS.find(x=>x.id===d.level).n.toLowerCase()}, ${w.sessions.length} séance${w.sessions.length>1?'s':''} par semaine. ${sp.id==='athlete'?'Tu montes dès que tes séries passent, avec une semaine légère sur quatre.':'Trois semaines qui montent, une plus légère.'}`)
   +(wiz.auto?`<button type="button" class="mb1" data-wz="launch">Lancer ce programme</button><button type="button" class="mlk" data-wz="toweek">Changer le nombre de séances</button>`:'')
   +(deux?`<div class="seg" role="group" aria-label="Semaine affichée"><button type="button" data-wz="vue" data-v="club" aria-pressed="${vue==='club'}">Avec le club</button><button type="button" data-wz="vue" data-v="sans" aria-pressed="${vue==='sans'}">Pendant la coupure</button></div>`:'')
   +w.sessions.map(s=>s.club?`<div class="pcard pg-blk" style="--c:${T[s.type].c}"><div class="pg-row"><span class="dsq">${DN[s.day]}</span><span class="pg-n"><b>${esc(s.n)}</b><small>Tu le notes simplement après ${s.key==='match'?'le match':'l\'entraînement'}.</small></span></div></div>`
    :`<details class="pcard pg-blk" data-pgk="w${s.day}-${esc(s.key)}"${pgOpen.has(`w${s.day}-${s.key}`)?' open':''} style="--c:${T[s.type].c}"><summary><span class="dsq">${DN[s.day]}</span><span class="pg-n"><b>${esc(s.n)}</b><small>${s.dur} min</small></span></summary>${exRows(s,true)}
     <div class="pg-acts"><label class="pg-dur">Durée <select data-wzdur="${esc(s.key)}">${[20,25,30,35,40,45,50,60,75,90].concat(s.dur).filter((v,i,a)=>a.indexOf(v)===i).sort((a,b)=>a-b).map(v=>`<option value="${v}"${v===s.dur?' selected':''}>${v} min</option>`).join('')}</select></label>
     <button type="button" data-wz="rm" data-v="${esc(s.key)}">Retirer</button></div></details>`).join('')
   +`<div class="pg-acts"><button type="button" data-wz="addopen">Ajouter une séance</button></div>`
   +`<div class="pcard"><h3 class="pg-q" style="margin-top:0">Durée du programme</h3><div class="seg" role="group" aria-label="Durée du programme">${[[4,'4 sem.'],[8,'8 sem.'],[12,'12 sem.'],[0,'Sans fin']].map(([v,l])=>`<button type="button" data-wz="weeks" data-v="${v}" aria-pressed="${(d.weeks||0)===v}">${l}</button>`).join('')}</div><p class="note" style="margin:6px 0 0">${d.weeks?`Jusqu'au ${esc(fmtDay(addD(parse(wiz.edit?d.start:pgStartDate()),d.weeks*7-1)).replace(/\.$/,''))}. À la fin, tu pourras continuer ou changer de programme.`:'Il continue tant que tu ne le changes pas.'}</p></div>`
   +(pgAddOpen?`<div class="pcard"><div class="chips">${keys.map(k=>`<button type="button" class="gchip" data-wz="add" data-v="${esc(k)}">${esc(PD.SESSIONS[k].n)}</button>`).join('')}</div></div>`:'')
   +(wiz.auto?'':`<div class="pg-acts"><button type="button" class="go" data-wz="launch">${wiz.edit?'Enregistrer':'Lancer ce programme'}</button></div>`);
 }
 $('pgBody').innerHTML=h;
}
document.addEventListener('change',e=>{const c=e.target.closest('[data-wzc]');if(c&&wiz?.cp?.[+c.dataset.wzc])wiz.cp[+c.dataset.wzc][c.dataset.k]=c.value;const s=e.target.closest('[data-wzdur]');if(s&&wiz){wiz.d.dur[s.dataset.wzdur]=+s.value;renderProg()}});

/* Haltères réglables : réglage settings.halt = { n, barre, disques: [{ kg, n }] }. Les charges proposées à la maison
   sont toujours montables avec ces disques ; rien de saisi = pas de limite. hf = saisie en cours (textes). */
const halt=()=>items.settings?.halt||null;
const hList=(e,h=halt())=>e.exo.h&&!e.salle?RC.charges(h,e.exo.h):[];
const hPose=(e,kg,h)=>{const l=num(kg)>0?hList(e,h):[];return l.length?RC.pose(l,num(kg)).kg:kg};
const hForm=()=>{const h=halt();return h?{n:num(h.n)===1?1:2,barre:fmtNum2(h.barre),d:h.disques.map(x=>({kg:fmtNum2(x.kg),n:String(x.n)}))}:{n:2,barre:'',d:[{kg:'',n:''},{kg:'',n:''}]}};
const hRead=f=>num(f.barre)>0?{n:f.n,barre:num(f.barre),disques:f.d.map(x=>({kg:num(x.kg),n:Math.floor(num(x.n))})).filter(x=>x.kg>0&&x.n>0)}:null;
// ce qui manque dans la saisie, ou ''
const hBad=f=>f.d.some(x=>!(num(x.kg)>0)!==!(num(x.n)>0))?'Note le poids et le nombre de chaque disque':!(num(f.barre)>0)&&f.d.some(x=>num(x.kg)>0)?'Note le poids d\'une barre vide':'';
const hSet=(l,s='')=>{const k=l.map(c=>fmtNum2(c.kg));return k.length>7?`de ${k[0]} à ${k.at(-1)} kg${s}, ${k.length} charges possibles`:k.length>1?`${k.slice(0,-1).join(', ')} ou ${k.at(-1)} kg${s}`:`${k[0]} kg${s}`};
function hSay(f){const bad=hBad(f),h=hRead(f);if(bad)return bad+'.';if(!h)return'Laisse vide si tes haltères ne sont pas réglables : aucune limite de charge.';
 return (h.n===2?`Avec deux haltères : ${hSet(RC.charges(h,2),' chacun')}. `:'')+`Avec un seul : ${hSet(RC.charges(h,1))}.`}
const hTxt=()=>{const h=halt();if(!h)return'Poids de la barre et des disques';const m=k=>fmtNum2(RC.charges(h,k).at(-1).kg)+' kg';return num(h.n)===1?`Jusqu'à ${m(1)}`:`Jusqu'à 2 × ${m(2)}, ou 1 × ${m(1)}`};
// montage affiché sous la charge pendant la séance
function hMont(e,kg){const l=hList(e);if(!l.length||!(num(kg)>0))return'';const c=l.find(x=>Math.abs(x.kg-num(kg))<.001);
 if(!c)return`Pas possible avec tes disques. Essaie ${fmtNum2(RC.pose(l,num(kg)).kg)} kg.`;
 return (e.exo.h===2&&num(halt().n)!==1?'Sur chaque haltère : ':'')+(c.cote.length?`${c.cote.map(x=>fmtNum2(x)).join(' + ')} kg de chaque côté`:'barre vide')}
const hBlock=f=>`<div class="gq-h"><div class="seg" role="group" aria-label="Nombre d'haltères"><button type="button" data-gq="hn" data-v="2" aria-pressed="${f.n===2}">Deux haltères</button><button type="button" data-gq="hn" data-v="1" aria-pressed="${f.n===1}">Un seul</button></div>
  <label class="gq-l">Poids d'une barre vide (kg)<input inputmode="decimal" autocomplete="off" data-gqh1="barre" placeholder="2" value="${esc(f.barre)}"></label>
  <p class="gq-t">Tous tes disques</p>${f.d.map((x,i)=>`<div class="gq-d"><input inputmode="numeric" autocomplete="off" aria-label="Nombre de disques, ligne ${i+1}" data-gqd2="${i}" data-k="n" placeholder="4" value="${esc(x.n)}"><span>disques de</span><input inputmode="decimal" autocomplete="off" aria-label="Poids d'un disque en kg, ligne ${i+1}" data-gqd2="${i}" data-k="kg" placeholder="2" value="${esc(x.kg)}"><span>kg</span></div>`).join('')}
  <button type="button" class="mlk" data-gq="hadd">Ajouter un autre poids</button><p class="note" data-hsay aria-live="polite">${esc(hSay(f))}</p></div>`;
const hHas=cur=>[PE.at(cur,today()),...gearNext(cur)].some(g=>Array.isArray(g.gear)?g.gear.includes('halteres'):g.equip===1);
function haltOpen(){gq={only:'halt',step:2,from:today(),gear:['halteres'],rec:{},hf:hForm()};renderProg();scrollTo(0,0)}

/* « Ma situation change », « Mon matériel » : trois questions puis un aperçu ; le programme garde son départ, ses réglages et ses charges.
   gq = réponses en cours { step, from, to, gym, gear, rec } ; rien n'est enregistré avant la validation. */
let gq=null;
const gearNext=cur=>(cur?.gears||[]).filter(g=>g.from>today());
const gearTxt=g=>{if(Array.isArray(g.gear))return PD.GEAR.some(x=>g.gear.includes(x.id))?PD.GEAR.filter(x=>g.gear.includes(x.id)).map((x,i)=>i?x.n.toLowerCase():x.n).join(', '):'Sans matériel';
 return g.equip===2?'Salle complète':g.equip?PD.EQUIP.find(x=>x.id===g.equip).n:'Sans matériel'};
function gearOpen(cur){
 const c=PE.at(cur,today()),all=c.equip===1&&!c.gear;
 gq={step:1,from:today(),to:'',tmp:false,gym:c.equip===2&&!c.gear,gear:c.gear?[...c.gear]:all?['traction','halteres','elastiques','corde','sac']:[],rec:{},hf:hForm()};renderProg();scrollTo(0,0)}
// programme avec les réponses en cours
function gearNew(cur){
 const g=gq.gym?{equip:2,gear:null}:{equip:gq.gear.includes('barre')?2:gq.gear.length?1:0,gear:PD.GEAR.map(x=>x.id).filter(x=>gq.gear.includes(x))};
 return {...cur,gears:PE.changeGear(cur,PE.withCustom(cur,PD),{from:gq.from,to:gq.tmp?gq.to:'',...g})}}
function gearCmp(cur){
 const p=gearNew(cur),day=gq.from<cur.start?cur.start:gq.from,D=PE.withCustom(cur,PD),d=PE.gearDiff(PE.at(cur,gq.from),PE.at(p,gq.from),D,day);
 const news=new Set(d.list.flatMap(s=>s.ex.map(x=>x.b.exo.id))),load=recAsk(p,day,gq.from).filter(e=>!e.exo.load||news.has(e.exo.id));
 const pa=recPatch(cur,load),pr={};if(gq.step===4)for(const s of PE.buildWeek(PE.complet({...p,...pa},PD),PD,day,gq.from).sessions)for(const e of s.ex)pr[e.slotKey]=e.r;
 if(gq.step===4)for(const s of d.list)for(const x of s.ex){const id=x.b.exo.id;x.b={...x.b,kg:num(hPose(x.b,num(pa.kg[id]),gq.gym||!gq.gear.includes('halteres')?null:hRead(gq.hf))),r:pr[x.b.slotKey]||x.b.r}}
 return {p,d,load}}
function gearBack(){if(gq.step===1||gq.only)gq=null;else{gq.step--;if(gq.step===3&&!gearCmp(currentProgram()).load.length)gq.step--}renderProg();scrollTo(0,0)}
async function gearGo(){
 const cur=currentProgram();if(!cur)return;
 if(gq.step===2&&!gq.gym&&gq.gear.includes('halteres')){const bad=hBad(gq.hf);if(bad){toast(bad);return}
  if(gq.only){const h=hRead(gq.hf);gq=null;await putSet({halt:h});scrollTo(0,0);toast('Haltères enregistrés');return}}
 if(gq.step===1){if(!gq.from||gq.from<today()){toast('Choisis une date à partir d\'aujourd\'hui');return}
  if(gq.tmp&&!(gq.to>=gq.from)){toast('La date de fin doit être après le début');return}}
 if(gq.step===3){const l=gq.only?recList(cur):gearCmp(cur).load;if(recBad(l)){toast('Note une série de 10 répétitions au plus');return}
  if(gq.only){const pa=recPatch(cur,l),ms=recDocs(l);gq=null;pgMenu=false;for(const m of ms)await put(m);if(ms.length)await put({...items[cur.id],...pa});renderProg();scrollTo(0,0);toast(ms.length?'Records enregistrés':'Rien de nouveau à enregistrer');return}}
 if(gq.step<4){gq.step++;if(gq.step===3&&!gearCmp(cur).load.length)gq.step++;renderProg();scrollTo(0,0);return}
 const h=!gq.gym&&gq.gear.includes('halteres')?hRead(gq.hf):undefined;
 const {p,load}=gearCmp(cur),from=gq.from,pa=recPatch(cur,load),ms=recDocs(load);
 gq=null;pgMenu=false;if(h!==undefined&&JSON.stringify(h)!==JSON.stringify(halt()))await putSet({halt:h});for(const m of ms)await put(m);await put({...p,...pa});renderProg();scrollTo(0,0);toast(from===today()?'Programme adapté':`Programme adapté à partir du ${fmtDay(parse(from)).replace(/\.$/,'')}`)}
function renderGear(cur){
 const c=gq.only?{load:recList(cur),d:{list:[]}}:gearCmp(cur),st=gq.step,day=x=>esc(fmtDay(parse(x)).replace(/\.$/,''));
 const T4=c.d.list.length?'Voilà ce qui change.':'Tes exercices restent les mêmes.';
 const [t,n]=[['À partir de quand ?','Question 1 sur 3. Avant cette date, rien ne change.'],['Qu\'est-ce que tu auras ?','Question 2 sur 3. Coche tout ce que tu as. Rien de coché : au poids du corps.'],
  [gq.only?'Mes records.':'Quels sont tes records ?',(gq.only?'':'Question 3 sur 3. ')+`Ton maximum de répétitions${c.load.some(e=>e.exo.load)?', et ton 1RM (testé ou estimé) avec des poids':''}. Laisse vide si tu ne sais pas.`],
  [T4,`À partir du ${day(gq.from)}${gq.tmp?`, jusqu'au ${day(gq.to)}`:''}. Tes semaines, tes séances faites et tes réglages sont gardés.`]][st-1];
 const go=l=>`<button type="button" class="mb1" data-gq="go">${l}</button>`;
 if(gq.only==='halt'){$('pgHead').innerHTML=`<button type="button" class="mbk" data-pg="back">Annuler</button><p class="mur-h">Mes haltères.</p><p class="mur-p">Je ne te proposerai que des charges que tu peux monter.</p>`;$('pgBody').innerHTML=hBlock(gq.hf)+go('Enregistrer');return}
 $('pgHead').innerHTML=`<button type="button" class="mbk" data-pg="back">${st===1||gq.only?'Annuler':'Retour'}</button><p class="mur-h">${esc(t)}</p><p class="mur-p">${esc(n)}</p>`;
 $('pgBody').innerHTML=st===1?`<label class="gq-l">Date du changement<input type="date" data-gqd="from" min="${today()}" value="${esc(gq.from)}"></label>
   <div class="seg" role="group" aria-label="Durée"><button type="button" data-gq="tmp" data-v="" aria-pressed="${!gq.tmp}">Sans date de fin</button><button type="button" data-gq="tmp" data-v="1" aria-pressed="${gq.tmp}">Temporaire</button></div>
   ${gq.tmp?`<label class="gq-l">Dernier jour<input type="date" data-gqd="to" min="${esc(gq.from||today())}" value="${esc(gq.to)}"></label><p class="note">Ensuite, tu retrouves tes exercices d'avant.</p>`:''}${go('Continuer')}`
  :st===2?`<div class="gq-g"><button type="button" class="gchip" data-gq="gym" aria-pressed="${gq.gym}">Salle complète<small>Barres, machines, poulies.</small></button></div>
   ${gq.gym?'':`<h2 class="nsec">Ou à la maison</h2><div class="gq-g">${PD.GEAR.map(x=>`<button type="button" class="gchip" data-gq="gear" data-v="${x.id}" aria-pressed="${gq.gear.includes(x.id)}">${esc(x.n)}${x.d?`<small>${esc(x.d)}</small>`:''}</button>${x.id==='halteres'&&gq.gear.includes('halteres')?hBlock(gq.hf):''}`).join('')}</div>`}${go('Continuer')}`
  :st===3?`<p class="note">Pas de minimum : une seule traction, ça compte.${c.load.some(e=>e.exo.load)?' Avec des poids, note 100 kg × 1 ou 80 kg × 6 : je calcule le reste. Avec deux haltères, note le poids d\'un seul.':''}</p><ul class="pg-ex gq-k">${c.load.map(e=>{const id=esc(e.exo.id),v=recIn(e),f=(k,l)=>`<input inputmode="${k==='kg'?'decimal':'numeric'}" autocomplete="off" aria-label="${esc(e.exo.n)}, ${l}" data-gqr="${id}" data-k="${k}"${k==='reps'&&e.exo.load?' placeholder="1"':''} value="${esc(v[k]||'')}">`;
    return `<li><span>${esc(e.exo.n)}<small data-gqh="${id}">${esc(recHint(e))}</small></span><span class="gq-i">${e.exo.load?f('kg','charge en kg')+' kg ×':''}${f('reps','répétitions')}${e.exo.load?'':' rép.'}</span></li>`}).join('')}</ul>${go(gq.only?'Enregistrer':'Voir ce qui change')}`
  :`${c.d.list.length?c.d.list.map(s=>`<h2 class="nsec">${esc(s.n)}</h2><ul class="pg-ex">${s.ex.map(x=>`<li><span>${esc(x.b.exo.n)}${x.a?`<small>À la place de : ${esc(x.a.exo.n)}</small>`:''}</span><b>${esc(fmtDose(x.b))}${x.b.kg>0?' à '+esc(fmtKg(x.b.kg)):''}</b></li>`).join('')}</ul>`).join('')+(c.d.same?`<p class="note">Les autres exercices ne changent pas.</p>`:'')
    :`<p class="note">${cur.custom?'Ton programme perso reste faisable avec ce matériel. Pour utiliser de nouveaux exercices, passe par « Ajuster ce programme ».':'Ce matériel ne change pas les exercices de ce programme.'}</p>`}${go('Valider')}`;
}
$('pgBody').addEventListener('click',e=>{const b=e.target.closest('[data-gq]');if(!b||!gq)return;const a=b.dataset.gq,v=b.dataset.v;
 if(a==='go')return void gearGo();
 if(a==='tmp')gq.tmp=!!v;if(a==='gym')gq.gym=!gq.gym;
 if(a==='gear')gq.gear=gq.gear.includes(v)?gq.gear.filter(x=>x!==v):[...gq.gear,v];
 if(a==='hn')gq.hf.n=+v;if(a==='hadd')gq.hf.d.push({kg:'',n:''});
 renderProg()});
for(const ev of ['input','change'])$('pgBody').addEventListener(ev,e=>{if(!gq)return;const d=e.target.dataset;if(d.gqh1||d.gqd2){if(d.gqh1)gq.hf.barre=e.target.value;else gq.hf.d[+d.gqd2][d.k]=e.target.value;$('pgBody').querySelector('[data-hsay]').textContent=hSay(gq.hf);return}if(d.gqd)gq[d.gqd]=e.target.value;if(d.gqr){(gq.rec[d.gqr]??={})[d.k]=e.target.value;const c=currentProgram(),x=(gq.only?recList(c):gearCmp(c).load).find(y=>y.exo.id===d.gqr),h=$('pgBody').querySelector(`[data-gqh="${d.gqr}"]`);if(x&&h)h.textContent=recHint(x)}});

/* « Ma situation change » : matériel (ci-dessus), coupure du club, jours de club, nombre de séances, repos complet.
   sq = réponses en cours { step: list | coupure | club | rythme | repos | annule, vue: aperçu, from, to, … }.
   Enregistré dans program.periodes et program.annules, lus par PE.buildWeek ; départ, charges et records ne bougent pas. */
let sq=null;
const jour=x=>fmtDay(parse(x)).replace(/\.$/,''),jourLong=x=>parse(x).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}).replace(' 1 ',' 1er ');
const plus=(x,n)=>ymd(addD(parse(x),n)),liste=l=>l.length>1?l.slice(0,-1).join(', ')+' et '+l.at(-1):l[0]||'';
const joursTxt=l=>l.length?liste(l.map(i=>DL[i].toLowerCase())):'aucun jour de club';
const hasClub=cur=>!cur.custom&&!!pgSport(cur.sport)?.club;
const perNext=cur=>(cur?.periodes||[]).filter(p=>!p.to||p.to>=today()).sort((a,b)=>a.from.localeCompare(b.from));
function perTxt(p){
 const du=p.to===p.from?`Le ${jour(p.from)}`:p.to?`Du ${jour(p.from)} au ${jour(p.to)}`:`À partir du ${jour(p.from)}`;
 return p.type==='coupure'?['Coupure du club',p.to?`Du ${jour(p.from)}, reprise le ${jour(plus(p.to,1))}`:du+', reprise pas encore connue']
  :p.type==='repos'?['Repos complet',du]:p.type==='club'?[`Club : ${joursTxt(p.clubDays)}`,du]:[`${p.n} séances par semaine`,du]}
function sitOpen(step){if(tab!=='programme')showTab('programme');wiz=null;gq=null;if(!pgMenu){pgMenu=true;history.pushState({pg:1},'')}sq={step:'list',...(step||{})};renderProg();scrollTo(0,0)}
function sitStep(cur,step){const t=today(),o={step,from:t,to:''};
 if(step==='coupure')Object.assign(o,{rep:'',fin:true,repos:true});
 if(step==='club')o.days=[...PE.clubDays({...cur,periodes:(cur.periodes||[]).filter(p=>p.type==='club')},t)];
 if(step==='rythme')o.n=PE.periode(cur,'rythme',t)?.n||cur.perWeek||3;
 if(step==='repos')o.tmp=true;
 return o}
// longue coupure : une vraie semaine de repos, du lundi au dimanche, juste avant la reprise
function sitRepos(){if(sq.step!=='coupure'||!sq.fin||!sq.rep||!sq.from||(parse(sq.rep)-parse(sq.from))/864e5<28)return null;const m=ymd(addD(monday(parse(sq.rep)),-7));return{from:m,to:plus(m,6)}}
// périodes à enregistrer d'après les réponses, ou le message de ce qui manque
function sitRead(){
 const s=sq,id=()=>'pe-'+uid();
 if(!s.from)return'Choisis une date de début';
 if(s.step==='coupure'){if(s.fin&&!(s.rep>s.from))return'La reprise doit être après le début';if(s.fin&&s.rep<=today())return'La reprise doit être après aujourd\'hui';
  const r=s.repos&&sitRepos();return[{id:id(),type:'coupure',from:s.from,to:s.fin?plus(s.rep,-1):null},...(r?[{id:id(),type:'repos',...r}]:[])]}
 if(s.from<today())return'Choisis une date à partir d\'aujourd\'hui';
 if(s.tmp&&!(s.to>=s.from))return'La date de fin doit être après le début';
 const p={id:id(),type:s.step,from:s.from,to:s.tmp?s.to:null};
 return[s.step==='club'?{...p,clubDays:[...s.days].sort((a,b)=>a-b)}:s.step==='rythme'?{...p,n:s.n}:p]}
// semaines montrées avant de valider : la première semaine entière concernée, puis celle du retour
function sitWeeks(cur,l){
 const p=l[0],t0=cur.start>today()?cur.start:today(),a0=p.from>t0?p.from:t0,np={...cur,phase:null,periodes:[...(cur.periodes||[]),...l]};
 let a=a0;const m=ymd(monday(parse(a0))),nx=plus(m,7);if(a0!==m&&(!p.to||p.to>=plus(nx,6)))a=nx;
 const w=x=>({mon:ymd(monday(parse(x))),ss:PE.buildWeek(np,PD,x).sessions});
 return[w(a),...(p.to&&plus(p.to,1)>=t0?[w(plus(p.to,1))]:[])].filter((x,i,r)=>!i||x.mon!==r[0].mon)}
function sitBack(){if(sq.vue)sq.vue=false;else if(sq.step==='list'||sq.step==='annule'){if(sq.step==='annule')return history.state?.pg?history.back():(pgMenu=false,renderProg());sq=null}else sq={step:'list'};renderProg();scrollTo(0,0)}
async function sitGo(){
 const cur=currentProgram();if(!cur)return;const l=sitRead();if(typeof l==='string'){toast(l);return}
 if(!sq.vue){sq.vue=true;renderProg();scrollTo(0,0);return}
 const old=cur.periodes||[];sq={step:'list'};await put({...items[cur.id],periodes:[...old,...l]});renderProg();scrollTo(0,0);
 toast('Changement enregistré',()=>put({...items[cur.id],periodes:old}))}
async function sitRm(id){
 const cur=currentProgram(),old=cur?.periodes||[],p=old.find(x=>x.id===id);if(!p)return;
 // déjà commencé : on l'arrête hier pour garder l'historique, sinon on l'enlève
 await put({...items[cur.id],periodes:p.from<today()?old.map(x=>x===p?{...p,to:plus(today(),-1)}:x):old.filter(x=>x!==p)});
 toast(p.from<today()?'Changement arrêté':'Changement annulé',()=>put({...items[cur.id],periodes:old}))}
async function clubNon(date,choix){
 const cur=currentProgram();if(!cur)return;const old=cur.annules||{},n={...old};if(choix)n[date]=choix;else delete n[date];
 if(choix)history.state?.pg?history.back():(pgMenu=false,sq=null);
 await put({...items[cur.id],annules:n});toast(choix?'Club annulé':'Séance de club remise',()=>put({...items[cur.id],annules:old}))}
function renderSit(cur){
 const s=sq,D=(k,l,min,note)=>`<label class="gq-l">${l}<input type="date" data-sqd="${k}"${min?` min="${esc(min)}"`:''} value="${esc(s[k]||'')}"></label>${note?`<p class="note">${note}</p>`:''}`;
 const seg=(a,l,sel,lab)=>`<div class="seg" role="group" aria-label="${lab}">${l.map(([v,x])=>`<button type="button" data-sq="${a}" data-v="${v}" aria-pressed="${String(sel)===String(v)}">${x}</button>`).join('')}</div>`;
 const head=(t,n,b='Retour')=>{$('pgHead').innerHTML=`<button type="button" class="mbk" data-pg="back">${b}</button><p class="mur-h">${esc(t)}</p><p class="mur-p">${esc(n)}</p>`};
 const li=(k,b,x)=>`<button type="button" class="mli" data-sq="open" data-v="${k}"><span><b>${b}</b><small>${esc(x)}</small></span></button>`,cl=hasClub(cur),go=x=>`<button type="button" class="mb1" data-sq="go">${x}</button>`;
 let h='';
 if(s.step==='list'){
  head('Qu\'est-ce qui change ?','Ta semaine s\'adapte à la date choisie. Tes charges, tes records et tes semaines sont gardés.');
  const g=gearNext(cur),p=perNext(cur),t=today(),row=(b,x,btn)=>`<div class="sit"><span><b>${esc(b)}</b><small>${esc(x)}</small></span>${btn}</div>`;
  h=(g.length||p.length?`<h2 class="nsec">Déjà noté</h2>${p.map(x=>row(...perTxt(x),`<button type="button" class="mlk" data-sq="rm" data-v="${esc(x.id)}">${x.from<t?'Arrêter':'Annuler'}</button>`)).join('')}${g.length?row('Matériel',g.map(x=>`À partir du ${jour(x.from)} : ${gearTxt(x).replace(/^./,c=>c.toLowerCase())}`).join('. '),'<button type="button" class="mlk" data-pg="gearno">Annuler</button>'):''}<h2 class="nsec">Noter un changement</h2>`:'')
   +li('gear','Mon matériel',gearTxt(PE.at(cur,t)))
   +(cl?li('coupure','Coupure du club','Vacances, été, fin de saison')+li('club','Mes jours de club',joursTxt(PE.clubDays({...cur,periodes:(cur.periodes||[]).filter(x=>x.type==='club')},t)).replace(/^./,c=>c.toUpperCase())):'')
   +li('rythme','Mon nombre de séances',`${PE.periode(cur,'rythme',t)?.n||cur.perWeek||3} par semaine${cl?', club compris':''}`)
   +li('repos','Repos complet','Quelques jours ou une semaine sans rien de prévu');
 }else if(s.step==='annule'){
  head('Club annulé.',`${jourLong(s.date).replace(/^./,c=>c.toUpperCase())}. Rien ne sera compté comme manqué. Tu fais quoi à la place ?`,'Annuler');
  const lv=['deb','reg','conf'].indexOf(cur.level),mn=PD.SESSIONS['club-footing'].slots[0].r[lv<0?1:lv];
  const sh=pgSport(cur.sport)?.club?.type==='savate';
  h=`<div class="gq-g">${[['footing','Footing facile',`${mn} min, tu dois pouvoir parler.`],...(sh?[['shadow','Shadow et abdos','À la maison, sans matériel obligatoire.']]:[]),['repos','Repos','Le reste de ta semaine ne change pas.']].map(([v,b,x])=>`<button type="button" class="gchip" data-sq="non" data-v="${v}">${b}<small>${x}</small></button>`).join('')}</div>`;
 }else if(s.vue){
  const l=sitRead(),ws=sitWeeks(cur,l);
  head(l[0].type==='repos'?'Du repos, c\'est noté.':'Voilà ta semaine.',perTxt(l[0]).join('. ')+'. '+(l[1]?`Repos complet du ${jour(l[1].from)} au ${jour(l[1].to)}.`:'Rien d\'autre ne bouge.'));
  h=ws.map(w=>`<h2 class="nsec">Semaine du ${jour(w.mon)}</h2>${w.ss.length?`<ul class="pg-ex">${w.ss.map(x=>`<li><span>${DL[x.day]}<small>${esc(x.n)}</small></span><b>${x.dur} min</b></li>`).join('')}</ul>`:'<p class="note">Rien de prévu. Dors, marche, récupère.</p>'}`).join('')+go('Valider');
 }else if(s.step==='coupure'){
  head('Le club s\'arrête quand ?','Pendant la coupure, tu passes à la semaine sans club. À la reprise, tout revient tout seul.');
  const r=sitRepos();
  h=D('from','Début de la coupure')+seg('fin',[['1','Je connais la reprise'],['','Pas encore']],s.fin?'1':'','Date de reprise')+(s.fin?D('rep','Jour de la reprise',s.from?plus(s.from,1):''):'<p class="note">Tu reviendras noter la reprise ici, avec « Arrêter ».</p>')
   +(r?`<h2 class="nsec">Du repos avant la reprise ?</h2><p class="note">Du ${jour(r.from)} au ${jour(r.to)}, rien de prévu, pour revenir au club frais.</p>${seg('repos',[['1','Oui'],['','Non']],s.repos?'1':'','Semaine de repos')}`:'')+go('Voir ma semaine');
 }else{
  const T={club:['Tu vas quand au club ?','Tes autres séances se placent autour.'],rythme:['Combien de séances par semaine ?',(cl?'Club compris. ':'')+'S\'il y en a moins, les plus importantes restent.'],repos:['Du repos, quand ?','Aucune séance prévue ces jours-là, et rien de compté comme manqué.']}[s.step];
  head(...T);
  h=(s.step==='club'?`<div class="chips">${DL.map((l,i)=>`<button type="button" class="gchip" data-sq="day" data-v="${i}" aria-pressed="${s.days.includes(i)}">${l}</button>`).join('')}</div>`:s.step==='rythme'?seg('n',[2,3,4,5,6].map(n=>[n,n]),s.n,'Séances par semaine'):'')
   +D('from',s.step==='repos'?'Premier jour de repos':'À partir du',today(),s.step==='rythme'?'La semaine de cette date compte en entier.':'')
   +(s.step==='repos'?'':seg('tmp',[['','Sans date de fin'],['1','Temporaire']],s.tmp?'1':'','Durée'))+(s.tmp?D('to',s.step==='repos'?'Dernier jour de repos':'Dernier jour',s.from):'')+go('Voir ma semaine');
 }
 $('pgBody').innerHTML=h}
$('pgBody').addEventListener('click',e=>{const b=e.target.closest('[data-sq]');if(!b||!sq)return;const a=b.dataset.sq,v=b.dataset.v,cur=currentProgram();if(!cur)return;
 if(a==='go')return void sitGo();if(a==='rm')return void sitRm(v);if(a==='non')return void clubNon(sq.date,v);
 if(a==='open'){if(v==='gear')return gearOpen(cur);sq=sitStep(cur,v);renderProg();scrollTo(0,0);return}
 if(a==='day'){const n=+v;sq.days=sq.days.includes(n)?sq.days.filter(x=>x!==n):[...sq.days,n]}
 else if(a==='n')sq.n=+v;else sq[a]=!!v;
 renderProg()});
$('pgBody').addEventListener('change',e=>{const k=e.target.dataset.sqd;if(!k||!sq)return;sq[k]=e.target.value;if(sq.step==='coupure')renderProg()});
// ce que le mur ajoute quand une période est en cours
function sitSay(cur){const t=today(),r=PE.periode(cur,'repos',t),c=hasClub(cur)&&PE.periode(cur,'coupure',t);
 return r?`Repos complet jusqu'au ${jour(r.to)}.`:c?c.to?`Club en coupure, reprise ${jourLong(plus(c.to,1))}.`:'Club en coupure.':''}

/* Records : 1RM (testé ou estimé) et répétitions max. Un doc measure m 'rm' par saisie ou test ; les séances faites comptent aussi. */
const recHist=()=>RC.histoire(PD.EXOS,measures(),done(),today());
const recF=(u,v)=>u==='kg'?fmtKg(v):`${v} rép.`;
function recOpen(){if(tab!=='programme')showTab('programme');wiz=null;pgMenu=true;gq={only:true,step:3,from:today(),rec:{}};renderProg();scrollTo(0,0)}
// exercices dont on demande le record : pompes, tractions et dips (si le matériel le permet), puis ceux avec poids du programme
function recAsk(prog,ref,asOf){const c=PE.at(prog,asOf),ex=PE.buildWeek(PE.complet(prog,PD),PD,ref,asOf).sessions.flatMap(s=>s.ex),seen=new Set();
 const reps=PD.EXOS.filter(x=>RC.REPS.includes(x.id)&&PE.canDo(x,c.equip,c.gear)).sort((a,b)=>RC.REPS.indexOf(a.id)-RC.REPS.indexOf(b.id)).map(x=>ex.find(e=>e.exo.id===x.id)||{exo:x});
 return [...reps,...ex.filter(e=>e.exo.load&&!seen.has(e.exo.id)&&seen.add(e.exo.id))]}
const recList=cur=>recAsk(cur,cur.start>today()?cur.start:today(),today());
// valeurs affichées : ce que l'appli sait déjà, remplacé par ce que tu tapes
function recIn(e){const b=recHist()[e.exo.id]?.best;return{...(b?{kg:b.kg?String(b.kg).replace('.',','):'',reps:String(b.reps)}:{}),...(gq.rec[e.exo.id]||{})}}
// saisie en cours pour un exercice : { v, kg, reps } ; une charge sans répétitions = 1RM ; null si rien n'a été touché
function recVal(e){if(!gq.rec[e.exo.id])return null;const x=recIn(e),kg=num(x.kg),n=Math.round(num(x.reps));
 if(!e.exo.load)return n>0?{v:n,kg:0,reps:n}:null;
 return kg>0?{v:RC.rm(kg,n||1),kg,reps:n||1}:null}
// charge de travail : montable avec les haltères notés, ou en cours de saisie dans « Mon matériel »
const recCharge=(v,e)=>RC.charge(v,e.r,e.exo,hList(e,gq?.hf?hRead(gq.hf):halt()));
const recBad=l=>l.some(e=>{const x=recVal(e);return x&&!(x.v>0)});
// répétitions de base de la case, sans réglage ni variation de la semaine
const recBase=e=>e.base||e.r;
// réglage des répétitions d'après un maximum, sans dépasser le haut de la fourchette s'il y en a une
const recTune=(v,e)=>Math.min(RC.series(v)-recBase(e),e.haut?e.haut-recBase(e):Infinity);
function recHint(e){const x=recVal(e);
 if(!x){const b=recHist()[e.exo.id]?.best;return b?(e.exo.load&&b.reps>1?`Déjà noté. 1RM estimé : ${fmtKg(b.v)}`:'Déjà noté'):e.exo.load?'':'Maximum en une série'}
 if(!(x.v>0))return'10 répétitions au plus';
 return e.exo.load?`${x.reps>1?`1RM estimé : ${fmtKg(x.v)}. `:''}Séries de ${e.r} à ${fmtKg(recCharge(x.v,e))}`:`Séries d'environ ${RC.series(x.v)}`}
// charges et répétitions du programme d'après les records saisis
function recPatch(cur,l){const kg={...(cur.kg||{})},tune={...(cur.tune||{})};
 for(const e of l){const x=recVal(e);if(!x||!(x.v>0))continue;if(e.exo.load)kg[e.exo.id]=recCharge(x.v,e);else if(e.r)tune[e.exo.id]=recTune(x.v,e)}
 return{kg,tune}}
const recDoc=(exo,x,src)=>({id:'rm-'+uid(),kind:'measure',m:'rm',exo:exo.id,label:exo.n,date:today(),v:x.v,unit:exo.load?'kg':'reps',kg:x.kg,reps:x.reps,src,ts:Date.now()});
const recDocs=l=>l.map(e=>[e,recVal(e)]).filter(([,x])=>x?.v>0).map(([e,x])=>recDoc(e.exo,x,'saisi'));
// pose les tests de la semaine sur les séances, renvoie les noms des exercices à tester
function recMark(cur,w){const h=recHist(),t=RC.tests(w,cur.level||'reg',h,done(),today()),n=[];
 for(const s of w.sessions)for(const e of s.ex)if(t[e.slotKey]){e.test=t[e.slotKey];e.best=h[e.exo.id]?.best||null;n.push(e.exo.n.toLowerCase())}
 return n}

/* programme en cours */
function pgWeekState(cur){
 const t=today(),ref=cur.start>t?cur.start:t,ph=cur.start>t?null:pgPhase();
 const w=PE.buildWeek({...cur,phase:ph},PD,ref),mon=monday(parse(ref)),from=ymd(mon),to=ymd(addD(mon,6));
 w.mon=mon;w.pending=cur.start>t;
 const dn=done().filter(x=>x.prog===cur.id&&x.date>=from&&x.date<=to),used=new Set();
 const isClub=k=>k==='club'||k==='match';
 // une séance placée sur le calendrier garde le jour choisi par Nico, pas celui proposé
 const pc=sessions().filter(x=>x.status!=='done'&&x.prog===cur.id&&x.h!=null&&x.date>=from&&x.date<=to);
 for(const s of w.sessions){const i=pc.findIndex(x=>x.blk===s.key);if(i>=0){s.d0=s.day;s.day=CG.jour(pc[i].date);s.h=pc[i].h;pc.splice(i,1)}}
 w.sessions.sort((a,b)=>a.day-b.day||(a.h??1e4)-(b.h??1e4));
 for(const s of w.sessions){s.date=ymd(addD(mon,s.day));const m=dn.find(x=>!used.has(x.id)&&x.blk===s.key);if(m){used.add(m.id);s.doneId=m.id}}
 // séances faites qui ne correspondent plus (ex. passage en récup) : elles comptent quand même
 for(const s of w.sessions)if(!s.doneId&&!s.club){const m=dn.find(x=>!used.has(x.id)&&!isClub(x.blk));if(m){used.add(m.id);s.doneId=m.id}}
 w.tests=recMark(cur,w);
 return w}
// séance commencée maintenant : avec le matériel d'aujourd'hui, même si elle était prévue après un changement
function pgNow(cur,s){
 if(!cur.gears?.length||s.club)return s;
 const w=PE.buildWeek({...cur,phase:pgWeek.phase},PD,ymd(pgWeek.mon)<cur.start?cur.start:ymd(pgWeek.mon),today()),x=w.sessions.find(y=>y.key===s.key&&y.day===(s.d0??s.day));
 if(!x)return s;const y={...s,ex:x.ex,dur:x.dur};recMark(cur,{...pgWeek,sessions:[y]});return y}
function pgAct(a,pid,d){
 const cur=currentProgram();
 if(a==='back'&&gq)return gearBack();
 if(a==='back'&&sq)return sitBack();
 if(a==='sit')return cur&&sitOpen();
 if(a==='back')return history.state?.pg?history.back():(pgMenu=false,renderProg());
 if(a==='new'||a==='adjust')pgMenu=false;
 if(a==='rec')return cur&&recOpen();
 if(a==='halt')return cur&&haltOpen();
 if(a==='gearno'){if(cur)put({...cur,gears:(cur.gears||[]).filter(g=>g.from<=today())}).then(()=>toast('Changement annulé'));return}
 if(a==='new')return wzStart(cur);
 if(a==='adjust')return cur&&wzStart(cur,cur.custom?'perso':'prop');
 if(a==='more4'){if(cur)put({...cur,weeks:(cur.weeks||0)+4}).then(()=>toast('C\'est reparti pour 4 semaines'));return}
 if(a==='clubok')return void clubNon(d,null);
 if(!cur||!pgWeek)return;let s=pgWeek.sessions[+d];if(!s)return;if(a==='nonclub')return sitOpen({step:'annule',date:s.date});if(a==='go'||a==='do')s=pgNow(cur,s);
 if(a==='go'&&!s.club&&s.ex?.length)return gsStart(cur,s,pgWeek.week);
 if(a==='do'||a==='go'){if(s.doneId){const x=items[s.doneId];if(x)openForm(x,false);return}
  const from=ymd(pgWeek.mon),to=ymd(addD(pgWeek.mon,6));
  const pl=sessions().filter(x=>x.status!=='done'&&x.prog===cur.id&&x.blk===s.key&&x.date>=from&&x.date<=to).sort((a,b)=>Math.abs(parse(a.date)-parse(today()))-Math.abs(parse(b.date)-parse(today())))[0];
  if(pl){openForm({...pl,date:today()},true);return}
  openForm(pgSessTpl(cur,s,today(),'done',pgWeek.week),true);pgTag={prog:cur.id,blk:s.key};$('fTitle').textContent=s.n;return}
 if(a==='plan'){openForm(pgSessTpl(cur,s,s.date>today()?s.date:ymd(addD(new Date(),1)),'planned',pgWeek.week));pgTag={prog:cur.id,blk:s.key};$('fTitle').textContent='Prévoir : '+s.n;
  setTimeout(()=>{try{$('fDate').focus()}catch(e){}},50);return}
}
$('dlg').addEventListener('close',()=>{pgTag=null});
// part faite de chaque semaine du programme (0 à 1), pour les bâtons du mur
function pgRatios(cur,n,wkN){const c={};for(const x of done())if(x.prog===cur.id&&x.date>=cur.start){const i=Math.floor((parse(x.date)-parse(cur.start))/(7*864e5)+.01);c[i]=(c[i]||0)+1}
 // avec des changements notés, chaque semaine a son propre nombre de séances ; une semaine de repos est tenue
 const nb=i=>{if(!cur.periodes?.length&&!cur.annules)return n;const m=plus(cur.start,i*7);return PE.buildWeek({...cur,phase:null},PD,m).sessions.length};
 return Array.from({length:Math.max(0,wkN)},(_,i)=>{const k=nb(i);return k?Math.min(1,(c[i]||0)/k):1})}
function pgOpenMenu(){pgMenu=true;history.pushState({pg:1},'');renderProg();scrollTo(0,0)}
addEventListener('popstate',()=>{if(pgMenu){pgMenu=false;gq=null;sq=null;renderProg();scrollTo(0,0)}});
// la séance touchée se déplie, une seule à la fois
$('pgBody').addEventListener('click',e=>{const d=e.target.closest('summary')?.parentElement;if(d?.dataset.pgi!=null)pgSel=d.open?'':d.dataset.pgi});
const PHN={aff:'Affûtage : volume réduit avant ton échéance.',recup:'Récupération : mobilité seulement cette semaine.'};
function renderProg(){
 if(!PD||!PE)return;
 pgTtl='';drawProg();
 const cur=currentProgram();
 $('pgMod').hidden=tab!=='programme'||!!wiz||!cur||pgMenu;
 if(tab==='programme')$('hDate').textContent=pgTtl;
 renderToday();
}
// nombre de séances d'une semaine du programme, même terminé
const pgN=cur=>PE.buildWeek({...cur,phase:null},PD,cur.start).sessions.length;
const NB=['zéro','une','deux','trois','quatre','cinq','six','sept'];
// ce que le mur dit du programme : une phrase, puis un détail
function pgWeekSay(w,n,nDone,wkN,cur){
 const left=n-nDone,nb=k=>`${NB[k]||k} séance${k>1?'s':''}`,end=cur.weeks?`Fin du programme le ${fmtDay(addD(parse(cur.start),cur.weeks*7-1)).replace(/\.$/,'')}.`:'';
 if(w.pending)return [`Ça commence ${parse(cur.start).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})}.`,`${nb(n).replace(/^./,c=>c.toUpperCase())} la première semaine. Tu peux déjà les prévoir.`];
 const from=ymd(w.mon),to=ymd(addD(w.mon,6)),plus=done().filter(x=>x.date>=from&&x.date<=to).length-nDone;
 return [(cur.weeks&&wkN===cur.weeks?'Dernière semaine.':`Semaine ${wkN}.`)+(!n?' Tu récupères.':left<=0?' Tout est fait.':nDone?` Encore ${nb(left)}.`:` ${nb(n).replace(/^./,c=>c.toUpperCase())} t'attend${n>1?'ent':''}.`),
  [sitSay(cur),w.phase?PHN[w.phase]:'',w.tests?.length?`Semaine allégée, idéale pour tester tes records : ${w.tests.join(', ')}.`:'',plus>0?`Tu as aussi fait ${nb(plus)} hors programme cette semaine.`:'',end].filter(Boolean).join(' ')]}
function drawProg(){
 const cur=currentProgram();
 if(cur&&wiz?.auto)wiz=null;if(!cur||wiz)gq=null;if(!cur||wiz||!pgMenu)sq=null;
 $('pgTipsD').hidden=!(!wiz&&!gq&&!sq&&cur&&pgMenu);
 if(!cur&&!wiz)wiz={auto:true,step:'sport',edit:null,d:{perWeek:4,weeks:8,clubDays:[],matchDay:null,swaps:{},removed:[],added:[],dur:{},level:'reg'}};
 if(wiz){pgWeek=null;$('pgToday').innerHTML='';$('todayProg').innerHTML='';renderWizard();return}
 const sp=pgSport(cur.sport),po=pgPoste(sp,cur.poste),t=today();
 const nm=cur.custom?(cur.name||'Mon programme'):(sp?.n||'')+(sp&&sp.postes.length>1?', '+po.n.toLowerCase():'');
 pgTtl=pgMenu?'':nm;
 const menuH=`<button type="button" class="mbk" data-pg="back">Retour</button><p class="mur-h">Modifier mon programme</p>`,
  menuB=`<button type="button" class="mli" data-pg="sit"><span><b>Ma situation change</b><small>${esc((k=>k?`${k} changement${k>1?'s':''} déjà noté${k>1?'s':''}`:hasClub(cur)?'Matériel, club, nombre de séances, repos':'Matériel, nombre de séances, repos')(perNext(cur).length+(gearNext(cur).length?1:0)))}</small></span></button>${hHas(cur)?`<button type="button" class="mli" data-pg="halt"><span><b>Mes haltères</b><small>${esc(hTxt())}</small></span></button>`:''}<button type="button" class="mli" data-pg="rec"><span><b>Mes records</b><small>1RM et répétitions max</small></span></button><button type="button" class="mli" data-pg="adjust"><span><b>Ajuster ce programme</b><small>Séances, exercices, durée</small></span></button><button type="button" class="mli" data-pg="new"><span><b>Changer de programme</b><small>Choisir ou créer un autre programme</small></span></button>`;
 if(gq){pgTtl='';renderGear(cur);return}
 if(sq){pgTtl='';renderSit(cur);return}
 const wkN=Math.max(1,Math.floor((parse(t)-parse(cur.start))/(7*864e5)+.05)+1);
 if(cur.weeks&&!(cur.start>t)&&wkN>cur.weeks){pgWeek=null;$('pgToday').innerHTML='';$('todayProg').innerHTML='';
  $('pgHead').innerHTML=pgMenu?menuH:`${BL.semaines(pgRatios(cur,pgN(cur),cur.weeks),cur.weeks)}<p class="mur-h">Programme terminé. Tu enchaînes ?</p><p class="mur-p">${cur.weeks} semaines de ${esc(nm)}.</p>`;
  $('pgBody').innerHTML=pgMenu?menuB:`<button type="button" class="mb1" data-pg="more4">Continuer 4 semaines</button><button type="button" class="mb2 mb2w" data-pg="new">Choisir un autre programme</button>`;return}
 const w=pgWeek=pgWeekState(cur),nDone=w.sessions.filter(s=>s.doneId).length,n=w.sessions.length;
 // les jours sont indicatifs : la suggestion est la séance du jour, sinon la première pas encore faite
 const tdI=w.pending?-1:w.sessions.findIndex(s=>s.date===t&&!s.doneId),sugI=w.pending?-1:tdI>=0?tdI:w.sessions.findIndex(s=>!s.doneId&&!s.club);
 const lab=pgWeekSay(w,n,nDone,wkN,cur);
 $('pgHead').innerHTML=pgMenu?menuH:`${BL.semaines(w.pending?[]:pgRatios(cur,n,wkN),cur.weeks||0)}<p class="mur-h">${esc(lab[0])}</p><p class="mur-p">${esc(lab[1])}</p>`;
 const open=pgSel??(sugI>=0?w.sessions[sugI].key+sugI:'');
 $('pgBody').innerHTML=pgMenu?menuB:w.sessions.map((s,i)=>{const past=s.date<t,isT=s.date===t,k=s.key+i;
  const sub=s.doneId?`Faite${items[s.doneId]?.dur?', '+items[s.doneId].dur+' min':''}`:(w.pending?fmtDay(parse(s.date))+', ':isT?'Aujourd\'hui, ':past&&!s.club?'À rattraper, ':'')+s.dur+' min';
  const row=`<span class="dsq${s.doneId?' ok':isT?' td':''}">${DN[s.day]}</span><span class="pg-n"><b>${esc(s.n)}</b><small>${esc(sub.replace(/^./,c=>c.toUpperCase()))}</small></span>`;
  if(s.doneId)return `<button type="button" class="mli" data-pg="do" data-d="${i}">${row}</button>`;
  if(w.pending&&s.club)return `<div class="pg-row pg-blk">${row}</div>`;
  return `<details class="pg-blk" name="pgs" data-pgi="${esc(k)}"${open===k?' open':''}><summary>${row}</summary>${w.pending?`<button type="button" class="mb2 mb2w" data-pg="plan" data-d="${i}">Prévoir un jour</button>`:`<button type="button" class="mb1" data-pg="${s.club?'do':'go'}" data-d="${i}">${s.club?'C\'est fait':'Commencer'}</button>
   <div class="mh-l">${s.club?'':`<button type="button" class="mlk" data-pg="do" data-d="${i}">Je l'ai déjà faite</button>`}<button type="button" class="mlk" data-pg="plan" data-d="${i}">Prévoir un jour</button>${s.key==='club'?`<button type="button" class="mlk" data-pg="nonclub" data-d="${i}">Club annulé</button>`:s.annule?`<button type="button" class="mlk" data-pg="clubok" data-d="${s.date}">Le club a lieu</button>`:''}</div>`}${s.club?'':gearNext(cur).some(g=>g.from>t&&g.from<=s.date)?`<p class="note">Exercices adaptés au matériel que tu auras ce jour-là.</p>`:''}${s.club?'':exRows(s,false)}</details>`}).join('')
  +(pgMenu?'':w.annules.filter(x=>x.choix==='repos').map(x=>`<div class="sit"><span><b>Club annulé</b><small>${esc(jourLong(x.date).replace(/^./,c=>c.toUpperCase()))}, repos à la place</small></span><button type="button" class="mlk" data-pg="clubok" data-d="${x.date}">Le club a lieu</button></div>`).join('')+(n?'':'<p class="note">Rien de prévu cette semaine. Dors, marche, récupère.</p>'));
 let td=w.pending?-1:tdI>=0?tdI:w.sessions.findIndex(s=>!s.doneId&&!s.club&&s.date<=t);
 // programme qui commence lundi : on peut déjà faire une séance de la semaine 1 aujourd'hui
 if(w.pending&&!done().some(x=>x.date===t&&x.prog===cur.id)){const pt=sessions().find(x=>x.date===t&&x.status!=='done'&&!x.prog)?.type;
  td=w.sessions.findIndex(s=>!s.club&&s.ex?.length&&s.type===pt);if(td<0)td=w.sessions.findIndex(s=>!s.club&&s.ex?.length)}
 $('pgToday').innerHTML='';
 {const x=td>=0?w.sessions[td]:null;
 $('todayProg').innerHTML=x?heroHTML({t:x.n,pre:w.pending?'Semaine 1 de ton programme, qui commence lundi.':x.date===t?'':'À rattraper.',p:[(x.h!=null&&x.date===t?`À ${CG.hm(x.h)}, `:'')+x.dur+' min'],
  ex:x.club?[]:(x.ex||[]).map(e=>[e.exo.n,fmtDose(e),pgKg(e)]),
  btn:x.club?`data-pg="do" data-d="${td}"`:`data-pg="go" data-d="${td}"`,l:x.club?'C\'est fait':'Commencer',lk:x.key==='club'?`data-pg="nonclub" data-d="${td}"`:x.club?'':`data-pg="do" data-d="${td}"`,lt:x.key==='club'?'Club annulé':''}):''}
 $('pgTips').innerHTML=`<h4>Régularité</h4><p>Mieux vaut des séances un peu plus courtes que des séances sautées. Si tu rates un jour, fais la séance le lendemain.</p>
  <h4>Progression</h4><p>Avec des charges, les répétitions restent fixes : ajoute 2,5 kg dès que toutes les séries passent (la séance guidée te le propose). Au poids du corps et en course, répétitions et durées montent sur 3 semaines. La 4e semaine est plus légère pour récupérer, puis le cycle suivant repart un cran au-dessus.</p>
  <h4>Repos</h4><p>Respecte les repos indiqués : 2 à 3 min sur les gros mouvements lourds, c'est ce qui permet de soulever lourd à chaque série.</p>
  <h4>Échéance</h4><p>Ajoute ton combat ou ta course dans ton profil, « Mes échéances » : le programme passe tout seul en affûtage puis en récupération.</p>
  <h4>Sommeil et nutrition</h4><p>7 à 9 h de sommeil et assez de protéines (voir Nutrition), sinon tu récupères mal.</p>`;
}

/* ---------- séance guidée : un exercice à la fois, repos automatique ---------- */
let G=null,gI=null;
const gKind=e=>e.unit==='min'?'block':e.unit==='rounds'?'rounds':'count';
function gsFree(x){
 const ex=(x.ex||[]).filter(e=>e.n).map(e=>{const n=e.n.trim(),r=Math.max(1,parseInt(e.r)||10);
  return {exo:{id:'libre-'+n.toLowerCase(),n,cons:'',eq:num(e.kg)>0?1:0,unit:'reps'},s:Math.max(1,parseInt(e.s)||3),r,unit:'reps',rest:90,kg:num(e.kg)||0}});
 if(!ex.length)return false;
 gsStart(null,{key:'',n:(T[x.type]||TYPES[0]).n,type:x.type,dur:x.dur||45,ex},0,x);return true}
function gStep(e){
 if(e.test)return {e,k:'test',sets:1,target:e.test==='rm'?1:e.test==='lourd'?5:e.best?.v||e.r,work:0,rest:120,got:[],kg:''};
 const k=gKind(e);
 return {e,k,sets:k==='rounds'?e.r:e.s,target:e.r,work:k==='block'?e.r*60:k==='rounds'?120:0,rest:k==='rounds'?60:e.rest||60,got:[],kg:hPose(e,e.kg||num(lastEx()[e.exo.n.toLowerCase()]?.kg)||'')}}
function gsStart(cur,s,week,free){
 const steps=s.ex.map(gStep);
 G={cur,s,week,free,steps,i:0,ph:'ex',t0:Date.now(),end:0,paused:0,val:steps[0].target};
 try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}
 lock();clearInterval(gI);gI=setInterval(gTick,250);gRender();if(!$('gsdlg').open)$('gsdlg').showModal();
}
const gSt=()=>G.steps[G.i];
function gSecs(){return Math.max(0,Math.ceil(((G.paused?G.end-G.paused:G.end-Date.now()))/1000))}
function gTick(){if(!G)return;
 const el=$('gsdlg').querySelector('[data-el]');if(el)el.textContent=fmtT((Date.now()-G.t0)/1000);
 if(G.ph!=='rest'&&G.ph!=='work')return;
 const l=gSecs(),c=$('gsdlg').querySelector('[data-left]');if(c)c.textContent=fmtT(l);
 const ring=$('gsdlg').querySelector('[data-ring]');if(ring){const tot=G.dur||1;ring.style.strokeDashoffset=String(754*(1-Math.min(1,l/tot)))}
 if(!G.paused&&l<=3&&l>0&&G.lastB!==l){G.lastB=l;beep(660,.12)}
 if(!G.paused&&l<=0){if(G.ph==='rest'){beep(1046,.5);buzz(400);G.ph='ex';gRender()}else{beep(1046,.4,2);buzz([300,100,300]);if(gSt().k==='count')G.val=gSt().target;gDone()}}
}
function gTimer(ph,d){G.ph=ph;G.dur=d;G.end=Date.now()+d*1000;G.paused=0;G.lastB=null;gRender()}
// une série (ou un bloc) terminée : on note, puis repos, exercice suivant ou fin
function gDone(){const st=gSt();
 st.got.push(st.k==='count'?G.val:st.k==='block'?st.target:1);
 if(st.got.length<st.sets){G.val=st.target;gTimer('rest',st.rest);return}
 gNext();
}
function gNext(){G.i++;
 if(G.i>=G.steps.length){G.ph='end';gRender();return}
 G.val=gSt().target;
 const prev=G.steps[G.i-1];if(prev.got.length){gTimer('rest',Math.max(prev.rest,prev.e.exo.role==='souplesse'?15:60));return}
 G.ph='ex';gRender();
}
const gUnit=st=>st.e.unit==='s'?'secondes tenues':st.e.unit==='m'?'mètres':'répétitions faites';
function gRender(){if(!G)return;const st=gSt(),s=G.s,c=T[s.type]?.c||'#2f6bff';
 const bar=`<div class="gs-top"><button type="button" class="gs-x" data-gs="stop" aria-label="Terminer la séance">✕</button><b>${esc(s.n)}</b><span data-el>${fmtT((Date.now()-G.t0)/1000)}</span></div>
  <div class="gs-prog">${G.steps.map((x,i)=>`<i class="${i<G.i||(G.ph==='end')?'on':i===G.i?'cur':''}"></i>`).join('')}</div>`;
 let h='';
 if(G.ph==='end')h=gEnd();
 else if(G.ph==='rest'){const nx=st&&st.got.length<st.sets?st:G.steps[G.i];
  h=`<div class="gs-rest">${bar}<p class="gs-lab">Repos</p>${gRing()}<div class="gs-adj"><button type="button" data-gs="m15">−15 s</button><button type="button" data-gs="p15">+15 s</button></div>
   <div class="gs-foot"><div class="gs-nx"><small>Ensuite</small><b>${esc(nx.e.exo.n)} · ${nx.k==='test'?fmtDose(nx.e).toLowerCase().replace('rm','RM'):`${nx.k==='rounds'?'round':'série'} ${nx.got.length+1} sur ${nx.sets}`}${nx.k==='count'?' · '+esc(fmtDose({...nx.e,s:1}).replace(/^1 × /,''))+(nx.e.unit==='reps'?' reps':''):''}</b></div><button type="button" class="btn gs-w" data-gs="skiprest">Passer le repos</button></div></div>`}
 else if(G.ph==='work'){h=`<div class="gs-work" style="--c:${c}">${bar}<p class="gs-lab">${esc(st.e.exo.n)}${st.sets>1?` · ${st.k==='rounds'?'round':'série'} ${st.got.length+1} sur ${st.sets}`:''}</p>${gRing()}<div class="gs-adj"><button type="button" data-gs="pause">${G.paused?'Reprendre':'Pause'}</button></div>
   <div class="gs-foot"><button type="button" class="btn gs-w" data-gs="workdone">Terminé</button></div></div>`}
 else if(st.k==='test')h=gTest(st,bar,c);
 else{const k=st.got.length+1,cnt=st.k==='count',sec=st.e.unit==='s';
  h=`<div class="gs-ex">${bar}<div class="gs-card" style="--c:${c}"><small>Exercice ${G.i+1} sur ${G.steps.length}</small><h2>${esc(st.e.exo.n)}</h2><p>${esc(st.e.exo.cons||'')}</p>
   ${st.sets>1?`<div class="gs-sets">${Array.from({length:st.sets},(_,j)=>`<i class="${j<st.got.length?'ok':j===st.got.length?'cur':''}">${j<st.got.length?'✓':j+1}</i>`).join('')}</div>`:''}</div>
   ${cnt?`<p class="gs-obj">${st.sets>1?`Série ${k} sur ${st.sets} · `:''}objectif ${st.target}${sec?' s':''}</p>
    <div class="gs-step"><button type="button" data-gs="minus" aria-label="Un de moins">−</button><b data-val>${G.val}</b><button type="button" data-gs="plus" aria-label="Un de plus">+</button></div><p class="gs-unit">${gUnit(st)}</p>
    ${st.e.exo.eq>0&&st.e.unit==='reps'?`<label class="gs-kg">Charge (kg)<input type="number" inputmode="decimal" step="0.5" min="0" data-gskg value="${esc(st.kg)}" placeholder="facultatif"></label><p class="gs-unit" data-gsmont>${esc(hMont(st.e,st.kg))}</p>${st.e.exo.load&&!num(st.kg)?'<p class="gs-unit" data-gslight>Charge inconnue ? Commence léger : garde 2 ou 3 répétitions en réserve.</p>':''}`:''}`
   :`<p class="gs-obj">${st.k==='rounds'?`${st.sets} rounds de 2 min, 1 min de repos`:`${st.sets>1?st.sets+' × ':''}${st.target} min`}</p>`}
   <div class="gs-foot"><div class="gs-nxl"><span>${st.got.length+1<st.sets||cnt&&st.got.length+1<st.sets?`Ensuite : <b>repos ${fmtT(st.rest)}</b>`:G.i+1<G.steps.length?'Dernière série de cet exercice':'Dernière série !'}</span><button type="button" class="lk" data-gs="skipex">Passer l'exo</button></div>
   ${cnt?(sec?`<div class="gs-two"><button type="button" class="btn gs-sec" data-gs="chrono">Chrono ${st.target} s</button><button type="button" class="btn" data-gs="set">Série faite</button></div>`:`<button type="button" class="btn" data-gs="set">Série faite</button>`)
    :`<button type="button" class="btn" data-gs="startwork">${st.k==='rounds'?`Lancer le round ${st.got.length+1}`:'Lancer le chrono'}</button>`}</div></div>`}
 $('gsdlg').innerHTML=h;
}
// test de record : une seule vraie tentative notée, jamais obligatoire
function gTest(st,bar,c){const e=st.e,t=e.test,b=e.best,up=t!=='max'&&b?RC.montee(b.v,e.exo,hList(e)):[];
 const how={rm:'Monte par petits paliers avec 3 min de repos, et note la charge la plus lourde levée une fois, proprement.',lourd:'Choisis une charge que tu peux lever 3 à 5 fois, pas plus, et fais une seule série.',max:'Une seule série : le plus de répétitions propres possible.'}[t];
 return `<div class="gs-ex">${bar}<div class="gs-card" style="--c:${c}"><small>Exercice ${G.i+1} sur ${G.steps.length}</small><h2>${esc(e.exo.n)}</h2><p><b>${esc(fmtDose(e))}.</b> ${how} Arrête dès que le mouvement se dégrade.</p>
  ${t==='rm'?'<p>Seulement avec des supports réglés ou quelqu\'un à côté de toi.</p>':''}${up.length?`<p>Avant : ${up.map(x=>`${x.r} × ${esc(fmtKg(x.kg))}`).join(', ')}.</p>`:''}</div>
  <p class="gs-obj">${b?`Record à battre : ${esc(recF(e.exo.load?'kg':'reps',b.v))}${e.exo.load&&b.reps>1?' (estimé)':''}`:'Ton premier record'}</p>
  ${t==='rm'?'':`<div class="gs-step"><button type="button" data-gs="minus" aria-label="Un de moins">−</button><b data-val>${G.val}</b><button type="button" data-gs="plus" aria-label="Un de plus">+</button></div><p class="gs-unit">répétitions faites</p>`}
  ${t==='max'?'':`<label class="gs-kg">Charge levée (kg)<input type="number" inputmode="decimal" step="0.5" min="0" data-gskg value="${esc(st.kg)}"></label>`}
  <div class="gs-foot"><button type="button" class="btn" data-gs="tested">Noter mon résultat</button><button type="button" class="lk gs-q" data-gs="notest">Pas aujourd'hui, faire mes séries normales</button></div></div>`}
// records de la séance : [{ exo, x, best, test, up }]
function gRecs(){const h=recHist();
 return G.steps.filter(st=>st.got.length&&st.e.unit==='reps').map(st=>{const e=st.e.exo,x=RC.fait(e,num(st.kg),st.got),b=h[e.id]?.best||null;
  return x&&x.v>0?{exo:e,x,best:b,test:st.k==='test',up:!b||x.v>b.v}:null}).filter(y=>y&&(y.test||(y.up&&y.best)))}
function gRing(){const l=gSecs(),tot=G.dur||1;return `<div class="gs-ring"><svg viewBox="0 0 270 270" aria-hidden="true"><circle cx="135" cy="135" r="120" class="bg"/><circle cx="135" cy="135" r="120" class="fg" data-ring style="stroke-dasharray:754;stroke-dashoffset:${754*(1-Math.min(1,l/tot))}" transform="rotate(-90 135 135)"/></svg><b data-left aria-live="off">${fmtT(l)}</b></div>`}
function gAdj(){return G.steps.filter(st=>st.k==='count'&&st.got.length&&!st.e.stable&&st.e.exo.role!=='souplesse').map(st=>{let a=PE.adjust(st.target,st.got,st.e.unit);if(a.dir==='up'&&st.got.length<st.sets)a={dir:'same',delta:0};
 const kg=num(st.kg),l=hList(st.e);
 if(st.e.haut){const id=st.e.exo.id,t0=Number(G.cur?.tune?.[id])||0,x=PE.suite({...a,min:Math.min(...st.got),target:st.target,base:recBase(st.e),haut:st.e.haut,tune:t0,kg,charges:l,tech:st.e.tech,unit:st.e.unit,load:st.e.exo.load});
  return {st,a:{dir:a.dir,delta:x.tune-t0,kg:x.kg,tech:x.tech}}}
 // haltères réglables : la charge suivante existe-t-elle ? sinon, des répétitions en plus
 if(a.dir==='up'&&kg>0&&l.length){const t0=Number(G.cur?.tune?.[st.e.exo.id])||0,m=RC.monter(l,kg,t0);a={dir:'up',delta:m.tune-t0,kg:m.kg}}
 else if(a.dir==='up'&&kg>0)a={dir:'up',delta:0,kg:kg+2.5};return {st,a}})}
function gEnd(){const min=Math.max(1,Math.round((Date.now()-G.t0)/6e4));
 const cs=G.steps.filter(st=>st.k==='count');let ok=0,tot=0;for(const st of cs)for(const v of st.got){tot++;if(v>=st.target)ok++}
 const ad=gAdj(),u=st=>st.e.unit==='s'?' s':'';
 return `<div class="gs-end"><div class="gs-top"><span></span><b></b><span></span></div><div class="gs-hd"><div class="gs-emo" aria-hidden="true">💪</div><h2>${G.steps.every(st=>st.got.length>=st.sets)?'Séance terminée !':'Séance arrêtée'}</h2><p>${esc(G.s.n)}</p></div>
  <div class="gs-stats"><div><b>${min}</b><span>minutes</span></div><div><b>${tot?`${ok}/${tot}`:G.steps.filter(st=>st.got.length).length+'/'+G.steps.length}</b><span>${tot?'séries réussies':'exercices faits'}</span></div><div><b>${G.steps.reduce((a,st)=>a+st.got.length,0)}</b><span>séries au total</span></div></div>
  ${gRecs().map((y,i)=>{const u=y.exo.load?'kg':'reps',est=y.exo.load&&y.x.reps>1;return `${i?'':'<h3>Tes records</h3>'}<div class="gs-ad"><span><b>${esc(y.exo.n)}</b><small>${y.up?(y.best?`Nouveau record, contre ${esc(recF(u,y.best.v))}`:'Premier record'):`Ton record reste ${esc(recF(u,y.best.v))}`}${est?' (1RM estimé)':''}</small></span><em class="${y.up?'up':''}">${esc(recF(u,y.x.v))}</em></div>`}).join('')}${ad.length?`<h3>Pour la prochaine fois</h3>`+ad.map(({st,a})=>{const kg=num(st.kg);const t=a.tech>(st.e.tech||0)?(st.e.exo.load?`↑ ${a.tech>1?'pause en bas':'descente lente'}`:`↑ ${a.tech>1?'descente lente':'avec un sac à dos'}`):a.kg&&a.kg!==kg?`${a.kg>kg?'↑':'↓'} ${fmtNum(a.kg)} kg`:a.dir==='up'?`↑ ${st.sets} × ${st.target+a.delta}${u(st)}`:a.dir==='down'?`↓ ${st.sets} × ${st.target+a.delta}${u(st)}`:`= ${st.sets} × ${st.target}${u(st)}`;
   return `<div class="gs-ad"><span><b>${esc(st.e.exo.n)}</b><small>${st.got.join(', ')}${u(st)} sur ${st.target}${u(st)}${kg?` · ${fmtNum(kg)} kg`:''}</small></span><em class="${a.dir}">${t}</em></div>`}).join(''):''}
  <div class="gs-foot">${G.steps.some(st=>st.got.length)?`<button type="button" class="btn" data-gs="save">Enregistrer</button>`:''}<button type="button" class="lk gs-q" data-gs="quit">Fermer sans enregistrer</button></div></div>`}
async function gSave(){const {cur,s,week,free}=G,t=today();
 if(free){const b={...free,status:'done',date:t,dur:Math.max(1,Math.round((Date.now()-G.t0)/6e4)),
   ex:G.steps.filter(st=>st.got.length).map(st=>({n:st.e.exo.n,s:String(st.got.length),r:String(Math.min(...st.got)),kg:st.kg?String(st.kg):'',done:st.got.join(', ')})),
   note:[free.note,'Séance guidée.'].filter(Boolean).join(' ')};
  // la mobilité n'est pas une performance : exercices dans la note, pas dans le Suivi
  if(free.type==='mobilite'&&!free.ex?.length){b.note+=' '+b.ex.map(e=>e.n).join(', ')+'.';b.ex=[]}
  gClose();await put(b);toast('Séance enregistrée, bien joué');return}
 const b=pgSessTpl(cur,s,t,'done',week),from=ymd(pgWeek?.mon||monday(new Date())),to=ymd(addD(pgWeek?.mon||monday(new Date()),6));
 const pl=sessions().find(x=>x.status!=='done'&&x.prog===cur.id&&x.blk===s.key&&x.date>=from&&x.date<=to)||sessions().find(x=>x.status!=='done'&&!x.prog&&x.date===t&&x.type===s.type);
 b.id=pl?.id||uid();b.prog=cur.id;b.blk=s.key;b.ts=pl?.ts||Date.now();if(pl?.h!=null){b.h=pl.h;b.n=s.n}b.dur=Math.max(1,Math.round((Date.now()-G.t0)/6e4));
 if(s.type==='muscu')b.ex=G.steps.filter(st=>st.got.length).map(st=>({n:st.e.exo.n,s:String(st.got.length),...(st.k==='test'?{test:true}:{}),r:st.k!=='block'&&st.k!=='rounds'?(st.e.unit==='reps'?String(Math.min(...st.got)):`${Math.min(...st.got)} ${st.e.unit}`):`${st.target} ${st.e.unit}`,kg:st.kg?String(st.kg):'',done:st.got.join(', ')}));
 const lines=G.steps.filter(st=>st.got.length).map(st=>`${st.e.exo.n} : ${st.k==='test'?`${fmtDose(st.e).toLowerCase().replace('rm','RM')}, ${st.got[0]}${st.kg?' × '+fmtKg(num(st.kg)):' répétitions'}`:st.k==='count'?st.got.join(', ')+(st.e.unit==='s'?' s':''):st.k==='rounds'?st.got.length+' rounds':st.got.length+' × '+st.target+' min'}`);
 b.note=`${s.n} · semaine ${week} sur 4 · séance guidée. `+lines.join(' ; ')+'.';
 const tune={...(cur.tune||{})},kgs={...(cur.kg||{})},tech={...(cur.tech||{})};
 for(const {st,a} of gAdj()){const id=st.e.exo.id,kg=num(st.kg);
  if(kg>0)kgs[id]=a.kg||kg;if(a.tech!=null)tech[id]=a.tech;if(a.delta)tune[id]=(Number(tune[id])||0)+a.delta}
 // test : le record est gardé, et il ne fait que monter les charges ou répétitions des prochaines séances
 const ms=[];for(const y of gRecs())if(y.test){const e=G.steps.find(st=>st.e.exo.id===y.exo.id).e,id=y.exo.id;ms.push(recDoc(y.exo,y.x,'test'));
  if(y.exo.load)kgs[id]=Math.max(num(kgs[id])||num(lastEx()[y.exo.n.toLowerCase()]?.kg),RC.charge(y.x.v,e.r,y.exo,hList(e)));else tune[id]=Math.max(Number(tune[id])||0,recTune(y.x.v,e))}
 gClose();await put(b);for(const m of ms)await put(m);await put({...items[cur.id]||cur,tune,kg:kgs,...(Object.keys(tech).length?{tech}:{})});toast('Séance enregistrée, bien joué');
}
function gClose(){clearInterval(gI);gI=null;G=null;try{wl?.release()}catch(e){}wl=null;if($('gsdlg').open)$('gsdlg').close()}
$('gsdlg').addEventListener('click',e=>{const b=e.target.closest('[data-gs]');if(!b||!G)return;const a=b.dataset.gs,st=gSt();
 if(a==='plus'||a==='minus'){const step=st.e.unit==='s'?5:1;G.val=Math.min(st.e.test==='lourd'?RC.MAXR:Infinity,Math.max(0,G.val+(a==='plus'?step:-step)));$('gsdlg').querySelector('[data-val]').textContent=G.val;return}
 if(a==='set'){gDone();return}
 if(a==='tested'){if(st.e.test!=='max'&&!(num(st.kg)>0)){$('gsdlg').querySelector('[data-gskg]').focus();$('gsdlg').querySelector('.gs-obj').textContent='Note d\'abord la charge levée';return}
  if(st.e.test==='rm')G.val=1;if(!(G.val>0))return;st.got.push(G.val);gNext();return}
 if(a==='notest'){G.steps[G.i]=gStep({...st.e,test:null});G.val=gSt().target;gRender();return}
 if(a==='chrono'){gTimer('work',st.target);return}
 if(a==='startwork'){gTimer('work',st.work);return}
 if(a==='workdone'){if(st.k==='count')G.val=st.e.unit==='s'?Math.max(0,st.target-gSecs()):G.val;gDone();return}
 if(a==='pause'){if(G.paused){G.end+=Date.now()-G.paused;G.paused=0}else G.paused=Date.now();gRender();return}
 if(a==='m15'){G.end-=15e3;gTick();return}
 if(a==='p15'){G.end+=15e3;G.dur+=15;gTick();return}
 if(a==='skiprest'){G.ph='ex';gRender();return}
 if(a==='skipex'){gNext();if(G&&G.ph==='rest'&&!G.steps[G.i-1].got.length){G.ph='ex';gRender()}return}
 if(a==='stop'){G.ph='end';gRender();return}
 if(a==='save'){gSave();return}
 if(a==='quit'){gClose();return}
});
$('gsdlg').addEventListener('input',e=>{if(e.target.matches('[data-gskg]')&&G){gSt().kg=e.target.value;const l=$('gsdlg').querySelector('[data-gslight]');if(l)l.hidden=num(e.target.value)>0;const m=$('gsdlg').querySelector('[data-gsmont]');if(m)m.textContent=hMont(gSt().e,e.target.value)}});
$('gsdlg').addEventListener('cancel',e=>{e.preventDefault();if(G&&G.ph!=='end'){G.ph='end';gRender()}});
document.addEventListener('visibilitychange',()=>{if(G&&document.visibilityState==='visible')lock()});
/* ---------- calendrier ---------- */
// Les séances du programme se posent toutes seules (cgAuto) ; le reste attend dans la barre, on le glisse sur un jour.
// Une séance placée = séance prévue avec une heure `h` ; club, repas, repos et le reste = kind 'cal'. Calculs : js/calendrier.js.
let cgV='s',cgD=today(),cgF=null,cgDr=null,cgLast=0,cgLate=false,cgTr=[],cgPos='';
const cgBig=matchMedia('(min-width:900px)'),cgCalm=matchMedia('(prefers-reduced-motion:reduce)');
const CGT={club:'Entraînement club',repas:'Repas',repos:'Repos',autre:'Autre'},CGS=['muscu','course','savate','sparring','cardio','mobilite'];
const CGI={club:TI.savate,repas:'<path d="M7 3v18M4.5 3v5a2.5 2.5 0 0 0 5 0V3M17.5 21V3c-2.3 1-3.8 3.8-3.8 7.5V14h3.8"/>',repos:'<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',autre:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4.5l3 2"/>'};
const cgIc=t=>`<svg class="cg-i" viewBox="0 0 24 24" aria-hidden="true">${CGI[t]||TI[t]||''}</svg>`;
const cgName=t=>CGT[t]||(T[t]?T[t].n:'Séance'),cgSport=t=>t==='club'||!CGT[t];
const cgProgOf=()=>items[currentProgram()?.id];
// jour de club du programme : retirer le club ce jour-là vaut « Club annulé » dans Programme
const cgClubProg=d=>{const cur=currentProgram();return !!cur&&d>=cur.start&&hasClub(cur)&&PE.clubDays(cur,d).includes(CG.jour(d))};
function cgDay(d){
 const o=[],an=cgProgOf()?.annules||{};
 for(const s of sessions())if(s.h!=null&&!s.cal&&s.date===d)o.push({id:s.id,it:s,t:s.type,n:s.n||cgName(s.type),h:s.h,dur:num(s.dur)||60,ok:s.status==='done'?s:null});
 for(const e of Object.values(items)){if(e.kind!=='cal'||!CG.lieu(e,d))continue;
  if(e.t==='club'&&e.days&&an[d]&&cgClubProg(d))continue;
  const ok=cgSport(e.t)?done().find(s=>s.date===d&&(s.cal===e.id||e.t==='club'&&s.blk==='club'&&!s.cal))||null:e.t==='repas'&&foodOf(d)?.m?.[e.slot]==='ok';
  o.push({id:e.id,it:e,cal:true,t:e.t,n:e.n||cgName(e.t),sub:e.t==='repas'?mealsFor(d,true).find(m=>m.k===e.slot)?.r?.name||'':'',h:e.h,dur:e.dur||0,ok})}
 // séances du programme faites sans passer par le calendrier
 for(const s of done())if(s.date===d&&s.prog&&s.h==null&&!s.cal&&!(s.blk==='club'&&o.some(b=>b.t==='club'))){const dur=num(s.dur)||60;o.push({id:s.id,it:s,t:s.blk==='club'?'club':s.type,n:s.n||(s.blk==='club'?CGT.club:(s.note||'').split(' · semaine ')[1]?s.note.split(' · semaine ')[0]:cgName(s.type)),h:cgHeure(s.blk,dur,o,d),dur,ok:s})}
 for(const x of cgAuto(CG.lundi(d)).auto)if(x.d===d){const cl=x.t==='club',h=cgHeure(cl?'club':x.s.key,x.dur,o,d);
  o.push({id:'auto-'+x.k,auto:x,cal:cl,t:x.t,n:x.n,h,dur:x.dur,ok:null,it:{date:d,h,dur:x.dur,type:x.t,prog:x.cur.id,blk:x.s.key,status:'planned'}})}
 return o.sort((a,b)=>(a.h??-1)-(b.h??-1));
}
// séances du programme pour une semaine : posées toutes seules le jour prévu (choix de Nico, 27/12), sans rien enregistrer
// tant qu'on n'y touche pas ; celles qu'on a retirées (`program.hors`) attendent dans la barre
let cgCache=new Map();
function cgAuto(mon){
 if(cgCache.has(mon))return cgCache.get(mon);
 const cur=currentProgram(),fin=CG.plus(mon,6),t=today(),r={auto:[],hors:[],pris:new Set()};cgCache.set(mon,r);
 if(!cur||fin<t||fin<cur.start)return r;
 const wk=Math.floor(CG.ecart(CG.lundi(cur.start),mon)/7)+1;if(cur.weeks&&wk>cur.weeks)return r;
 const pl=sessions().filter(s=>s.status!=='done'&&s.date>=mon&&s.date<=fin&&s.prog===cur.id),pw=pgWeek&&ymd(pgWeek.mon)===mon,w=pw?pgWeek:PE.buildWeek({...cur,phase:null},PD,mon<cur.start?cur.start:mon);
 const faits=pw?[]:done().filter(s=>s.prog===cur.id&&s.date>=mon&&s.date<=fin).map(s=>s.blk),clubs=Object.values(items).filter(e=>e.kind==='cal'&&e.t==='club');
 for(const s of CG.aPlacer(w.sessions.filter(s=>!s.doneId),[...faits,...pl.filter(x=>x.h!=null).map(x=>x.blk)])){
  let d=CG.plus(mon,s.day);
  if(s.club){// réglé à la main (série, ou ce jour déplacé) : c'est ce réglage qui compte
   if(!clubs.some(e=>e.days?e.date<=d:e.pc===d||e.date===d))r.auto.push({d,k:'club'+d,t:'club',n:s.n,dur:s.dur,s,cur});continue}
  const old=pl.find(x=>x.blk===s.key&&x.h==null&&!r.pris.has(x.id));if(old){r.pris.add(old.id);d=old.date}
  const x={d,k:'p'+s.key+r.auto.length+'_'+r.hors.length,g:'s',t:s.type,n:s.n,dur:s.dur,s,cur,week:w.week,old};
  (cgProgOf()?.hors?.[mon+':'+s.key]?r.hors:r.auto).push(x)}
 return r}
// heure proposée : celle de la dernière fois pour cette séance, sinon un moment libre
const cgHeure=(blk,dur,pris,d)=>blk==='club'?Object.values(items).filter(e=>e.kind==='cal'&&e.t==='club'&&e.days&&e.h!=null).sort((a,b)=>(b.ts||0)-(a.ts||0))[0]?.h??1140
 :sessions().filter(s=>s.blk===blk&&s.h!=null&&s.date<d).sort((a,b)=>b.date.localeCompare(a.date))[0]?.h??CG.libre(pris,dur);
// ce qui attend dans la barre pour la semaine affichée
function cgTray(){
 const cur=currentProgram(),mon=CG.lundi(cgD),fin=CG.plus(mon,6),{hors,pris}=cgAuto(mon),o=[...hors],pl=sessions().filter(s=>s.status!=='done'&&s.date>=mon&&s.date<=fin);
 for(const x of pl)if(x.h==null&&!pris.has(x.id)&&!(cur&&x.prog===cur.id&&x.blk==='club'))o.push({k:'s'+x.id,g:'s',t:x.type,n:x.n||cgName(x.type),dur:num(x.dur)||60,old:x});
 o.push({k:'club',g:'x',t:'club',n:CGT.club,dur:90});
 for(const [slot,dur] of [['pdj',30],['midi',45],['soir',45]])o.push({k:slot,g:'x',t:'repas',slot,n:SLOTS.find(s=>s.k===slot).n,dur});
 o.push({k:'repos',g:'x',t:'repos',n:'Repos',dur:0});return o}
// enregistre plusieurs documents d'un coup (null = supprimé), avec « Annuler »
async function cgDo(ops,msg){
 const old={};for(const [id,v] of Object.entries(ops)){old[id]=items[id]??null;if(v)items[id]=JSON.parse(JSON.stringify(v));else delete items[id]}
 render();if(msg)toast(msg,()=>cgDo(old));
 if(mode==='db'){try{await Promise.all(Object.keys(ops).map(id=>items[id]?db.doc(col+'/'+id).set(items[id]):db.doc(col+'/'+id).delete()))}catch(e){toastErr()}}else lsSave();
}
const cgWhen=(d,h)=>`${parse(d).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric'})}${h==null?'':' à '+CG.hm(h)}`;
const cgBlank=(t,d,dur)=>({kind:'session',status:'planned',date:d,type:t,sub:t==='course'?'Footing':'',dur,int:'',form:'',rounds:'',roundMin:'',theme:'',ex:[],dist:'',time:'',note:''});
// pose un élément de la barre ; le club ouvre sa fiche, car il se règle sur une durée
function cgPlace(x,d,h,dur){
 h=x.t==='repos'?null:h??(x.t==='repas'?{pdj:480,midi:750,soir:1200}[x.slot]:CG.libre(cgDay(d),x.dur));dur??=x.dur;
 if(x.t==='club')return cgOpen({x,date:d,h,rep:true});
 const id=x.old?.id||uid(),ts=x.old?.ts||Date.now();
 const doc=x.s?{...pgSessTpl(x.cur,x.s,d,'planned',x.week),id,ts,prog:x.cur.id,blk:x.s.key,n:x.n,dur,h}:x.old?{...x.old,date:d,h,dur}:{id,ts,kind:'cal',t:x.t,n:x.n,date:d,h,dur,...(x.slot?{slot:x.slot}:{})};
 cgDo({[id]:doc},`${x.n}, ${cgWhen(d,h)}`);return id}
function cgMove(b,d0,d,h,dur){
 if(d===d0&&h===b.it.h&&(dur==null||dur===b.dur))return;
 if(b.auto&&!b.cal)return cgPlace(b.auto,d,h,dur??b.dur);
 const nv={date:d,h,...(dur!=null?{dur}:{})},id=uid();
 if(b.auto){cgDo({[id]:{id,kind:'cal',ts:Date.now(),t:'club',n:b.n,dur:b.dur,...nv,pc:d0}},`${b.n}, ${cgWhen(d,h)} (cette fois)`);return id}
 cgDo(b.it.days?CG.seul(b.it,d0,nv,id):{[b.id]:{...b.it,...nv}},dur!=null?`${b.n}, ${CG.duree(dur)}`:`${b.n}, ${cgWhen(d,h)}${b.it.days?' (cette fois)':''}`);
 return b.it.days?id:b.id}
function cgRemove(b,d,suite){
 const p=cgProgOf();
 if(b.auto&&b.cal)return cgDo({[p.id]:{...p,annules:{...p.annules,[d]:'repos'}}},`${b.n} retiré le ${jour(d)}`);
 if(!b.cal&&p&&b.it.prog===p.id&&!b.ok)return cgDo({...(b.auto?b.auto.old?{[b.auto.old.id]:null}:{}:{[b.id]:null}),[p.id]:{...p,hors:{...p.hors,[CG.lundi(d)+':'+b.it.blk]:1}}},`${b.n}, à placer`);
 if(b.it.days&&!suite){
  return cgDo(b.t==='club'&&cgClubProg(d)?{[p.id]:{...p,annules:{...p.annules,[d]:'repos'}}}:{[b.id]:{...b.it,ex:{...b.it.ex,[d]:1}}},`${b.n} retiré le ${jour(d)}`)}
 if(b.it.days)return cgDo(CG.suite(b.it,d,null),`${b.n} retiré à partir du ${jour(d)}`);
 cgDo({[b.id]:null},`${b.n}, retiré du calendrier`)}
// glissée vers la barre : une séance redevient « à placer »
function cgBack(b,d){if(b.cal||b.it.prog)return cgRemove(b,d);const {h,...x}=b.it;cgDo({[b.id]:x},`${b.n}, à placer`)}

function cgBloc(b,d,o={}){const h=b.h==null?'':`<small>${CG.hm(b.h)}${o.g&&!o.p?' à '+CG.hm(b.h+b.dur):''}</small>`;
 return `<button type="button" class="cb${b.ok?' ok':''}${cgSport(b.t)?'':' x'}${o.p?' p':''}${b.dur<75?' q':''}" data-cb="${esc(b.id)}" data-d="${d}"${o.s?` style="${o.s}"`:''} aria-label="${esc(`${b.n}, ${cgWhen(d,b.h)}${b.ok?', fait':''}`)}">${cgIc(b.t)}<span><b>${esc(b.n)}</b>${o.g?h:''}${b.sub&&!o.p?`<small>${esc(b.sub)}</small>`:''}</span>${o.g?'':h}</button>`}
const cgHd=(d,tag='button')=>`<${tag}${tag==='button'?' type="button"':''} class="cg-d${d===today()?' td':''}" data-cgj="${d}" aria-label="${esc(cgWhen(d))}"><small>${DN[CG.jour(d)]}</small><b>${+d.slice(8)}</b></${tag}>`;
function cgGrid(js){
 const P=v=>`calc(var(--hp)*${v/60})`,nu=new Date(),nm=nu.getHours()*60+nu.getMinutes();
 let h=`<div class="cg-g cg-gh" style="--n:${js.length}"><span></span>${js.map(d=>`<div class="cg-al" data-jour="${d}">${js.length>1?cgHd(d):''}${cgDay(d).filter(b=>b.h==null).map(b=>cgBloc(b,d,{p:1})).join('')}</div>`).join('')}</div>
 <div class="cg-g" style="--n:${js.length}"><div class="cg-hr">${Array.from({length:(CG.H1-CG.H0)/60},(_,i)=>i?`<span style="top:${P(i*60)}">${CG.hm(CG.H0+i*60)}</span>`:'').join('')}</div>`;
 for(const d of js)h+=`<div class="cg-c" data-jour="${d}" data-gr>${CG.colonnes(cgDay(d).filter(b=>b.h!=null).map(b=>({...b,h:Math.max(CG.H0,Math.min(b.h,CG.H1-30)),h0:b.h}))).map(({e,col,n})=>cgBloc({...e,h:e.h0},d,{g:1,p:e.dur<50,s:`top:${P(e.h-CG.H0)};height:${P(Math.min(Math.max(e.dur,30),CG.H1-e.h))};left:calc(${100*col/n}% + 2px);width:calc(${100/n}% - 4px)`})).join('')}${d===today()&&nm>CG.H0&&nm<CG.H1?`<i class="cg-now" style="top:${P(nm-CG.H0)}"></i>`:''}</div>`;
 return `<div class="cg-sc">${h}</div></div>`}
function renderCal(force){
 cgCache.clear();if(tab!=='calendrier'||!CG||!PE)return;if(cgDr?.on&&!force){cgLate=true;return}cgLate=false;
 const js=CG.semaine(cgD),D=parse(cgD),mo=cgV==='m'?CG.mois(cgD).filter(d=>d.slice(0,7)===cgD.slice(0,7)):cgV==='j'?[cgD]:js;
 cgTr=cgTray();const nb=mo.reduce((s,d)=>s+cgDay(d).filter(b=>cgSport(b.t)).length,0),re=cgTr.filter(x=>x.g==='s').length,S=n=>`${n} séance${n>1?'s':''}`;
 $('cgT').textContent=cgV==='m'?D.toLocaleDateString('fr-FR',{month:'long',year:'numeric'}).replace(/^./,c=>c.toUpperCase()):cgV==='j'?D.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}).replace(/^./,c=>c.toUpperCase()):`${js[0].slice(5,7)===js[6].slice(5,7)?+js[0].slice(8):jour(js[0])} au ${parse(js[6]).toLocaleDateString('fr-FR',{day:'numeric',month:js[0].slice(5,7)===js[6].slice(5,7)?'long':'short'}).replace(/\.$/,'')}`;
 $('cgP').textContent=nb?`${S(nb)} au calendrier${re&&cgV==='s'?`, ${re} à placer`:''}.`:cgV==='j'?'Rien de prévu ce jour-là.':re&&cgV==='s'?`Rien de placé. ${S(re)} t'attend${re>1?'ent':''}.`:'Rien de placé pour l\'instant.';
 for(const b of $('cgSeg').children)if(b.dataset.cgv)b.setAttribute('aria-pressed',b.dataset.cgv===cgV);$('cgNow').hidden=mo.includes(today());
 const it=x=>`<button type="button" class="cb tr${x.g==='s'?'':' x'}" data-tr="${esc(x.k)}">${cgIc(x.t)}<span><b>${esc(x.n)}</b>${x.dur?`<small>${CG.duree(x.dur)}</small>`:''}</span></button>`,sl=$('cgTray').querySelector('.cg-tl')?.scrollLeft||0;
 $('cgTray').innerHTML=`<div class="cg-th"><h2>À placer</h2><button type="button" class="mb1" data-cgadd>Ajouter</button></div><p class="cg-n">${cgBig.matches?'Glisse un élément sur le calendrier.':'Appuie longtemps et glisse, ou touche.'}</p><div class="cg-tl">${re?(cgV==='m'?`<h3>Semaine du ${esc(jour(js[0]))}</h3>`:'<h3>Séances</h3>')+cgTr.filter(x=>x.g==='s').map(it).join(''):''}<h3>Club et repas</h3>${cgTr.filter(x=>x.g!=='s').map(it).join('')}</div>`;
 $('cgTray').querySelector('.cg-tl').scrollLeft=sl;
 const st=$('cgMa').querySelector('.cg-sc')?.scrollTop;let h;
 if(cgV==='m')h=`<div class="cg-m">${DN.map(x=>`<small>${x}</small>`).join('')}${CG.mois(cgD).map(d=>{const l=cgDay(d),mx=l.length>3?2:3;return `<div class="cg-ce${d.slice(0,7)!==cgD.slice(0,7)?' ho':''}${d===today()?' td':''}" data-jour="${d}" data-cgj="${d}"><button type="button" class="cg-q" data-cgj="${d}" aria-label="${esc(jourLong(d))}, ${l.length} élément${l.length>1?'s':''}">${+d.slice(8)}</button>${l.slice(0,mx).map(b=>cgBloc(b,d,{p:1})).join('')}${l.length>mx?`<small>+${l.length-mx}</small>`:''}</div>`}).join('')}</div>`;
 else if(cgV==='j')h=`<div class="cg-bd">${js.map(d=>`<div data-jour="${d}" class="${d===cgD?'on':''}${cgDay(d).length?' pv':''}">${cgHd(d)}</div>`).join('')}</div>${cgGrid([cgD])}`;
 else if(cgBig.matches)h=cgGrid(js);
 else h=js.map(d=>{const l=cgDay(d);return `<div class="cg-l" data-jour="${d}">${cgHd(d)}<div>${l.map(b=>cgBloc(b,d)).join('')}<button type="button" class="cg-v" data-cgadd="${d}" aria-label="Ajouter ${esc(cgWhen(d))}">${l.length?'+':'Rien de prévu'}</button></div></div>`}).join('');
 $('cgMa').innerHTML=h;
 const sc=$('cgMa').querySelector('.cg-sc'),pos=cgV+js[0];
 if(sc){const hp=parseFloat(getComputedStyle(sc).getPropertyValue('--hp')),f=Math.min(1050,...(cgV==='j'?[cgD]:js).flatMap(d=>cgDay(d).filter(b=>b.h!=null).map(b=>b.h-60)));sc.scrollTop=pos===cgPos&&st!=null?st:Math.max(0,(f-CG.H0)/60*hp)}
 cgPos=sc?pos:'';
}
const cgGo=n=>{cgD=cgV==='m'?CG.moisPlus(cgD,n):CG.plus(cgD,cgV==='s'?7*n:n);renderCal(true);
 if(!cgCalm.matches)$('cgMa').animate([{opacity:.2,transform:`translateX(${n*24}px)`},{opacity:1,transform:'none'}],{duration:200,easing:'ease-out'})};
$('cgPrev').onclick=()=>cgGo(-1);$('cgNext').onclick=()=>cgGo(1);$('cgNow').onclick=()=>{cgD=today();cgPos='';renderCal()};
$('cgSeg').onclick=e=>{const b=e.target.closest('[data-cgv]');if(b){cgV=b.dataset.cgv;renderCal()}};
cgBig.addEventListener('change',()=>renderCal());

/* fiche : ajouter, placer, modifier */
const cgLong=[20,30,45,60,90,120];
function cgOpen(o){
 const b=o.b,e=b?.it,x=o.x,t=b?.t||x?.t||'muscu',date=o.date;
 cgF={b,x,d0:date,t,slot:e?.slot||x?.slot||'midi',n:b?(b.t==='autre'||b.cal?b.n:''):x?.n||'',date,h:b?b.h:o.h??null,dur:b?b.dur:x?.dur??60,rep:b?.auto&&b.cal||(e?!!e.days:!!o.rep),days:e?.days||(b?.auto&&b.cal?[...PE.clubDays(currentProgram(),date)]:[CG.jour(date)]),to:e?.to||''};
 if(cgF.h==null)cgF.h=CG.libre(cgDay(date),cgF.dur);
 cgForm();if(!$('cdlg').open)$('cdlg').showModal()}
const cgRead=()=>{for(const i of $('cBody').querySelectorAll('[data-cf]')){const k=i.dataset.cf,v=i.value;if(k==='h'){if(v)cgF.h=+v.slice(0,2)*60+ +v.slice(3)}else if(k==='dur')cgF.dur=Math.max(5,Math.min(600,parseInt(v)||cgF.dur));else if(k==='date'){if(v){if(!cgF.b&&cgF.days.length===1&&cgF.days[0]===CG.jour(cgF.date))cgF.days=[CG.jour(v)];cgF.date=v}}else cgF[k]=v}};
function cgForm(err){
 const f=cgF,b=f.b,ser=!!b?.it.days,ent=f.t==='repos',ch=(k,v,l,on)=>`<button type="button" data-c${k}="${v}" aria-pressed="${on}">${l}</button>`,seg=(l,x)=>`<div class="full"><p class="cg-lb">${l}</p><div class="cg-ch">${x}</div></div>`;
 const libre=!b&&!f.x,rep=b?b.cal:!f.x||!f.x.s&&!f.x.old;
 $('cT').textContent=b?b.n:f.x?f.x.n:'Ajouter';
 $('cBody').innerHTML=(libre?seg('Quoi ?',[...CGS,'club','repas','repos','autre'].map(t=>ch('t',t,esc(t==='club'?'Club':cgName(t).split(' / ')[0]),f.t===t)).join('')):'')
  +(libre&&f.t==='repas'?seg('Lequel ?',SLOTS.map(s=>ch('s',s.k,s.n,f.slot===s.k)).join('')):'')
  +(f.t==='autre'?`<label class="full">Nom<input data-cf="n" value="${esc(f.n)}" placeholder="Kiné, sortie, massage" maxlength="60"></label>`:'')
  +`<label${ent?' class="full"':''}>${f.rep&&!ser?'À partir du':'Jour'}<input type="date" data-cf="date" value="${f.date}" required></label>`
  +(ent?'':`<label>Heure<input type="time" data-cf="h" value="${pad(Math.floor(f.h/60))}:${pad(f.h%60)}" step="300"></label><label class="full">Durée (min)<input type="number" inputmode="numeric" data-cf="dur" min="5" max="600" value="${f.dur}"></label><div class="full cg-ch">${cgLong.map(m=>ch('l',m,CG.duree(m),f.dur===m)).join('')}</div>`)
  +(rep&&!ser?seg('Répéter',ch('r',0,'Une seule fois',!f.rep)+ch('r',1,'Chaque semaine',f.rep)):'')
  +(rep&&f.rep?seg('Quels jours ?',DN.map((n,i)=>ch('d',i,n,f.days.includes(i))).join('')).replace('cg-ch','cg-ch cg-7')+`<label class="full">Jusqu'au (facultatif)<input type="date" data-cf="to" value="${f.to}"></label>`:'')
  +(err?`<p class="full cg-er" role="alert">${esc(err)}</p>`:'');
 const it=b?.it,sp=b&&cgSport(b.t)&&!b.ok&&f.d0<=today(),go=sp&&!b.cal&&f.d0===today()&&(cgPgI(it)>=0||['muscu','mobilite'].includes(it.type));
 $('cActs').innerHTML=(go?'<button type="button" class="mb1" data-ca="go">Commencer</button>':'')+(sp?`<button type="button" class="${go?'cg-b':'mb1'}" data-ca="done">C'est fait</button>`:'')
  +(ser?`<button type="submit" class="cg-b" value="un">Changer ce jour seulement</button><button type="submit" class="${sp?'cg-b':'mb1'}" value="suite">Changer ce jour et les suivants</button>`:`<button type="submit" class="${sp?'cg-b':'mb1'}" value="un">${b?'Enregistrer':f.x?'Placer':'Ajouter'}</button>`)
  +(b?ser?'<button type="button" class="del" data-ca="rm">Retirer ce jour</button><button type="button" class="del" data-ca="rmall">Retirer ce jour et les suivants</button>':'<button type="button" class="del" data-ca="rm">Retirer du calendrier</button>':'')}
// place de la séance dans la semaine en cours du programme (-1 : autre semaine ou hors programme)
const cgPgI=s=>s?.prog&&pgWeek&&s.prog===currentProgram()?.id&&CG.lundi(s.date)===ymd(pgWeek.mon)?pgWeek.sessions.findIndex(x=>!x.doneId&&x.key===s.blk):-1;
function cgDone(b,d){
 const cur=currentProgram(),it=b.it;
 if(!b.cal){const i=cgPgI(it);openForm({...(b.auto?{}:it),...(i>=0?pgSessTpl(cur,pgNow(cur,pgWeek.sessions[i]),d,'done',pgWeek.week):{}),id:it.id,date:d},true);if(b.auto)pgTag={prog:it.prog,blk:it.blk,h:b.h,n:b.n};$('fTitle').textContent=b.n;return}
 const cl=b.t==='club',pc=cl&&cur&&pgWeek&&CG.lundi(d)===ymd(pgWeek.mon)?pgWeek.sessions.filter(s=>s.key==='club'&&!s.doneId):[],ps=pc.find(s=>s.date===d)||pc[0];
 openForm({...cgBlank(cl?pgSport(cur?.sport)?.club?.type||'savate':b.t,d,b.dur),status:'done',note:cl?b.n+'.':''},true);
 pgTag={...(b.auto?{h:b.h}:{cal:b.id}),...(ps?{prog:cur.id,blk:ps.key}:{})};$('fTitle').textContent=b.n}
$('cCancel').onclick=()=>$('cdlg').close();
$('cBody').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;cgRead();const s=b.dataset,f=cgF;
 if(s.ct){f.t=s.ct;f.dur={club:90,repas:45,mobilite:20}[f.t]||60;if(f.t==='club')f.rep=true}else if(s.cs)f.slot=s.cs;else if(s.cl)f.dur=+s.cl;else if(s.cr)f.rep=s.cr==='1';else if(s.cd){const i=+s.cd;f.days=f.days.includes(i)?f.days.filter(x=>x!==i):[...f.days,i].sort()}
 const y=$('cdlg').scrollTop;cgForm();$('cdlg').scrollTop=y});
$('cActs').addEventListener('click',e=>{const a=e.target.closest('[data-ca]')?.dataset.ca;if(!a)return;const {b,d0}=cgF;$('cdlg').close();
 if(a==='rm')cgRemove(b,d0);if(a==='rmall')cgRemove(b,d0,true);if(a==='done')cgDone(b,d0);
 if(a==='go'){const i=cgPgI(b.it);if(i>=0)pgAct('go',null,i);else gsGuide(b.it)}});
$('cfrm').addEventListener('submit',e=>{e.preventDefault();cgRead();const f=cgF,{b,x}=f,ent=f.t==='repos',h=ent?null:f.h,dur=ent?0:f.dur;
 const rep=f.rep&&(b?b.cal:true),fd=rep&&f.days.length?f.days:null;
 if(rep&&!fd)return cgForm('Choisis au moins un jour.');
 if(rep&&f.to&&f.to<f.date)return cgForm('La date de fin est avant le début.');
 const n=f.t==='autre'?f.n.trim()||'Autre':f.t==='repas'?SLOTS.find(s=>s.k===f.slot).n:b?b.n:cgName(f.t),q=`${n}, ${rep?fd.length===7?'tous les jours':fd.map(i=>DLW[i]).join(', '):cgWhen(f.date,h)}`;
 $('cdlg').close();
 if(!rep||f.date>CG.plus(CG.lundi(cgD),6)||f.date<CG.lundi(cgD)){if(CG.lundi(f.date)!==CG.lundi(cgD)||cgV==='j')cgD=f.date}
 if(b?.it.days){
  if(e.submitter?.value==='un')return void cgDo(CG.seul(b.it,f.d0,{date:f.date,h,dur,n},uid()),`${n}, ${cgWhen(f.date,h)} (cette fois)`);
  return void cgDo(CG.suite(b.it,f.d0,{h,dur,n,days:fd,to:f.to},uid()),q)}
 if(x&&x.t!=='club')return void cgPlace(x,f.date,h,dur);
 if(b?.auto&&!b.cal)return void cgPlace(b.auto,f.date,h,dur);
 if(b?.auto)return void (id=>cgDo({[id]:{id,kind:'cal',ts:Date.now(),t:'club',n,date:f.date,h,dur,...(rep?{days:fd,to:f.to}:{pc:f.d0})}},q))(uid());
 if(b){const {days,to,ex,...o}=b.it;return void cgDo({[b.id]:{...o,date:f.date,h,dur,...(b.cal?{n}:{}),...(rep?{days:fd,to:f.to}:{})}},q)}
 const id=uid();
 if(!CGT[f.t]&&!rep)return void cgDo({[id]:{...cgBlank(f.t,f.date,dur),id,ts:Date.now(),h}},q);
 cgDo({[id]:{id,kind:'cal',ts:Date.now(),t:f.t,n,date:f.date,h,dur,...(f.t==='repas'?{slot:f.slot}:{}),...(rep?{days:fd,to:f.to}:{})}},q)});

/* glisser : tout de suite à la souris, après un appui long au doigt */
const cgAt=(x,y)=>{const c=document.elementFromPoint(x,y);return c?.closest('#v-calendrier [data-jour]')||c?.closest('#cgTray')};
function cgLift(){const D=cgDr,r=D.el.getBoundingClientRect();D.on=true;document.documentElement.classList.add('cg-on');
 if(D.size){D.el.style.zIndex=6;return}
 const w=Math.min(r.width<90?170:r.width,230),hh=Math.max(44,Math.min(r.height,76));D.gx=Math.min(D.x-r.left,w-20);D.gy=Math.min(D.y-r.top,hh-10);
 const g=D.g=document.createElement('div');g.className=D.el.className.replace(' p','')+' cg-gst';g.innerHTML=`${cgIc((D.b||D.tr).t)}<span><b>${esc((D.b||D.tr).n)}</b></span>`;g.style.cssText=`width:${w}px;height:${hh}px`;
 document.body.append(g);D.el.classList.add('src');buzz(12);cgFollow()}
const cgHp=el=>parseFloat(getComputedStyle(el).getPropertyValue('--hp'));
function cgFollow(){const D=cgDr;
 if(D.size){const l=Math.max(15,Math.min(CG.H1-D.b.h,Math.round((D.b.dur+(D.y-D.y0)/cgHp(D.el)*60)/15)*15));D.dur=l;D.el.style.height=`calc(var(--hp)*${l/60})`;const s=D.el.querySelector('small');if(s)s.textContent=`${CG.hm(D.b.h)} à ${CG.hm(D.b.h+l)}`;return}
 D.g.style.transform=`translate(${D.x-D.gx}px,${D.y-D.gy}px)`;const c=cgAt(D.x,D.y);for(const o of document.querySelectorAll('.cg-ov'))if(o!==c)o.classList.remove('cg-ov');
 D.pr?.remove();D.pr=D.d=null;D.h=undefined;if(!c)return;
 if(c.id==='cgTray'){if(D.b){c.classList.add('cg-ov');D.d='tray'}return}
 D.d=c.dataset.jour;const o=D.b||D.tr;
 if('gr'in c.dataset&&o.t!=='repos'){const y=(D.y-D.gy-c.getBoundingClientRect().top)/cgHp(c)*60;D.h=CG.cale(CG.H0+y,o.dur);
  const p=D.pr=document.createElement('div');p.className='cg-pr';p.style.cssText=`top:calc(var(--hp)*${(D.h-CG.H0)/60});height:calc(var(--hp)*${Math.max(o.dur,30)/60})`;p.textContent=CG.hm(D.h);c.append(p)}
 else c.classList.add('cg-ov')}
function cgLoop(){const D=cgDr;if(!D?.on)return;
 const sc=cgBig.matches&&$('cgMa').querySelector('.cg-sc'),r=sc?sc.getBoundingClientRect():{top:cgBig.matches?0:$('cgTray').getBoundingClientRect().bottom,bottom:innerHeight-(cgBig.matches?0:90),left:0},v=D.y>r.bottom-50?8:D.y<r.top+(sc?90:40)&&D.y>r.top-10?-8:0;
 if(v&&D.x>r.left)sc?sc.scrollTop+=v:scrollBy(0,v);
 // rester sur une flèche, ou au bord de l'écran au doigt : semaine d'avant ou d'après
 const el=D.size?null:document.elementFromPoint(D.x,D.y),s=D.size?0:el?.closest('#cgPrev')||!cgBig.matches&&D.x<12?-1:el?.closest('#cgNext')||!cgBig.matches&&D.x>innerWidth-12?1:0;
 D.wait=s?(D.wait||0)+1:0;if(D.wait===40){D.wait=-30;cgGo(s)}
 cgFollow();requestAnimationFrame(cgLoop)}
function cgDrop(stop){const D=cgDr;cgDr=null;clearTimeout(D?.lp);if(!D?.on)return;
 cgLast=Date.now();document.documentElement.classList.remove('cg-on');D.pr?.remove();for(const o of document.querySelectorAll('.cg-ov'))o.classList.remove('cg-ov');
 if(D.size){if(!stop&&D.dur&&D.dur!==D.b.dur)cgMove(D.b,D.d0,D.d0,D.b.h,D.dur);else renderCal();return}
 const r=D.g.getBoundingClientRect();D.g.remove();D.el.classList.remove('src');if(cgLate||D.b)renderCal();if(stop||!D.d)return;
 if(D.d==='tray')return cgBack(D.b,D.d0);
 const id=D.tr?cgPlace(D.tr,D.d,D.h):cgMove(D.b,D.d0,D.d,D.b.t==='repos'?null:D.h??D.b.h);
 const el=id&&typeof id==='string'&&document.querySelector(`#cgMa .cb[data-cb="${id}"][data-d="${D.d}"]`);
 if(el&&!cgCalm.matches){const q=el.getBoundingClientRect();el.animate([{transform:`translate(${r.left-q.left}px,${r.top-q.top}px)`,zIndex:9},{transform:'none',zIndex:9}],{duration:200,easing:'ease-out'})}}
const cgFind=el=>cgDay(el.dataset.d).find(b=>b.id===el.dataset.cb);
$('v-calendrier').addEventListener('pointerdown',e=>{const el=e.target.closest('.cb');if(e.button||cgDr||!el)return;
 const b=el.dataset.cb?cgFind(el):null,tr=el.dataset.tr?cgTr.find(x=>x.k===el.dataset.tr):null;if(!b&&!tr||b?.ok)return;
 const m=e.pointerType==='mouse';
 cgDr={el,b,tr,d0:el.dataset.d,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,id:e.pointerId,m,size:!!b&&m&&b.h!=null&&!!el.closest('.cg-c')&&e.clientY>el.getBoundingClientRect().bottom-8};
 if(!m)cgDr.lp=setTimeout(()=>{if(cgDr&&!cgDr.on){cgLift();cgLoop()}},260)});
addEventListener('pointermove',e=>{const D=cgDr;if(!D||e.pointerId!==D.id)return;D.x=e.clientX;D.y=e.clientY;if(D.on)return;
 const l=Math.hypot(D.x-D.x0,D.y-D.y0);if(!D.m){if(l>9){clearTimeout(D.lp);cgDr=null}}else if(l>5){cgLift();cgLoop()}});
addEventListener('pointerup',e=>{if(cgDr&&e.pointerId===cgDr.id)cgDrop()});
addEventListener('pointercancel',e=>{if(cgDr&&e.pointerId===cgDr.id)cgDrop(true)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&cgDr?.on)cgDrop(true)});
document.addEventListener('touchmove',e=>{if(cgDr?.on)e.preventDefault()},{passive:false});
$('v-calendrier').addEventListener('contextmenu',e=>{if(e.target.closest('.cb'))e.preventDefault()});
$('v-calendrier').addEventListener('click',e=>{if(Date.now()-cgLast<250)return;const q=s=>e.target.closest(s);let el;
 if(el=q('[data-tr]')){const x=cgTr.find(y=>y.k===el.dataset.tr),l=CG.semaine(cgD),d=cgV==='j'?cgD:l.find(k=>k>=today()&&!cgDay(k).some(b=>cgSport(b.t)))||l.find(k=>k>=today())||cgD;
  return cgOpen({x,date:d,h:x.t==='repas'?{pdj:480,midi:750,soir:1200}[x.slot]:null,rep:x.t==='club'})}
 if(el=q('[data-cb]')){const b=cgFind(el);if(!b)return;return b.ok&&b.ok.id?openForm(b.ok,false):cgOpen({b,date:el.dataset.d})}
 if(el=q('[data-cgadd]')){const l=CG.semaine(cgD);return cgOpen({date:el.dataset.cgadd||(cgV!=='j'&&l.includes(today())?today():cgD)})}
 if(el=q('[data-cgj]')){cgD=el.dataset.cgj;cgV='j';cgPos='';return renderCal()}
 if(el=q('.cg-c'))cgOpen({date:el.dataset.jour,h:Math.min(CG.H1-60,CG.H0+Math.floor((e.clientY-el.getBoundingClientRect().top)/cgHp(el)*2)*30)})});

/* ---------- événements ---------- */
document.addEventListener('click',e=>{
 if(e.target.closest('#pgMod'))return pgOpenMenu();
 const pa=e.target.closest('[data-pg]');if(pa){pgAct(pa.dataset.pg,pa.dataset.pid,pa.dataset.d);return}
 const wz=e.target.closest('[data-wz]');if(wz){wzAct(wz.dataset.wz,wz.dataset.v??wz.dataset.cd);if(tab==='semaine'&&wiz&&wiz.step!=='sport')showTab('programme');return}
 const o=e.target.closest('[data-open]');if(o){const s=items[o.dataset.open];if(s)openForm(s,s.status!=='done');return}
 const a=e.target.closest('[data-add]');if(a){openForm({date:a.dataset.add});return}
 const ev=e.target.closest('[data-ev]');if(ev){const x=items[ev.dataset.ev];if(x)openE(x);return}
 const mm=e.target.closest('[data-m]');if(mm){const x=items[mm.dataset.m];if(x)openM(x);return}
 const am=e.target.closest('[data-addm]');if(am){openM(null,am.dataset.addm);return}
 const pr=e.target.closest('[data-p]');if(pr){period=+pr.dataset.p;renderProgress();return}
 const hb=e.target.closest('[data-hab]');if(hb){const k=today();putFood(k,{h:{[hb.dataset.hab]:!foodOf(k)?.h?.[hb.dataset.hab]}});return}
 const wa=e.target.closest('[data-water]');if(wa){const k=today(),w0=num(foodOf(k)?.water),w1=Math.max(0,Math.round((w0+ +wa.dataset.water)*100)/100);putFood(k,{water:w1});
  if(tab==='semaine')toast(`Verre ajouté : ${fmtNum2(w1)} sur ${fmtL(wGoal)}`,()=>putFood(k,{water:w0}));return}
 const nd=e.target.closest('[data-nd]');if(nd){openN(nd.dataset.nd);return}
 const wg=e.target.closest('[data-wg]');if(wg){wGoal=+wg.dataset.wg;put({...(items.settings||{}),id:'settings',kind:'settings',goal,water:wGoal});return}
 const tb=e.target.closest('[data-tab]');if(tb){showTab(tb.dataset.tab);return}
 const ph=e.target.closest('[data-ph]');if(ph){put({...(items.settings||{}),id:'settings',kind:'settings',goal,phases:ph.dataset.ph==='1'});return}
 const g=e.target.closest('[data-g]');if(g){goal=+g.dataset.g;put({...(items.settings||{}),id:'settings',kind:'settings',goal});return}
 const st=e.target.closest('[data-s]');if(st){setStatus(st.dataset.s);return}
 if(e.target.closest('.rmEx')){e.target.closest('.ex').remove();return}
});
$('tPick').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;$('fKind').value=b.dataset.k;syncKind();if($('frm').classList.contains('step1')){$('frm').classList.remove('step1');$('fDur').focus({preventScroll:true})}};
$('qDur').onclick=e=>{const b=e.target.closest('[data-dur]');if(!b)return;$('fDur').value=b.dataset.dur;syncDur()};
$('fDur').oninput=syncDur;
$('redo').onclick=()=>{const l=lastOf($('fKind').value);if(l){fillFrom(l)}};
$('fDup').onclick=()=>{const s=items[edit];if(!s)return;const c={...s,id:'',date:today(),status:'done',form:'',note:'',time:''};delete c.ts;delete c.h;delete c.cal;edit=null;openForm(c);edit=null;$('fDel').hidden=$('fDup').hidden=true;$('fTitle').textContent='Nouvelle séance';$('redoBox').hidden=true};
$('exList').addEventListener('change',e=>{const i=e.target.closest('.exn');if(!i)return;const p=lastEx()[i.value.trim().toLowerCase()];if(!p)return;const f=[...i.closest('.ex').querySelectorAll('input')];[['s',1],['r',2],['kg',3]].forEach(([k,j])=>{if(!f[j].value&&p[k])f[j].value=p[k]})});
try{if(!localStorage.getItem('carnet-tip')&&!navigator.standalone)$('instTip').hidden=false}catch(e){}
$('instOk').onclick=()=>{$('instTip').hidden=true;try{localStorage.setItem('carnet-tip','1')}catch(e){}};
$('addEx').onclick=()=>$('exList').insertAdjacentHTML('beforeend',exRow());
$('fKind').onchange=syncKind;$('fDist').oninput=updPace;$('fTime').oninput=updPace;
$('fInt').oninput=()=>$('oInt').value=$('fInt').value;
$('fCancel').onclick=close;
$('fDel').onclick=()=>{const b=$('fDel');if(b.dataset.sure){const id=edit;close();drop(id);b.dataset.sure='';b.textContent='Supprimer'}else{b.dataset.sure=1;b.textContent='Confirmer la suppression'}};
$('dlg').addEventListener('close',()=>{const b=$('fDel');b.dataset.sure='';b.textContent='Supprimer'});
$('frm').addEventListener('submit',e=>{e.preventDefault();if(!$('fDate').value)return;const s=readForm();const old=edit&&items[edit];s.id=edit||uid();{const pm=s.id.match(/^prog-(.+)-\d{4}-\d\d-\d\d$/);if(pm)s.prog=pm[1];if(old?.prog){s.prog=old.prog;if(old.blk)s.blk=old.blk}if(!old&&pgTag)for(const k of['prog','blk','cal','h','n'])if(pgTag[k]!=null)s[k]=pgTag[k];for(const k of['h','n','cal'])if(old?.[k]!=null)s[k]=old[k]}s.ts=old?.ts||Date.now();close();put(s);toast(old?'Séance mise à jour':s.status==='done'?'Séance enregistrée, bien joué':'Séance prévue')});
document.addEventListener('click',e=>{const d=e.target.closest('[data-day]');if(d){selDay=d.dataset.day;renderWeek();return}const gd=e.target.closest('[data-guide]');if(gd){const x=items[gd.dataset.guide];if(x)gsGuide(x);return}const st=e.target.closest('[data-start]');if(st){const x=items[st.dataset.start];if(x)tOpen({...(x.rounds>0?{r:+x.rounds}:{}),...(x.roundMin>0?{w:Math.round(x.roundMin*60)}:{}),t:x.type})}});
$('prevW').onclick=()=>{wStart=addD(wStart,-7);renderWeek()};
$('nextW').onclick=()=>{wStart=addD(wStart,7);renderWeek()};
$('todayW').onclick=()=>{wStart=monday(new Date());selDay=today();renderWeek()};
$('fType').onchange=()=>{filter=$('fType').value;renderLog()};
function syncChips(){for(const b of $('fChips').children)b.setAttribute('aria-pressed',b.dataset.f===filter)}
$('fChips').innerHTML=`<button type="button" data-f="">Tout</button>`+TYPES.map(t=>`<button type="button" data-f="${t.id}" style="--c:${t.c}">${tic(t,'sm')}${esc(t.n.split(' / ')[0])}</button>`).join('');syncChips();
$('fChips').onclick=e=>{const b=e.target.closest('[data-f]');if(!b)return;filter=b.dataset.f;$('fType').value=filter;syncChips();renderLog()};
const TABS=['semaine','calendrier','programme','progres','nutrition','profil'];
const TT={profil:'Profil',calendrier:'Calendrier',semaine:"Aujourd'hui",programme:'Programme',regularite:'Régularité',progres:'Suivi',echeances:'Échéances',nutrition:'Nutrition'};
const nbSync=()=>$('nb').classList.toggle('sc',scrollY>36);addEventListener('scroll',nbSync,{passive:true});
let nSeg='jour';
function setNSeg(v){nSeg=v;for(const b of $('nSeg').children)b.setAttribute('aria-pressed',b.dataset.nseg===v);for(const d of document.querySelectorAll('[data-npane]'))d.hidden=d.dataset.npane!==v;if(typeof items!=='undefined'&&tab==='nutrition')nHead()}
setNSeg('jour');
document.addEventListener('click',e=>{const b=e.target.closest('[data-nseg]');if(b){setNSeg(b.dataset.nseg);scrollTo(0,0)}});
function showTab(t){if(t==='echeances'){showTab('profil');pfGo('echeances');return}const was=tab;if(t==='profil'){pfPage='';if(was!=='profil')pfFrom=was}if(['regularite','suivi','journal','progres'].includes(t)){svPage=t==='journal'?'seances':'';t='progres'}tab=t;document.documentElement.dataset.vue=t;
 if(t!=='programme')pgMenu=false;
 const nt=t==='progres'?'suivi':t;
 for(const b of document.querySelectorAll('[role=tab]'))b.setAttribute('aria-selected',b.dataset.tab===nt);for(const s of TABS)$('v-'+s).hidden=s!==t;
 $('meBtn').setAttribute('aria-pressed',t==='profil');
 $('lt').textContent=TT[t];$('hDate').textContent=t==='semaine'?new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}).replace(/^./,c=>c.toUpperCase()):'';
 if(t==='programme')renderProg();else $('pgMod').hidden=true;
 scrollTo(0,0);
 if(t==='progres')renderProgress();
 if(t==='nutrition'){$('hDate').textContent='Nutrition';nHead()}
 if(t==='profil')renderMe();
 if(t==='calendrier'){$('hDate').textContent='Calendrier';cgPos='';renderCal()}
 // le profil s'ouvre par-dessus l'onglet : le geste retour y ramène
 if(location.hash!=='#'+t){if(t==='profil'&&was!=='profil'&&TABS.includes(location.hash.slice(1)))history.pushState({pfIn:1},'','#'+t);else history.replaceState(null,'','#'+t)}}
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(h==='regularite'||h==='echeances'||h==='suivi'||h==='journal'||TABS.includes(h))showTab(h)});

/* ---------- minuteur ---------- */
const PRE=[{n:'Assaut 3 × 2 min',r:3,w:120,p:60,t:'sparring'},{n:'Technique 6 × 2 min',r:6,w:120,p:60,t:'savate'},{n:'5 × 3 min',r:5,w:180,p:60,t:'savate'},{n:'Fractionné 10 × 30 s',r:10,w:30,p:30,t:'course'},{n:'Tabata 8 × 20 s',r:8,w:20,p:10,t:'cardio'}];
const TK='carnet-timer';
let tc={r:6,w:120,p:60,t:'savate',warn:true};try{Object.assign(tc,JSON.parse(localStorage.getItem(TK)||'{}'))}catch(e){}
$('tPre').innerHTML=PRE.map((x,i)=>`<button type="button" data-pre="${i}">${esc(x.n)}</button>`).join('');
function tShow(){$('tR').value=tc.r;$('tW').value=fmtT(tc.w);$('tP').value=fmtT(tc.p);$('tType').value=tc.t;$('tWarn').checked=!!tc.warn;tTot()}
function tRead(){tc={r:Math.min(60,Math.max(1,parseInt($('tR').value)||1)),w:secs($('tW').value)||tc.w,p:$('tP').value.trim()===''?0:secs($('tP').value),t:$('tType').value,warn:$('tWarn').checked};try{localStorage.setItem(TK,JSON.stringify(tc))}catch(e){}}
function tTot(){const r=parseInt($('tR').value)||0,w=secs($('tW').value),p=secs($('tP').value);
 for(const b of $('tPre').children){const x=PRE[b.dataset.pre];b.setAttribute('aria-pressed',x.r===r&&x.w===w&&x.p===p&&x.t===$('tType').value)}
 $('tTot').textContent=r&&w?`Durée totale : ${fmtT(r*w+(r-1)*p)} (${r} × ${fmtT(w)}${p?', repos '+fmtT(p):''})`:'Indique la durée d\'un round, par ex. 2:00'}
let ac=null,run=null,tI=null,wl=null;
function beep(f=880,d=.15,n=1){try{ac??=new(window.AudioContext||window.webkitAudioContext)();const t0=ac.currentTime;for(let i=0;i<n;i++){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;o.type='square';g.gain.setValueAtTime(.0001,t0+i*(d+.09));g.gain.exponentialRampToValueAtTime(.35,t0+i*(d+.09)+.01);g.gain.exponentialRampToValueAtTime(.0001,t0+i*(d+.09)+d);o.connect(g).connect(ac.destination);o.start(t0+i*(d+.09));o.stop(t0+i*(d+.09)+d+.02)}}catch(e){}}
const buzz=p=>{try{navigator.vibrate?.(p)}catch(e){}};
async function lock(){try{wl=await navigator.wakeLock?.request('screen')}catch(e){wl=null}}
document.addEventListener('visibilitychange',()=>{if(run&&!run.paused&&document.visibilityState==='visible')lock()});
const TPC={prep:'#636366',work:'#ff3b30',rest:'#007aff'};
function tStart(){
 tRead();if(!tc.w)return;
 try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}
 const ph=[{k:'prep',d:10}];for(let i=1;i<=tc.r;i++){ph.push({k:'work',d:tc.w,i});if(i<tc.r&&tc.p)ph.push({k:'rest',d:tc.p,i})}
 run={ph,idx:0,end:Date.now()+10e3,paused:false,left:0,done:0,el:0,last:Date.now(),lastS:11,cfg:{...tc}};
 $('tSet').hidden=true;$('tEnd').hidden=true;$('tRun').hidden=false;$('tPause').textContent='Pause';
 lock();clearInterval(tI);tI=setInterval(tick,100);tick();
}
function nextPhase(){
 const cur=run.ph[run.idx];if(cur.k==='work')run.done++;
 run.idx++;
 if(run.idx>=run.ph.length){tFinish(true);return false}
 const n=run.ph[run.idx];run.end+=n.d*1e3;run.lastS=n.d+1;
 if(n.k==='work'){beep(1046,.6);buzz(500)}else{beep(660,.18,3);buzz([200,100,200])}
 return true;
}
function tick(){
 if(!run||run.paused)return;
 const now=Date.now();if(run.ph[run.idx].k!=='prep')run.el+=now-run.last;run.last=now;
 while(now>=run.end){if(!nextPhase())return}
 const p=run.ph[run.idx],left=(run.end-now)/1e3,s=Math.ceil(left);
 if(s<run.lastS){run.lastS=s;
  if(p.k!=='work'&&s<=3&&s>=1)beep(880,.12);
  if(p.k==='work'&&run.cfg.warn&&s===10&&p.d>20){beep(1318,.08,2);buzz(150)}}
 $('tRun').style.setProperty('--pc',TPC[p.k]);
 $('tPh').textContent=p.k==='prep'?'Prépare-toi':p.k==='work'?'Round '+p.i:'Repos';
 $('tClk').textContent=fmtT(s);
 const nw=run.ph.filter(x=>x.k==='work').length;
 $('tInfo').textContent=p.k==='work'?`${p.i} / ${nw}`:p.k==='rest'?`Prochain : round ${p.i+1} / ${nw}`:`${nw} round${nw>1?'s':''} de ${fmtT(run.cfg.w)}`;
 $('tProg').style.width=(100-left/p.d*100)+'%';
}
function tPause(){if(!run)return;
 if(run.paused){run.paused=false;run.end=Date.now()+run.left;run.last=Date.now();$('tPause').textContent='Pause';lock()}
 else{tick();run.paused=true;run.left=run.end-Date.now();$('tPause').textContent='Reprendre';try{wl?.release()}catch(e){}}
}
function tCleanup(){clearInterval(tI);tI=null;try{wl?.release()}catch(e){}wl=null}
function tFinish(full){
 tCleanup();
 if(!run.done){run=null;$('tRun').hidden=true;$('tSet').hidden=false;return}
 if(full){beep(1046,.4,3);buzz([400,150,400,150,400])}
 const c=run.cfg;
 $('tSum').textContent=`${run.done} round${run.done>1?'s':''} de ${fmtT(c.w)}${c.p?', repos '+fmtT(c.p):''} · ${Math.max(1,Math.round(run.el/6e4))} min au total.`;
 $('tRun').hidden=true;$('tEnd').hidden=false;
}
function tOpen(pre){tCleanup();run=null;if(pre)Object.assign(tc,pre);tShow();$('tSet').hidden=false;$('tRun').hidden=$('tEnd').hidden=true;if(!$('tdlg').open)$('tdlg').showModal()}
document.addEventListener('click',e=>{if(e.target.closest('[data-pftimer]'))tOpen()});
$('tPre').onclick=e=>{const b=e.target.closest('[data-pre]');if(!b)return;const x=PRE[b.dataset.pre];Object.assign(tc,{r:x.r,w:x.w,p:x.p,t:x.t});tShow()};
for(const i of['tR','tW','tP','tType'])$(i).addEventListener('input',tTot);
$('tRm').onclick=()=>{$('tR').value=Math.max(1,(parseInt($('tR').value)||1)-1);tTot()};
$('tRp').onclick=()=>{$('tR').value=Math.min(60,(parseInt($('tR').value)||0)+1);tTot()};
$('tGo').onclick=tStart;$('tPause').onclick=tPause;
$('tSkip').onclick=()=>{if(!run)return;if(run.paused)tPause();run.end=Date.now();tick()};
$('tStop').onclick=()=>{if(run){tick();tFinish(false)}};
$('tAgain').onclick=()=>{run=null;tStart()};
$('tQuit').onclick=$('tClose').onclick=()=>$('tdlg').close();
$('tdlg').addEventListener('close',()=>{tCleanup();run=null});
$('tSave').onclick=()=>{
 const c=run.cfg,n=run.done,dur=Math.max(1,Math.round(run.el/6e4)),fx=`${n} × ${fmtT(c.w)}${c.p?' / repos '+fmtT(c.p):''}`;
 $('tdlg').close();
 const s={type:c.t,date:today(),status:'done',dur};
 if(c.t==='savate'||c.t==='sparring'){s.rounds=n;s.roundMin=Math.round(c.w/60*100)/100}
 else{s.note=fx;if(c.t==='course')s.sub='Fractionné'}
 const pl=sessions().find(x=>x.status!=='done'&&x.date===today()&&x.type===c.t);
 if(pl){openForm({...pl,...s},true);return}
 openForm(s);
};
$('fTimer').onclick=()=>{const r=parseInt($('fRounds').value),m=num($('fRoundMin').value),k=$('fKind').value;close();tOpen({...(r>0?{r}:{}),...(m>0?{w:Math.round(m*60)}:{}),t:k})};

/* reprise après mise à jour de la page */
const hot=null; // (rechargement à chaud propre au prototype Claude, inutile ici)
hot?.snapshot?.(()=>({tab,form:$('dlg').open?{...readForm(),editing:edit}:null}));
function start(d){
 const h=location.hash.slice(1).replace('regularite','progres');if(h==='echeances'){showTab('echeances')}else showTab(TABS.includes(h)||h==='journal'||h==='suivi'?h:(TABS.includes(d?.tab)?d.tab:d?.tab==='regularite'?'progres':'semaine'));
 render();initStore();
 if(d?.form){const f=d.form;openForm({...f,id:f.editing||''},false);setStatus(f.status)}
}
hot?.ready?hot.ready(start):start(hot?.data??{});

/* ---------- compte, export et import ---------- */
function exportData(){
 const data={app:'carnet',version:1,exported:new Date().toISOString(),items};
 const blob=new Blob([JSON.stringify(data,null,1)],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`carnet-${today()}.json`;
 document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
 toast('Export prêt');
}
async function importData(text){
 let data;try{data=JSON.parse(text)}catch(e){toast('Données illisibles : copie bien tout le texte');return false}
 let list=data?.items??data;list=Array.isArray(list)?list:Object.entries(list||{}).map(([k,v])=>({...v,id:v?.id||k}));
 list=list.filter(x=>x&&typeof x==='object'&&typeof x.id==='string'&&x.id&&!x.id.includes('/')&&(x.kind||x.id==='settings'));
 if(!list.length){toast('Aucune donnée trouvée');return false}
 for(const it of list)items[it.id]=it;
 render();
 if(mode==='db'){
  const r=await Promise.allSettled(list.map(it=>db.doc(col+'/'+it.id).set(it)));
  if(r.some(x=>x.status==='rejected'))toastErr();
 }else lsSave();
 toast(`${list.length} élément${list.length>1?'s':''} importé${list.length>1?'s':''}`);
 return true;
}
$('dExport').onclick=exportData;
// thème : réglage propre à chaque appareil (gardé dans le navigateur)
function setTheme(t){try{t?localStorage.setItem('carnet-theme',t):localStorage.removeItem('carnet-theme')}catch(e){}
 if(t)document.documentElement.dataset.theme=t;else delete document.documentElement.dataset.theme;
 const bg=getComputedStyle(document.body).backgroundColor;
 for(const m of document.querySelectorAll('meta[name=theme-color]'))m.content=t?bg:m.media.includes('dark')?'#101a17':'#e6ebe7';
 for(const b of document.querySelectorAll('#thSeg button'))b.setAttribute('aria-pressed',b.dataset.th===(t||''))}
setTheme((()=>{try{const t=localStorage.getItem('carnet-theme');return t==='light'||t==='dark'?t:''}catch(e){return''}})());
$('thSeg').onclick=e=>{const b=e.target.closest('[data-th]');if(b)setTheme(b.dataset.th)};
window.carnetCloud?.then?.(c=>{
 const who=c?.user?.email;
 $('acctWho').textContent=who?`Connecté : ${who}. Tes données sont synchronisées entre tes appareils.`:'Données gardées sur cet appareil seulement.';
 const out=$('aOut');
 if(c?.signOut){
  out.hidden=false;
  // à la déconnexion, on efface la copie locale pour ne pas la mélanger avec un autre compte
  out.onclick=async()=>{await c.signOut();try{localStorage.removeItem(LS);localStorage.removeItem(MIRROR)}catch(e){}location.reload()};
 }else if(window.carnetCloudConfigured){
  out.hidden=false;out.textContent='Se connecter';
  out.onclick=()=>{try{localStorage.removeItem('carnet-local-choice')}catch(e){}location.reload()};
 }
}).catch(()=>{});

/* ---------- hors ligne : service worker ---------- */
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
}
