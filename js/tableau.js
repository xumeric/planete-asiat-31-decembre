/* Vues « Tableau » (saisie directe, façon Excel) et « Cartes » (une carte par réservation).
   Chargé avant app.js : ici, seulement des définitions ; brancherFeuille() est appelée par app.js. */
let page='plan', filtreF='tous', triF={k:'prio',s:1}, carteId=null;
const PAGES=['plan','tableau','cartes'];
const heureFr=h=>{const m=/^(\d{1,2}):(\d{2})$/.exec(h||'');return m?`${+m[1]}h${m[2]==='00'?'':m[2]}`:h||''};
const lireHeure=t=>{const s=t.trim().toLowerCase();if(!s)return'';const m=/^(\d{1,2})\s*(?:[h:.]\s*(\d{2})?|(\d{2}))?$/.exec(s);if(!m||+m[1]>23||+(m[2]||m[3]||0)>59)return null;return`${m[1].padStart(2,'0')}:${m[2]||m[3]||'00'}`};
const lireMontant=t=>{const s=t.replace(/[€\s]/g,'').replace(',','.');if(!s)return 0;return/^\d+(\.\d+)?$/.test(s)&&+s<=100000?Math.round(+s*100)/100:null};
const etatDe=r=>r.statut==='annulee'?'annulee':r.arrive?'arrive':r.statut==='attente'?'attente':'ok';
const ETATS_R={ok:'Réservée',attente:'À confirmer',arrive:'Arrivé',annulee:'Annulée'};
const VERS_ETAT={ok:{statut:'ok',arrive:false},attente:{statut:'attente',arrive:false},arrive:{statut:'ok',arrive:true},annulee:{statut:'annulee',arrive:false,tables:[]}};
const optionsDe=(o,v)=>Object.entries(o).map(([k,n])=>`<option value="${k}"${k===v?' selected':''}>${n}</option>`).join('');

/* Colonnes : clé, titre, valeur affichée, lecture de la saisie ({champs} ou {err}), attributs */
const COLS=[
  ['nom','Nom',r=>titre(r.nom),t=>t?{nom:t.toUpperCase()}:{err:'Il faut un nom.'},'maxlength="40"'],
  ['prenom','Prénom',r=>r.prenom||'',t=>({prenom:t}),'maxlength="40"'],
  ['pers','Pers.',r=>String(r.pers||''),t=>/^\d{1,3}$/.test(t)&&+t>=1&&+t<=300?{pers:+t}:{err:'Nombre de personnes entre 1 et 300.'},'inputmode="numeric" maxlength="3"'],
  ['tel','Téléphone',r=>r.tel||'',t=>({tel:/^\d{10}$/.test(t)?t.replace(/(..)(?=.)/g,'$1 '):t,telv:false}),'inputmode="tel" maxlength="24"'],
  ['heure','Heure',r=>heureFr(r.heure),t=>{const h=lireHeure(t);return h===null?{err:'Écris l’heure comme 19h30 ou 20h.'}:{heure:h}},'maxlength="5"'],
  ['table','Table',(r,S)=>r.statut==='annulee'?'':nums(r.tables,S.parId),null,'maxlength="60"'],
  ['acompte','Caution',r=>r.acompte?euros(r.acompte):'',t=>{const m=lireMontant(t);return m===null?{err:'Montant incorrect.'}:{acompte:m}},'inputmode="decimal" maxlength="12"'],
  ['paie','Payée en',r=>r.paie||'',t=>({paie:t}),()=>PAIES],
  ['etat','Statut',r=>etatDe(r),t=>({...VERS_ETAT[t]}),()=>ETATS_R],
  ['note','Remarque',r=>r.note||'',t=>({note:t}),'maxlength="300"']];
const COL=Object.fromEntries(COLS.map(c=>[c[0],c]));
const TRIS={prio:r=>r.prio||9999,nom:r=>norm(r.nom),prenom:r=>norm(r.prenom),pers:r=>r.pers,tel:r=>r.tel||'zz',heure:r=>r.heure||'99',table:(r,S)=>r.tables.length?cleNum(nums(r.tables,S.parId)):'zz',acompte:r=>r.acompte,paie:r=>r.paie||'zz',etat:r=>Object.keys(ETATS_R).indexOf(etatDe(r)),note:r=>norm(r.note)||'zz'};
const cellule0=([k,titre,,,x],prefixe,qui)=>typeof x==='function'
  ?`<select data-k="${k}" id="${prefixe}-${k}" aria-label="${esc(titre+qui)}">${k==='paie'?'<option value=""></option>':''}${optionsDe(x())}</select>`
  :`<input data-k="${k}" id="${prefixe}-${k}" aria-label="${esc(titre+qui)}" autocomplete="off" ${x}>`;

function lignesF(S){
  const f=recherche?()=>true:FILTRES.find(x=>x[0]===filtreF)[2],v=TRIS[triF.k];
  return S.L.filter(r=>f(r)&&correspond(r,S)).sort((a,b)=>{const x=v(a,S),y=v(b,S);return(x<y?-1:x>y?1:0)*triF.s||(a.prio||9999)-(b.prio||9999)});
}
const ligneF=r=>`<tr data-r="${esc(r.id)}"><td class="n"><button type="button" data-carte="${esc(r.id)}" title="Ouvrir la carte" aria-label="Carte de ${esc(complet(r))}"></button></td>${COLS.map(c=>`<td class="c-${c[0]}">${cellule0(c,'l-'+esc(r.id),' de '+complet(r))}</td>`).join('')}</tr>`;
/* Met à jour une ligne sans jamais toucher à la case en cours de saisie */
function majLigne(tr,r,S){
  tr.className='s-'+etatDe(r)+(r.telv&&r.tel?' telv':'')+(r.tables.length&&r.places<r.besoin?' serre':'')+(r.amis.length?' lie':'');const cn=tr.querySelector('.c-nom');r.amis.length?cn.dataset.avec='avec '+r.amis.map(x=>titre(x.nom)).join(', '):delete cn.dataset.avec;
  tr.querySelector('[data-carte]').textContent=r.prio||'–';
  tr.querySelectorAll('[data-k]').forEach(el=>{if(el===document.activeElement)return;const v=COL[el.dataset.k][2](r,S);if(el.value!==v)el.value=v;if(el.dataset.k==='note'||el.dataset.k==='tel')el.title=el.dataset.k==='tel'&&r.telv?'Numéro à vérifier':v});
}
function peindreFeuille(S){
  if(carteId)peindreCarte(S);
  if(page==='plan')return;
  document.getElementById('filtres-f').innerHTML=[FILTRES.find(f=>f[0]==='tous'),...FILTRES.filter(f=>f[0]!=='tous')].map(([k,n,f,o])=>{const c=S.L.filter(f).length;return filtreF===k||!o||c&&(k!=='attendus'||S.arrives.length)?`<button type="button" data-ff="${k}" aria-pressed="${filtreF===k}">${n} <b>${c}</b></button>`:''}).join('');
  const l=lignesF(S),vide=l.length?'':!pret()?(sauvegarde==='absente'?'Ouvre cette page dans claude.ai avec ton compte pour voir les réservations.':'Chargement des réservations…'):recherche?'Aucun résultat.':'Rien à afficher ici.';
  if(page==='cartes'){const g=document.getElementById('cartes'),b=document.activeElement?.closest?.('#cartes [data-b]'),cle=b&&[b.closest('[data-r]').dataset.r,b.dataset.b];
    g.innerHTML=l.map(r=>billet(r,S)).join('')||`<p class="mut">${vide}</p>`;
    if(cle)[...g.querySelectorAll('[data-b]')].find(x=>x.dataset.b===cle[1]&&x.closest('[data-r]').dataset.r===cle[0])?.focus({preventScroll:true});
  }else{
    const T=document.getElementById('corps-f'),lignes=[...T.querySelectorAll('tr[data-r]')],dedans=T.contains(document.activeElement);
    // Pendant la saisie, les lignes ne bougent pas : tri et filtre se refont en sortant du tableau
    if(!dedans&&(lignes.map(t=>t.dataset.r).join()!==l.map(r=>r.id).join()||!l.length))T.innerHTML=l.map(ligneF).join('')||`<tr class="vide"><td colspan="${COLS.length+1}">${vide}</td></tr>`;
    const parId=new Map(S.L.map(r=>[r.id,r]));
    T.querySelectorAll('tr[data-r]').forEach(tr=>{const r=parId.get(tr.dataset.r);r?majLigne(tr,r,S):tr.remove()});
    document.querySelectorAll('#table-f th[data-t]').forEach(t=>t.setAttribute('aria-sort',triF.k===t.dataset.t?(triF.s>0?'ascending':'descending'):'none'));
  }
  const a=l.filter(r=>r.statut!=='annulee');
  document.getElementById('total-f').innerHTML=pret()?`<b>${a.length}</b> ${a.length>1?'groupes':'groupe'} <b>${a.reduce((x,r)=>x+r.pers,0)}</b> personnes <b>${euros(a.reduce((x,r)=>x+r.acompte,0))}</b> de cautions`:'';
}

/* Enregistre une case. Renvoie faux si la saisie est refusée */
function saisir(id,k,txt){
  const S=salle(),r=S.L.find(x=>x.id===id);if(!r)return false;const t=txt.trim();
  if(t===COL[k][2](r,S))return true;
  if(k==='table'){
    if(r.statut==='annulee'){surMessage('Réservation annulée : rétablis-la avant de lui donner une table.');return false}
    const{ids,non}=lireTables(t,S.T);if(non.length){surMessage(`Table ${non.join(', ')} introuvable sur le plan.`);return false}
    return attribuer(id,ids);
  }
  const v=COL[k][3](t);if(v.err){surMessage(v.err);return false}
  if(k==='pers'&&r.enf>v.pers)v.enf=v.pers;
  const ok=faire([{t:'r',id,v},...(k==='etat'&&t==='annulee'?opsDepart(r):[])],`${titre(r.nom)} modifié`);
  if(ok&&k==='etat'&&t==='annulee')surMessage(`${titre(r.nom)} annulé${r.amis.length?'':', table libérée'}.`,['Annuler',annuler]);
  return ok;
}
/* La case affiche-t-elle ce qui est enregistré ? remettre=true : la remet à jour, même en cours d'édition */
function caseIntacte(el,remettre){
  const S=salle(),r=S.L.find(x=>x.id===el.closest('tr')?.dataset.r),k=el.dataset.k;if(!r||!k)return false;const v=COL[k][2](r,S);
  if(remettre&&el.value!==v){el.value=v;if(el.tagName==='INPUT')el.select()}return el.value===v;
}
function ajouterLigne(ensemble){
  const d=i=>document.getElementById('n-'+i),S=salle(),v={};let plus=[];const ko=(k,m)=>{surMessage(m);d(k).focus()};
  for(const[k,,,lire]of COLS){const t=d(k).value.trim();
    if(k==='table'){const{ids,non}=lireTables(t,S.T);if(non.length)return ko(k,`Table ${non.join(', ')} introuvable sur le plan.`);const p=[...new Set(ids.flatMap(i=>S.sur.get(i)))];if(p.length&&ids.length===1&&ensemble!==true&&partage(S.parId.get(ids[0]),p,{pers:v.pers})){v.tables=ids;continue}if(p.length&&ensemble!==true){d(k).focus();return surMessage(`Table déjà attribuée à ${titre(p[0].nom)}.`,['Les mettre ensemble',()=>ajouterLigne(true)])}v.tables=ids.filter(i=>!S.sur.get(i).length);if(p.length){const[g,l]=opsLier(p);v.avec=g;plus=l}continue}
    const x=lire(t);if(x.err)return ko(k,x.err);Object.assign(v,x)}
  if(v.statut==='annulee'){v.tables=[];delete v.avec;plus=[]}
  const id=nouvelId();v.prio=Math.max(0,...S.L.map(r=>r.prio))+1;v.cree=Date.now();
  if(!faire([{t:'r',id,v},...plus],`${titre(v.nom)} ajouté`))return;
  viderLigne();if(filtreF!=='tous'){filtreF='tous'}recherche='';document.getElementById('q').value=document.getElementById('q-f').value='';
  rendre();surMessage(`${titre(v.nom)} ajouté, n° ${v.prio}.`,['Annuler',annuler]);montrerLigne(id);d('nom').focus({preventScroll:true});
}
const viderLigne=()=>COLS.forEach(([k])=>document.getElementById('n-'+k).value=k==='etat'?'ok':'');
function montrerLigne(id){const e=[...document.querySelectorAll('#corps-f [data-r],#cartes [data-r]')].find(x=>x.dataset.r===id);if(!e)return;e.scrollIntoView({block:'center'});e.classList.add('neuf');setTimeout(()=>e.classList.remove('neuf'),1800)}

/* ---------- Carte de réservation ---------- */
function billet(r,S,grand){
  const e=etatDe(r),b=(k,t,c='')=>`<button type="button" data-b="${k}" class="${c}">${t}</button>`,ann=e==='annulee';
  return`<article class="billet s-${e}" data-r="${esc(r.id)}">
  <header><span>N° ${r.prio||'–'}</span><b>${ETATS_R[e]}</b></header>
  <h3>${esc(titre(r.nom))}${r.prenom?` <span>${esc(r.prenom)}</span>`:''}</h3>
  <div class="cle"><div><small>Personnes</small><b>${r.pers}</b></div><div><small>Heure</small><b>${esc(heureFr(r.heure))||'–'}</b></div><div><small>Table</small><b class="${r.tables.length||ann?'':'vid'}">${esc(nums(r.tables,S.parId))||(ann?'–':'À placer')}</b></div></div>
  <dl>${r.amis.length?`<dt>Ensemble avec</dt><dd>${esc(r.amis.map(x=>`${complet(x)} (${x.pers})`).join(', '))}</dd>`:''}<dt>Téléphone</dt><dd>${r.tel?r.telv?`<em title="À vérifier">${esc(r.tel)}</em>`:esc(r.tel):'Aucun'}</dd>${r.acompte?`<dt>Caution</dt><dd>${euros(r.acompte)}${PAIES[r.paie]?', '+PAIES[r.paie].toLowerCase():''}</dd>`:''}${r.enf?`<dt>Enfants</dt><dd>${r.enf}</dd>`:''}${etiquettes(r).length?`<dt>À prévoir</dt><dd>${etiquettes(r).join(', ')}</dd>`:''}${r.note?`<dt>Remarque</dt><dd>${esc(r.note)}</dd>`:''}</dl>
  <footer>${ann?b('retablir','Rétablir','p'):b('arrive',e==='arrive'?'Pas arrivé':'Arrivé',grand?'p':'')+b('placer',r.tables.length?'Changer':'Placer')}${b('modifier','Modifier')}${grand&&!ann&&r.telv?b('telok','Téléphone vérifié'):''}${grand&&!ann?b('avec','Mettre avec un autre')+(r.amis.length?b('delier','Ne plus les mettre ensemble'):''):''}${grand&&!ann?b('annuler','Annuler la réservation','d'):''}</footer></article>`;
}
function peindreCarte(S=salle()){
  const r=S.L.find(x=>x.id===carteId),d=document.getElementById('carte-dlg');if(!r)return d.close();
  const f=document.activeElement?.closest?.('#carte-in [data-b]')?.dataset.b;
  document.getElementById('carte-in').innerHTML=billet(r,S,true);if(f)d.querySelector(`[data-b="${f}"]`)?.focus();
  const l=lignesF(S),i=l.findIndex(x=>x.id===carteId);document.getElementById('c-av').disabled=i<=0;document.getElementById('c-ap').disabled=i<0||i>=l.length-1;
}
function ouvrirCarte(id){carteId=id;document.activeElement?.blur?.();peindreCarte();const d=document.getElementById('carte-dlg');if(carteId&&!d.open)d.showModal()}
function actionCarte(id,a){
  const r=R.get(id),d=document.getElementById('carte-dlg');if(!r)return;
  if(a==='arrive')return faire([{t:'r',id,v:{arrive:!r.arrive,...(r.arrive?{}:{statut:'ok'})}}],`${titre(r.nom)} ${r.arrive?'non arrivé':'arrivé'}`);
  if(a==='avec')return choisirAvec(id);if(a==='delier')return delier(id);
  if(a==='telok')return faire([{t:'r',id,v:{telv:false}}],`Téléphone de ${titre(r.nom)} vérifié`);
  if(a==='retablir')return faire([{t:'r',id,v:{statut:'ok'}}],`${titre(r.nom)} rétabli`);
  if(a==='annuler'){d.close();return saisir(id,'etat','annulee')}
  d.close();if(a==='modifier')return fiche(id);if(a==='placer'){allerA('plan');choisirR(id,true)}
}
function allerA(p,sansHash){
  if(!PAGES.includes(p))return;const f=document.getElementById('fiche');if(f.open)f.close();
  page=p;mode='service';outil='select';selR=null;choix=null;sel=[];vue='plan';
  try{localStorage.setItem('page',p)}catch(e){}
  if(!sansHash)try{history.replaceState(null,'','#'+p)}catch(e){}
  rendre(true);
}

function brancherFeuille(){
  const g=i=>document.getElementById(i);
  g('tete-f').innerHTML=`<tr><th class="n" data-t="prio"><button type="button">N°</button></th>${COLS.map(([k,t])=>`<th class="c-${k}" data-t="${k}"><button type="button">${t}</button></th>`).join('')}</tr>`;
  g('pied-f').innerHTML=`<tr><td class="n"><button type="button" id="n-ok" title="Ajouter cette ligne" aria-label="Ajouter cette ligne">+</button></td>${COLS.map(c=>`<td class="c-${c[0]}">${cellule0(c,'n',', nouvelle réservation')}</td>`).join('')}</tr>`;
  g('n-nom').placeholder='Nouveau nom…';g('n-pers').placeholder='0';viderLigne();
  const T=g('table-f'),corps=g('corps-f');
  g('tete-f').addEventListener('click',e=>{const k=e.target.closest('th')?.dataset.t;if(!k)return;triF={k,s:triF.k===k?-triF.s:1};rendre()});
  g('filtres-f').addEventListener('click',e=>{const f=e.target.closest('button')?.dataset.ff;if(f){filtreF=f;rendre()}});
  g('q-f').addEventListener('input',e=>{recherche=e.target.value.trim();g('q').value=e.target.value;rendre()});
  g('b-ajout-f').onclick=()=>fiche(null);g('n-ok').onclick=()=>ajouterLigne();
  corps.addEventListener('click',e=>{const c=e.target.closest('[data-carte]');if(c)ouvrirCarte(c.dataset.carte)});
  corps.addEventListener('change',e=>{const k=e.target.dataset.k;if(k)saisir(e.target.closest('tr').dataset.r,k,e.target.value)});
  T.addEventListener('focusin',e=>{if(e.target.tagName==='INPUT')e.target.select()});
  T.addEventListener('focusout',()=>setTimeout(()=>{if(!geste)peindreFeuille(salle())}));
  // Listes « Payée en » et « Statut » : le navigateur ne sait pas les copier, on le fait pour lui
  const listeActive=()=>{const el=document.activeElement;return el?.tagName==='SELECT'&&T.contains(el)?el:null};
  document.addEventListener('copy',e=>{const el=listeActive();if(!el)return;e.preventDefault();e.clipboardData.setData('text/plain',el.selectedOptions[0]?.textContent||'')});
  document.addEventListener('paste',e=>{const el=listeActive();if(!el)return;e.preventDefault();const t=norm(e.clipboardData.getData('text/plain')),o=[...el.options].find(o=>norm(o.textContent)===t);
    if(!o)return surMessage('Ce texte ne correspond à aucun choix de la liste.');if(el.value!==o.value){el.value=o.value;el.dispatchEvent(new Event('change',{bubbles:true}))}});
  // Clavier façon tableur : Entrée et flèches passent d'une ligne à l'autre, Échap annule la saisie
  T.addEventListener('keydown',e=>{
    const el=e.target,k=el.dataset.k;if(!k||e.isComposing)return;const tr=el.closest('tr'),pied=!!tr.closest('tfoot');
    if(e.key==='Enter'&&pied){e.preventDefault();return ajouterLigne()}
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(!pied){const S=salle(),r=S.L.find(x=>x.id===tr.dataset.r);if(r)el.value=COL[k][2](r,S)}return el.blur()}
    const bas=e.key==='Enter'?!e.shiftKey:e.key==='ArrowDown',haut=e.key==='Enter'?e.shiftKey:e.key==='ArrowUp';
    if(!bas&&!haut||el.tagName==='SELECT'&&e.key!=='Enter')return;e.preventDefault();
    const l=[...corps.querySelectorAll('tr[data-r]')],i=pied?l.length:l.indexOf(tr),c=bas?(i+1<l.length?l[i+1]:pied?null:g('pied-f').firstElementChild):l[i-1];
    c?c.querySelector(`[data-k="${k}"]`).focus():el.blur();
  });
  g('cartes').addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(b)actionCarte(b.closest('[data-r]').dataset.r,b.dataset.b)});
  g('carte-in').addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(b)actionCarte(carteId,b.dataset.b)});
  const pas=n=>{const l=lignesF(salle()),i=l.findIndex(x=>x.id===carteId),r=l[i+n];if(i>=0&&r){carteId=r.id;peindreCarte()}};
  g('c-av').onclick=()=>pas(-1);g('c-ap').onclick=()=>pas(1);
  g('carte-dlg').addEventListener('close',()=>carteId=null);
  g('carte-dlg').addEventListener('click',e=>{if(e.target===g('carte-dlg'))e.target.close()});
  g('carte-dlg').addEventListener('keydown',e=>{if(e.key==='ArrowLeft')pas(-1);if(e.key==='ArrowRight')pas(1)});
  const h=location.hash.slice(1);let p=h;if(!PAGES.includes(p))try{p=localStorage.getItem('page')}catch(e){}if(PAGES.includes(p))page=p;
  addEventListener('hashchange',()=>{const p=location.hash.slice(1);if(PAGES.includes(p)&&p!==page)allerA(p,true)});
}
