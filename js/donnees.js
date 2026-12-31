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
  if(!base||!pret()){surMessage(sauvegarde==='absente'?'Ici c’est un aperçu : rien ne s’enregistre. Ouvre la page dans claude.ai pour modifier.':'Les données ne sont pas encore chargées.');return false}
  if(lecture){surMessage('Accès en lecture seule : demande à être invité comme éditeur.');return false}
  const O=new Map(objets().map(o=>[o.id,o])),inv=[];
  ops=ops.map(o=>({...o,ev:o.ev||ev}));
  for(const op of ops){
    if(op.t==='p'){const v={};for(const id in op.v){const a=O.get(id);if(!a)v[id]=null;else if(op.v[id]===null){const{id:_,...r}=a;v[id]=r}else v[id]=Object.fromEntries(Object.keys(op.v[id]).map(k=>[k,a[k]??null]))}inv.unshift({...op,v})}
    if(op.t==='r'){const a=R.get(op.id);inv.unshift({...op,v:!a?null:op.v===null?{...a}:Object.fromEntries(Object.keys(op.v).map(k=>[k,a[k]??null]))})}
  }
  if(!sansHistorique&&inv.length){passe.push({ops,inv,libelle});if(passe.length>200)passe.shift();futur=[]}
  fileAttente.push(...ops);garderFile();recalculer();surChange();envoyer();
  return true;
}
function annuler(){const h=passe.pop();if(!h)return;if(faire(h.inv,'',true)){futur.push(h);surMessage('Annulé : '+h.libelle)}else passe.push(h)}
function retablir(){const h=futur.pop();if(!h)return;if(faire(h.ops,'',true)){passe.push(h);surMessage('Rétabli : '+h.libelle)}else futur.push(h)}

/* ---------- Envoi : rien ne se perd, tout repart tout seul ---------- */
let actif=false, reveil=null, fileReprise=false;
const CLE_FILE='planete-asiat-file';
const etat=s=>{if(sauvegarde!==s){sauvegarde=s;surChange('etat')}};
const enAttente=()=>fileAttente.length+(enCours?enCours.length:0);
// Attente que le retour du réseau ou de l'onglet peut écourter
const dormir=ms=>new Promise(r=>{const f=()=>{clearTimeout(t);if(reveil===f)reveil=null;r()},t=setTimeout(f,ms);reveil=f});
// Les modifications pas encore parties sont gardées sur l'appareil : elles survivent à un rechargement
function garderFile(){try{const l=[...(enCours||[]),...fileAttente];l.length?localStorage.setItem(CLE_FILE,JSON.stringify({t:Date.now(),l})):localStorage.removeItem(CLE_FILE)}catch(e){}}
function renvoyerFile(){
  if(fileReprise)return;fileReprise=true;
  try{const g=JSON.parse(localStorage.getItem(CLE_FILE)||'null');if(!g)return;
    if(Date.now()-g.t<36e5&&Array.isArray(g.l)&&g.l.length&&!enAttente()&&!lecture){fileAttente.push(...g.l);recalculer();surMessage(`${pl(g.l.length,'modification')} en attente ${g.l.length>1?'ont été renvoyées':'a été renvoyée'}.`);envoyer()}else localStorage.removeItem(CLE_FILE)}catch(e){}
}
async function ecrire(op){
  if(op.t==='p'){const d=base.doc('plans/'+op.ev),la=op.ev===ev&&planExiste||(await d.get()).exists;if(la)await d.update({o:op.v});else await d.set({v:2,o:op.v});return}
  const d=base.doc((op.t==='e'?'evenements':colR(op.ev))+'/'+op.id);
  if(op.v===null){try{await d.delete()}catch(e){if(e?.code!=='not_found')throw e}return}
  const la=op.t==='r'&&op.ev===ev?srv.R.has(op.id):(await d.get()).exists;
  if(la)await d.update(op.v);else if(op.t!=='r'||'nom' in op.v)await d.set(op.v); // retouche d'une réservation effacée ailleurs : on ne la recrée pas à moitié
}
async function envoyer(){
  if(actif)return;actif=true;let essai=0,attendu=false;
  while(fileAttente.length){
    const un=fileAttente.shift();enCours=[un];
    if(un.t==='p')while(fileAttente[0]?.t==='p'&&fileAttente[0].ev===un.ev){const s=fileAttente.shift();enCours=[{...un,v:fondre(enCours[0].v,s.v)}]} // un seul envoi par rafale
    if(sauvegarde!=='attente')etat('envoi');
    const op=enCours[0],lent=setTimeout(()=>{attendu=true;etat('attente')},6000); // pas de réponse : le réseau manque sûrement
    try{await ecrire(op);clearTimeout(lent);appliquer(srv,op);if(op.t==='p'&&op.ev===ev)planExiste=true;enCours=null;essai=0;recalculer();garderFile();if(sauvegarde==='attente')etat('envoi')}
    catch(e){
      clearTimeout(lent);const c=e?.code;
      if(c==='invalid_argument'||c==='quota_exceeded'){ // refus définitif : pas le droit d'écrire, ou plus de place
        fileAttente=[];enCours=null;passe=[];futur=[];recalculer();garderFile();actif=false;
        if(c==='invalid_argument'){lecture=true;etat('lecture');surMessage('Modification refusée : il faut être invité comme éditeur sur cette page.')}
        else{etat('ok');surMessage('Espace de stockage plein : rien n’a été enregistré.')}
        surChange();return;
      }
      const passager=!c||c==='unavailable'||c==='resource_exhausted';
      if(passager||++essai<3){fileAttente.unshift(...enCours);enCours=null;garderFile();attendu=true;etat('attente');await dormir(passager?4000:1500);continue}
      // refus répété d'une seule modification : on l'écarte et on continue avec les suivantes
      enCours=null;essai=0;passe=[];futur=[];recalculer();garderFile();surMessage('Une modification n’a pas pu être enregistrée. Vérifie la dernière fiche modifiée.');surChange();
    }
  }
  actif=false;etat(sansEcoute?'reconnexion':'ok');if(attendu)surMessage('Connexion rétablie, tout est enregistré.');
}

/* ---------- Écoute en direct, relancée toute seule après une coupure ---------- */
let abo=0, essais=0, minuteurAbo=null, cacheDepuis=0, sansEcoute=false;
function ecouter(){
  desabonner.forEach(f=>{try{f()}catch(e){}});clearTimeout(minuteurAbo);const id=ev,n=++abo;let tombe=false;
  const ko=()=>{if(n!==abo||tombe)return;tombe=sansEcoute=true;essais++;if(!actif)etat('reconnexion');minuteurAbo=setTimeout(ecouter,Math.min(30000,1500*2**Math.min(essais-1,5)))};
  const vu=(k,s)=>{
    if(n!==abo)return;
    if(!s.metadata.fromCache){frais.add(k);sansEcoute=false;if(essais&&pret()){essais=0;surMessage('Connexion rétablie.')}if(pret()){if(sauvegarde==='chargement'||sauvegarde==='reconnexion')etat(actif?'envoi':'ok');renvoyerFile()}}
    recalculer();surChange();
  };
  desabonner=[
    base.collection(colR(id)).limit(1000).onSnapshot(s=>{if(n!==abo)return;srv.R=new Map(s.docs.map(d=>[d.id,d.data()]));vu('r',s)},ko),
    base.doc('plans/'+id).onSnapshot(s=>{if(n!==abo)return;srv.P=(s.exists&&s.data().o)||{};planExiste=s.exists;vu('p',s)},ko),
    base.collection('evenements').onSnapshot(s=>{if(n!==abo)return;srv.E=new Map(s.docs.map(d=>[d.id,d.data()]));recalculer();surChange()},ko)];
}
function ouvrir(id){
  ev=id;frais=new Set;planExiste=false;srv={R:new Map,P:{},E:srv.E};passe=[];futur=[];recalculer();
  try{localStorage.setItem('evenement',id)}catch(e){}
  if(sauvegarde==='ok')etat('chargement');
  ecouter();surChange('evenement');
}
async function demarrer(){
  base=await window.claude?.use?.('db')??null;
  if(!base){ // hors de claude.ai (page GitHub) : on montre la dernière copie du plan, sans les réservations
    try{srv.P=await(await fetch('js/apercu.json')).json()}catch(e){}
    recalculer();etat('absente');return surChange()}
  let id=DEFAUT.id;try{id=localStorage.getItem('evenement')||id}catch(e){}
  ouvrir(id);
  setTimeout(()=>{if(!pret()&&sauvegarde==='chargement')surMessage('Les données tardent à arriver. Vérifie la connexion, la page réessaie toute seule.')},10000);
}
// Retour du réseau ou de l'onglet (téléphone sorti de veille) : on renvoie tout de suite et on se rebranche
addEventListener('online',()=>{reveil?.();if(base&&sansEcoute){essais=Math.min(essais,1);ecouter()}surChange('etat')});
addEventListener('offline',()=>surChange('etat'));
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){cacheDepuis=Date.now();return}
  reveil?.();if(base&&(sansEcoute||cacheDepuis&&Date.now()-cacheDepuis>60000))ecouter();
});
addEventListener('beforeunload',e=>{if(enCours||fileAttente.length)e.preventDefault()});

/* ---------- Calculs de salle ---------- */
const cleNum=n=>{const m=/^(\d*)(.*)$/.exec(String(n??''));return(m[1]||'99999').padStart(5,'0')+m[2]};
const parNum=(a,b)=>cleNum(a.num)<cleNum(b.num)?-1:cleNum(a.num)>cleNum(b.num)?1:0;
const pl=(n,m,p)=>`${n} ${n>1?(p||m+'s'):m}`;
/* Particularités d'une réservation, dans l'ordre d'affichage */
const TAGS={anniv:'Anniversaire',allergie:'Allergie',bebe:'Chaise bébé',vege:'Végétarien',pmr:'Fauteuil roulant',habitue:'Habitué'};
const etiquettes=r=>Object.keys(TAGS).filter(k=>Array.isArray(r.tags)&&r.tags.includes(k)).map(k=>TAGS[k]);
/* Moyen de paiement de la caution */
const PAIES={especes:'Espèces',cheque:'Chèque',mixte:'Espèces et chèque',carte:'Carte bancaire'};
const euros=n=>(+n||0).toLocaleString('fr-FR',{minimumFractionDigits:Number.isInteger(+n||0)?0:2,maximumFractionDigits:2})+' €';
// Les noms sont enregistrés en capitales ; à l'écran on les lit mieux en « Vasseur » qu'en « VASSEUR »
const titre=s=>String(s??'').toLocaleLowerCase('fr').replace(/(^|[\s'’-])(\p{L})/gu,(_,a,b)=>a+b.toLocaleUpperCase('fr'));
const complet=r=>[titre(r.nom),r.prenom].filter(Boolean).join(' ');
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const lies=(a,b)=>a.id===b.id||!!a.avec&&a.avec===b.avec;
const nomsDe=r=>[r,...(r.amis||[])].map(x=>titre(x.nom)).join(' et ');
/* Une table de 4 (banquette ou chaises) peut servir à plusieurs petites réservations de 1 ou 2 personnes, sans les lier entre elles.
   l : réservations déjà à la table, r : celle qu'on voudrait y ajouter */
const PETIT=2, besoinDe=r=>r.besoin||r.pers||0;
const groupesDe=l=>l.filter((r,i)=>l.findIndex(x=>lies(x,r))===i);
const resteA=(t,l)=>t.s-groupesDe(l).reduce((a,r)=>a+besoinDe(r),0);
const partage=(t,l,r)=>!!t&&t.s===4&&!t.g&&l.every(x=>besoinDe(x)<=PETIT&&(x.tables||[]).every(i=>i===t.id))&&(!r||besoinDe(r)<=PETIT)&&resteA(t,l)>=(r?besoinDe(r):0);
/* Partage des tables entre réservations mises ensemble : une chacune si possible, le reste à qui manque de places.
   S'il y a moins de tables que de groupes, la première les porte toutes et les noms s'affichent ensemble. */
function repartir(membres,ids,S){
  const m=new Map(membres.map(r=>[r.id,[]]));if(ids.length<membres.length){m.set(membres[0].id,[...ids]);return m}
  const s=i=>S.parId.get(i).s,manque=r=>r.pers-m.get(r.id).reduce((a,i)=>a+s(i),0),reste=[...ids].sort((a,b)=>s(b)-s(a));
  [...membres].sort((a,b)=>b.pers-a.pers).forEach(r=>m.get(r.id).push(reste.shift()));
  for(const i of reste)m.get([...membres].sort((a,b)=>manque(b)-manque(a))[0].id).push(i);
  return m;
}
const opsTables=(membres,ids,S)=>[...repartir(membres,ids,S)].map(([id,tables])=>({t:'r',id,v:{tables}}));
/* Met des réservations dans le même groupe ; renvoie [identifiant du groupe, opérations] */
function opsLier(L){const l=[...new Set(L.flatMap(r=>[r,...r.amis]))],g=l.find(r=>r.avec&&r.amis.length)?.avec||nouvelId();return[g,l.filter(r=>r.avec!==g).map(r=>({t:'r',id:r.id,v:{avec:g}}))]}
/* Une réservation s'en va : ses tables restent à ceux avec qui elle était */
const opsDepart=r=>r.amis.length&&r.propres.length?[{t:'r',id:r.amis[0].id,v:{tables:[...r.amis[0].propres,...r.propres]}}]:[];
function salle(tmp){
  const O=objets().map(o=>tmp?.has(o.id)?{...o,...tmp.get(o.id)}:o),T=O.filter(o=>o.k==='table'),parId=new Map(T.map(t=>[t.id,t])),sur=new Map(T.map(t=>[t.id,[]]));
  const L=reservations().sort((a,b)=>(a.prio||9999)-(b.prio||9999));
  /* Réservations mises ensemble (même « avec ») : chacune garde son nom et ses tables à elle (propres) ; le groupe profite de toutes (tables) */
  const parG=new Map;for(const r of L){r.propres=r.tables=r.statut==='annulee'?[]:r.tables.filter(i=>parId.has(i));if(r.avec&&r.statut!=='annulee')parG.set(r.avec,[...(parG.get(r.avec)||[]),r])}
  for(const r of L){const G=r.statut!=='annulee'&&parG.get(r.avec)||[r];r.amis=G.filter(x=>x!==r);r.tables=[...new Set(G.flatMap(x=>x.propres))];r.besoin=G.reduce((a,x)=>a+x.pers,0);r.places=r.tables.reduce((a,i)=>a+parId.get(i).s,0);r.tables.forEach(i=>sur.get(i).push(r))}
  // Nom écrit sur chaque table : celui de son groupe si chacun a la sienne, sinon tous les noms
  const affiche=new Map(T.map(t=>{const l=sur.get(t.id),a=l.filter(r=>r.propres.includes(t.id));return[t.id,a.length&&l.every(r=>r.propres.length)?a:l]}));
  const actives=L.filter(r=>r.statut!=='annulee'),alertes=[],enAlerte=new Set;
  for(const t of T)if(sur.get(t.id).some(r=>!lies(r,sur.get(t.id)[0]))&&!partage(t,sur.get(t.id))){enAlerte.add(t.id);alertes.push({id:t.id,b:sur.get(t.id).find(r=>!lies(r,sur.get(t.id)[0])).id,txt:`Table ${t.num} attribuée deux fois : ${sur.get(t.id).map(r=>titre(r.nom)).join(' et ')}`})}
  for(const r of actives)if(r.tables.length&&r.places<r.besoin&&!r.amis.some(x=>L.indexOf(x)<L.indexOf(r))){r.tables.forEach(i=>enAlerte.add(i));alertes.push({b:r.id,txt:`${nomsDe(r)}, table ${nums(r.tables,parId)} : ${r.places} places pour ${r.besoin}, il manque ${pl(r.besoin-r.places,'chaise')}`})}
  const cap=T.reduce((a,t)=>a+t.s,0),libres=T.filter(t=>!sur.get(t.id).length),couverts=actives.reduce((a,r)=>a+r.pers,0),aPlacer=actives.filter(r=>!r.tables.length);
  const occ=T.filter(t=>sur.get(t.id).length).reduce((a,t)=>a+t.s,0);
  return{O,T,parId,sur,affiche,L,actives,alertes,enAlerte,cap,libres,couverts,aPlacer,occ,placesLibres:cap-occ,assis:actives.filter(r=>r.tables.length).reduce((a,r)=>a+r.pers,0),arrives:actives.filter(r=>r.arrive)};
}
const nums=(ids,parId)=>ids.map(i=>parId.get(i)).filter(Boolean).sort(parNum).map(t=>t.num).join(' + ');
const statutDe=l=>!l.length?'libre':l.some(r=>r.statut==='attente')?'attente':l.every(r=>r.arrive)?'arrive':'reserve';
const ensemble=(id,T)=>{const t=T.find(x=>x.id===id);return t?.g?T.filter(x=>x.g===t.g).map(x=>x.id):[id]};

/* Tables conseillées : la plus juste d'abord, sinon des tables voisines à réunir */
function conseils(r,S){
  const vus=new Set,U=[],pers=r.besoin||r.pers;
  for(const t of S.T){const ids=ensemble(t.id,S.T);if(vus.has(t.id))continue;ids.forEach(i=>vus.add(i));if(ids.some(i=>S.sur.get(i).some(x=>!lies(x,r))))continue;const l=ids.map(i=>S.parId.get(i));U.push({ids,s:l.reduce((a,x)=>a+x.s,0),c:cadre(l)})}
  const seuls=U.filter(u=>u.s>=pers).sort((a,b)=>a.s-b.s).slice(0,3);
  if(pers<=PETIT){ // petites réservations : les tables de 2, puis une place à côté d'une autre à une table de 4, puis les tables de 4 vides
    const deux=U.filter(u=>u.s>=pers&&u.s<4).sort((a,b)=>a.s-b.s).slice(0,2),quatre=U.filter(u=>u.s===4&&u.ids.length===1);
    const cote=S.T.map(t=>({t,l:S.sur.get(t.id).filter(x=>!lies(x,r))})).filter(({t,l})=>l.length&&partage(t,l,{pers})).map(({t,l})=>({ids:[t.id],s:resteA(t,l),avec:groupesDe(l).map(nomsDe).join(', ')})).slice(0,2);
    const P=[...deux,...cote,...quatre.slice(0,deux.length?1:2)];if(P.length)return P}
  if(seuls.length&&seuls[0].s-pers<=4)return seuls;
  const pres=(a,b)=>Math.max(a.x1-b.x2,b.x1-a.x2,0)+Math.max(a.y1-b.y2,b.y1-a.y2,0)<=130,C=[];
  for(let i=0;i<U.length;i++)for(let j=i+1;j<U.length;j++){if(!pres(U[i].c,U[j].c))continue;const s=U[i].s+U[j].s;
    if(s>=pers)C.push({ids:[...U[i].ids,...U[j].ids],s});else for(let k=0;k<U.length;k++)if(k!==i&&k!==j&&(k>j||!pres(U[k].c,U[i].c))&&(pres(U[k].c,U[j].c)||pres(U[k].c,U[i].c))&&s+U[k].s>=pers)C.push({ids:[...U[i].ids,...U[j].ids,...U[k].ids],s:s+U[k].s,trois:1})}
  const cles=new Set;
  return[...C.sort((a,b)=>(a.s+(a.trois?3:0))-(b.s+(b.trois?3:0))).filter(c=>{const k=[...c.ids].sort().join();return!cles.has(k)&&cles.add(k)}).slice(0,3),...seuls].slice(0,4);
}
function lireTables(txt,T){
  const ids=[],non=[];for(const x of String(txt).toUpperCase().replace(/TABLES?/g,'').split(/[\s,;+/&]+/).filter(Boolean)){const t=T.find(t=>String(t.num).toUpperCase()===x);t?ensemble(t.id,T).forEach(i=>ids.includes(i)||ids.push(i)):non.push(x)}return{ids,non};
}
