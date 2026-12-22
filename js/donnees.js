/* Données : réservations, plan, événements. Sauvegarde automatique, annuler / rétablir.
   ops : {t:'r', id, v} réservation (v null = effacer) · {t:'p', v:{id:champs|null}} plan · {t:'e', id, v} événement */
const DEFAUT={id:'sylvestre-2026',nom:'Réveillon du 31 décembre 2026',date:'2026-12-31'};
let base=null, ev=DEFAUT.id, desabonner=[];
let srv={R:new Map,P:{},E:new Map}, R=new Map, P={}, E=new Map, frais=new Set;
let fileAttente=[], enCours=null, planExiste=false, lecture=false, passe=[], futur=[], surChange=()=>{}, surMessage=()=>{};
let sauvegarde='chargement'; // chargement | ok | envoi | attente | lecture | absente

const pret=()=>frais.has('r')&&frais.has('p');
const nouvelId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const net=v=>Object.fromEntries(Object.entries(v||{}).filter(([,x])=>x!=null));
const colR=e=>e===DEFAUT.id?'reservations':`evenements/${e}/reservations`;
const evenements=()=>{const l=new Map([[DEFAUT.id,{...DEFAUT}]]);for(const[id,v]of E)l.set(id,{...(l.get(id)||{}),...net(v),id});return[...l.values()].sort((a,b)=>String(b.date).localeCompare(String(a.date)))};
const evenement=()=>evenements().find(e=>e.id===ev)||DEFAUT;

function fondre(P,v){const o={...P};for(const k in v)o[k]=v[k]===null?null:{...(o[k]||{}),...v[k]};return o}
function appliquer(s,op){
  if(op.t==='p'){if(op.ev===ev)s.P=fondre(s.P,op.v)}
  else if(op.t==='r'){if(op.ev===ev)op.v===null?s.R.delete(op.id):s.R.set(op.id,{...(s.R.get(op.id)||{}),...op.v})}
  else s.E.set(op.id,{...(s.E.get(op.id)||{}),...op.v});
}
function recalculer(){const s={R:new Map(srv.R),P:srv.P,E:new Map(srv.E)};[...(enCours||[]),...fileAttente].forEach(o=>appliquer(s,o));R=s.R;P=s.P;E=s.E}

/* Objets du plan : le plan de départ, corrigé par ce qui est enregistré */
function objets(){
  const o=BASE.map(b=>P[b.id]===null?null:{...b,...net(P[b.id])}).filter(Boolean),ids=new Set(BASE.map(b=>b.id));
  for(const id in P)if(!ids.has(id)&&P[id]&&P[id].k)o.push({r:0,...net(P[id]),id});
  return o;
}
const reservations=()=>[...R].map(([id,v])=>({...v,id,pers:+v.pers||0,prio:+v.prio||0,enf:+v.enf||0,acompte:+v.acompte||0,tables:Array.isArray(v.tables)?v.tables:[]}));

/* Exécute des opérations, prépare leur inverse, enregistre tout seul */
function faire(ops,libelle,sansHistorique){
  if(!base||!pret()){surMessage('Les données ne sont pas encore chargées.');return false}
  if(lecture){surMessage('Accès en lecture seule : demande à être invité comme éditeur.');return false}
  const O=new Map(objets().map(o=>[o.id,o])),inv=[];
  ops=ops.map(o=>({...o,ev:o.ev||ev}));
  for(const op of ops){
    if(op.t==='p'){const v={};for(const id in op.v){const a=O.get(id);if(!a)v[id]=null;else if(op.v[id]===null){const{id:_,...r}=a;v[id]=r}else v[id]=Object.fromEntries(Object.keys(op.v[id]).map(k=>[k,a[k]??null]))}inv.unshift({...op,v})}
    if(op.t==='r'){const a=R.get(op.id);inv.unshift({...op,v:!a?null:op.v===null?{...a}:Object.fromEntries(Object.keys(op.v).map(k=>[k,a[k]??null]))})}
  }
  if(!sansHistorique&&inv.length){passe.push({ops,inv,libelle});if(passe.length>200)passe.shift();futur=[]}
  fileAttente.push(...ops);recalculer();surChange();envoyer();
  return true;
}
function annuler(){const h=passe.pop();if(!h)return;if(faire(h.inv,'',true)){futur.push(h);surMessage('Annulé : '+h.libelle)}else passe.push(h)}
function retablir(){const h=futur.pop();if(!h)return;if(faire(h.ops,'',true)){passe.push(h);surMessage('Rétabli : '+h.libelle)}else futur.push(h)}

let actif=false;
const etat=s=>{if(sauvegarde!==s){sauvegarde=s;surChange('etat')}};
async function envoyer(){
  if(actif)return;actif=true;
  while(fileAttente.length){
    const un=fileAttente.shift();enCours=[un];
    if(un.t==='p')while(fileAttente[0]?.t==='p'&&fileAttente[0].ev===un.ev){const s=fileAttente.shift();enCours=[{...un,v:fondre(enCours[0].v,s.v)}]} // un seul envoi par rafale
    etat('envoi');
    const op=enCours[0];
    try{
      if(op.t==='p'){const d=base.doc('plans/'+op.ev),la=op.ev===ev&&planExiste||(await d.get()).exists;if(la)await d.update({o:op.v});else await d.set({v:2,o:op.v})}
      else{const d=base.doc((op.t==='e'?'evenements':colR(op.ev))+'/'+op.id);
        if(op.v===null)await d.delete();else{const la=op.t==='r'&&op.ev===ev?srv.R.has(op.id):(await d.get()).exists;if(la)await d.update(op.v);else await d.set(op.v)}}
      appliquer(srv,op);if(op.t==='p'&&op.ev===ev)planExiste=true;enCours=null;recalculer();
    }catch(e){
      if(['unavailable','resource_exhausted'].includes(e?.code)||!e?.code){fileAttente.unshift(...enCours);enCours=null;etat('attente');await new Promise(r=>setTimeout(r,4000));continue}
      fileAttente=[];enCours=null;passe=[];futur=[];recalculer();actif=false;
      if(e.code==='invalid_argument'){lecture=true;etat('lecture');surMessage('Modification refusée : il faut être invité comme éditeur sur cette page.')}
      else{etat('absente');surMessage(e.code==='quota_exceeded'?'Espace de stockage plein : rien n’a été enregistré.':'Connexion perdue : recharge la page. La dernière modification n’est pas enregistrée.')}
      surChange();return;
    }
  }
  actif=false;etat('ok');
}

function ouvrir(id){
  desabonner.forEach(f=>f());desabonner=[];ev=id;frais=new Set;planExiste=false;srv={R:new Map,P:{},E:srv.E};passe=[];futur=[];recalculer();
  try{localStorage.setItem('evenement',id)}catch(e){}
  if(sauvegarde==='ok')etat('chargement');
  const ko=()=>{etat('absente');surMessage('Connexion perdue : recharge la page.')};
  const vu=(k,s)=>{if(!s.metadata.fromCache){frais.add(k);if(pret()&&sauvegarde==='chargement')etat('ok')}recalculer();surChange()};
  desabonner=[
    base.collection(colR(id)).limit(1000).onSnapshot(s=>{srv.R=new Map(s.docs.map(d=>[d.id,d.data()]));vu('r',s)},ko),
    base.doc('plans/'+id).onSnapshot(s=>{srv.P=(s.exists&&s.data().o)||{};planExiste=s.exists;vu('p',s)},ko)];
  surChange('evenement');
}
async function demarrer(){
  base=await window.claude?.use?.('db')??null;
  if(!base){etat('absente');return surChange()}
  base.collection('evenements').onSnapshot(s=>{srv.E=new Map(s.docs.map(d=>[d.id,d.data()]));recalculer();surChange()},()=>{});
  let id=DEFAUT.id;try{id=localStorage.getItem('evenement')||id}catch(e){}
  ouvrir(id);
  setTimeout(()=>{if(!pret()&&sauvegarde==='chargement')surMessage('Les données tardent à arriver. Vérifie la connexion, la page réessaie toute seule.')},10000);
}
addEventListener('beforeunload',e=>{if(enCours||fileAttente.length)e.preventDefault()});

/* ---------- Calculs de salle ---------- */
const cleNum=n=>{const m=/^(\d*)(.*)$/.exec(String(n??''));return(m[1]||'99999').padStart(5,'0')+m[2]};
const parNum=(a,b)=>cleNum(a.num)<cleNum(b.num)?-1:cleNum(a.num)>cleNum(b.num)?1:0;
const pl=(n,m,p)=>`${n} ${n>1?(p||m+'s'):m}`;
/* Particularités d'une réservation, dans l'ordre d'affichage */
const TAGS={anniv:'Anniversaire',allergie:'Allergie',bebe:'Chaise bébé',vege:'Végétarien',pmr:'Fauteuil roulant',habitue:'Habitué'};
const etiquettes=r=>Object.keys(TAGS).filter(k=>Array.isArray(r.tags)&&r.tags.includes(k)).map(k=>TAGS[k]);
const euros=n=>(+n||0).toLocaleString('fr-FR',{maximumFractionDigits:2})+' €';
const complet=r=>[r.nom,r.prenom].filter(Boolean).join(' ');
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function salle(tmp){
  const O=objets().map(o=>tmp?.has(o.id)?{...o,...tmp.get(o.id)}:o),T=O.filter(o=>o.k==='table'),parId=new Map(T.map(t=>[t.id,t])),sur=new Map(T.map(t=>[t.id,[]]));
  const L=reservations().sort((a,b)=>(a.prio||9999)-(b.prio||9999));
  for(const r of L){r.tables=r.statut==='annulee'?[]:r.tables.filter(i=>parId.has(i));r.places=r.tables.reduce((a,i)=>a+parId.get(i).s,0);r.tables.forEach(i=>sur.get(i).push(r))}
  const actives=L.filter(r=>r.statut!=='annulee'),alertes=[],enAlerte=new Set;
  for(const t of T)if(sur.get(t.id).length>1){enAlerte.add(t.id);alertes.push({id:t.id,b:sur.get(t.id)[1].id,txt:`Table ${t.num} attribuée deux fois : ${sur.get(t.id).map(r=>r.nom).join(' et ')}`})}
  for(const r of actives)if(r.tables.length&&r.places<r.pers){r.tables.forEach(i=>enAlerte.add(i));alertes.push({b:r.id,txt:`${r.nom}, table ${nums(r.tables,parId)} : ${r.places} places pour ${r.pers}, il manque ${pl(r.pers-r.places,'chaise')}`})}
  const cap=T.reduce((a,t)=>a+t.s,0),libres=T.filter(t=>!sur.get(t.id).length),couverts=actives.reduce((a,r)=>a+r.pers,0),aPlacer=actives.filter(r=>!r.tables.length);
  const occ=T.filter(t=>sur.get(t.id).length).reduce((a,t)=>a+t.s,0);
  return{O,T,parId,sur,L,actives,alertes,enAlerte,cap,libres,couverts,aPlacer,occ,placesLibres:cap-occ,assis:actives.filter(r=>r.tables.length).reduce((a,r)=>a+r.pers,0),arrives:actives.filter(r=>r.arrive)};
}
const nums=(ids,parId)=>ids.map(i=>parId.get(i)).filter(Boolean).sort(parNum).map(t=>t.num).join(' + ');
const statutDe=l=>!l.length?'libre':l.some(r=>r.statut==='attente')?'attente':l.every(r=>r.arrive)?'arrive':'reserve';
const ensemble=(id,T)=>{const t=T.find(x=>x.id===id);return t?.g?T.filter(x=>x.g===t.g).map(x=>x.id):[id]};

/* Tables conseillées : la plus juste d'abord, sinon des tables voisines à réunir */
function conseils(r,S){
  const vus=new Set,U=[];
  for(const t of S.T){const ids=ensemble(t.id,S.T);if(vus.has(t.id))continue;ids.forEach(i=>vus.add(i));if(ids.some(i=>S.sur.get(i).some(x=>x.id!==r.id)))continue;const l=ids.map(i=>S.parId.get(i));U.push({ids,s:l.reduce((a,x)=>a+x.s,0),c:cadre(l)})}
  const seuls=U.filter(u=>u.s>=r.pers).sort((a,b)=>a.s-b.s).slice(0,3);
  if(seuls.length&&seuls[0].s-r.pers<=4)return seuls;
  const pres=(a,b)=>Math.max(a.x1-b.x2,b.x1-a.x2,0)+Math.max(a.y1-b.y2,b.y1-a.y2,0)<=130,C=[];
  for(let i=0;i<U.length;i++)for(let j=i+1;j<U.length;j++){if(!pres(U[i].c,U[j].c))continue;const s=U[i].s+U[j].s;
    if(s>=r.pers)C.push({ids:[...U[i].ids,...U[j].ids],s});else for(let k=0;k<U.length;k++)if(k!==i&&k!==j&&(k>j||!pres(U[k].c,U[i].c))&&(pres(U[k].c,U[j].c)||pres(U[k].c,U[i].c))&&s+U[k].s>=r.pers)C.push({ids:[...U[i].ids,...U[j].ids,...U[k].ids],s:s+U[k].s,trois:1})}
  const cles=new Set;
  return[...C.sort((a,b)=>(a.s+(a.trois?3:0))-(b.s+(b.trois?3:0))).filter(c=>{const k=[...c.ids].sort().join();return!cles.has(k)&&cles.add(k)}).slice(0,3),...seuls].slice(0,4);
}
function lireTables(txt,T){
  const ids=[],non=[];for(const x of String(txt).toUpperCase().replace(/TABLES?/g,'').split(/[\s,;+/&]+/).filter(Boolean)){const t=T.find(t=>String(t.num).toUpperCase()===x);t?ensemble(t.id,T).forEach(i=>ids.includes(i)||ids.push(i)):non.push(x)}return{ids,non};
}
