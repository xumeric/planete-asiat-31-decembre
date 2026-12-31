/* Interface : plan interactif, réservations, propriétés */
const $=i=>document.getElementById(i);
let mode='service', outil='select', vue='plan', selR=null, sel=[], choix=null, recherche='', filtre='aplacer', tri='prio', tmp=null, reperes=[], ficheId=null, importe=null, aRafraichir=false;
let prochain='1', dernierNum=null;
let cam={x:0,y:0,k:.4}, camPrete=false, espace=false;
const compact=()=>innerWidth<900;
const ICO={
 select:'M5 3l11 7-5 1.2L8.4 16z',main:'M6 11V5.5a1.3 1.3 0 0 1 2.6 0V9 4a1.3 1.3 0 0 1 2.6 0v5-4a1.3 1.3 0 0 1 2.6 0v7c0 3-1.8 5-4.6 5-2.2 0-3.2-1-4.2-2.8L3.2 11c.9-.9 1.8-.6 2.8.8',
 multi:'M3 6V3h3M10 3h1M14 3h3v3M17 10v1M17 14v3h-3M10 17h1M6 17H3v-3M3 10v1M8 8h4v4H8z',annuler:'M7 4L3 8l4 4M3 8h9a4.5 4.5 0 0 1 0 9H8',retablir:'M13 4l4 4-4 4M17 8H8a4.5 4.5 0 0 0 0 9h4',
 plus:'M10 4v12M4 10h12',copier:'M7 7h10v10H7zM13 7V3H3v10h4',tourner:'M16 10a6 6 0 1 1-2-4.5M16 3v4h-4',poubelle:'M4 6h12M8 6V4h4v2M6 6l.7 11h6.6L14 6M9 9v5M11 9v5',
 groupe:'M7 9.5a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6zM2 16.5c0-2.8 2.2-4.5 5-4.5s5 1.7 5 4.5M13 4.2a2.8 2.8 0 0 1 0 5.1M14.5 12.3c2 .5 3.5 2 3.5 4.2',
 assembler:'M3 6h6v8H3zM11 6h6v8h-6zM9 10h2',separer:'M2 6h5v8H2zM13 6h5v8h-5zM10 3v3M10 9v2M10 14v3',
 ag:'M3 3v14M6 5h10v4H6zM6 11h6v4H6z',acx:'M10 3v14M4 5h12v4H4zM6 11h8v4H6z',ad:'M17 3v14M4 5h10v4H4zM8 11h6v4H8z',ah:'M3 3h14M5 6h4v10H5zM11 6h4v6h-4z',acy:'M3 10h14M5 4h4v12H5zM11 6h4v8h-4z',ab:'M3 17h14M5 4h4v10H5zM11 8h4v6h-4z',
 rh:'M3 3v14M17 3v14M8 6h4v8H8z',rv:'M3 3h14M3 17h14M6 8h8v4H6z',fermer:'M5 5l10 10M15 5L5 15',numero:'M8 3L6 17M14 3l-2 14M3 7.5h14M3 12.5h14',tableau:'M3 4h14v12H3zM3 8h14M3 12h14M8 4v12',export:'M10 3v9M6.5 8.5L10 12l3.5-3.5M4 13v4h12v-4',chercher:'M9 4a5 5 0 1 0 0 10A5 5 0 0 0 9 4zM13 13l4 4',points:'M4.5 10h.01M10 10h.01M15.5 10h.01',filtre:'M3 6h14M6 10h8M8.5 14h3',crayon:'M12.5 4.5l3 3L7 16l-3.6.6L4 13zM10.8 6.2l3 3',gauche:'M12 4l-6 6 6 6',cartes:'M3 4h6v5H3zM11 4h6v5h-6zM3 11h6v5H3zM11 11h6v5h-6z',plan:'M3 4h14v12H3zM9 4v5M9 12v4M9 9h3',liste:'M7 5h10M7 10h10M7 15h10M3.5 5h.01M3.5 10h.01M3.5 15h.01',agrandir:'M4 8V4h4M16 8V4h-4M4 12v4h4M16 12v4h-4'};
const ico=n=>`<svg class="i" viewBox="0 0 20 20" aria-hidden="true"><path d="${ICO[n]}"/></svg>`;
document.querySelectorAll('[data-i]').forEach(b=>b.insertAdjacentHTML('afterbegin',ico(b.dataset.i)));

/* ---------- Plan ---------- */
function contenu(S,{image}={}){
  const r=!image&&selR?S.L.find(x=>x.id===selR):null,chev=mode==='plan'&&!image?chevauchements(S.O):new Set,q=!image&&mode==='service'?norm(recherche):'';
  const conseil=choix&&r&&!choix.length?new Set(conseils(r,S).flatMap(c=>c.ids)):!image&&ficheProp||null,parG=new Map;
  S.T.forEach(t=>t.g&&parG.set(t.g,[...(parG.get(t.g)||[]),t]));
  const deja=new Set,memes=new Set;S.actives.forEach(x=>deja.has(x.nom)?memes.add(x.nom):deja.add(x.nom)); // homonymes : on ajoute l'initiale
  const ordre={zone:0,porte:1,cloison:2,pilier:2,fenetre:2,plante:4,texte:5};
  const rang=o=>o.k==='pilier'&&o.f==='rond'?4:ordre[o.k]??3,E=S.O.filter(o=>o.k!=='table'&&o.k!=='salle').sort((a,b)=>rang(a)-rang(b)).map(o=>dessinElement(o,(chev.has(o.id)?'chev ':'')+(!image&&sel.includes(o.id)?'sel':''))).join('');
  const T=S.T.map(t=>{
    const l=S.affiche.get(t.id),cls=[statutDe(l)],n=l.reduce((a,x)=>a+x.pers,0),gros=!image&&mode==='service'&&cam.k<GROS,dispo=l.length&&partage(t,l)?resteA(t,l):0;
    if(!image){
      if(mode==='plan'){if(sel.includes(t.id)||outil==='numero'&&dernierNum===t.id)cls.push('sel');if(chev.has(t.id))cls.push('chev')}
      else if(choix){if(choix.includes(t.id))cls.push('sel');else if(conseil?.has(t.id))cls.push('conseil')}
      else if(sel.includes(t.id)||r?.tables.includes(t.id))cls.push('sel');
      else if(conseil?.has(t.id))cls.push('conseil');
      else if(q&&!l.some(x=>correspond(x,S))&&norm(t.num)!==q.replace(/^table\s*/,''))cls.push('fane');
    }
    return dessinTable(t,{cls:cls.join(' '),l1:gros&&dispo?`${t.num} · reste ${dispo}`:t.num,nom:l.map(x=>titre(x.nom)+(x.prenom&&memes.has(x.nom)?` ${x.prenom[0]}.`:'')).join(' / '),bas:l.length?dispo?`${n} sur ${t.s}`:`${n} pers.`:`${t.s} pl.`,alerte:S.enAlerte.has(t.id),voisins:t.g?parG.get(t.g).filter(x=>x!==t):[],image,assiettes:!image&&mode==='service'&&!compact(),gros,titre:`Table ${t.num}, ${pl(t.s,'place')}, ${l.length?S.sur.get(t.id).map(complet).join(', ')+', '+pl(n,'personne'):'libre'}`});
  }).join('');
  const G=[...parG.values()].filter(l=>l.length>1).map(l=>l.map(t=>`<rect class="asm" x="${-t.w/2-5}" y="${-t.h/2-5}" width="${t.w+10}" height="${t.h+10}" rx="8" transform="translate(${t.x} ${t.y}) rotate(${t.r||0})"/>`).join('')).join('');
  return E+G+T;
}
function poignees(S){
  if(mode!=='plan'||sel.length!==1||tmp?.mouvement||outil==='joindre')return'';
  const o=S.O.find(x=>x.id===sel[0]);if(!o||o.k==='salle')return'';
  const p=1/cam.k,c=(x,y,h,cur)=>`<rect class="poi" data-h="${h}" x="${x-6*p}" y="${y-6*p}" width="${12*p}" height="${12*p}" rx="${2*p}" style="cursor:${cur};stroke-width:${1.6*p}"/><circle class="poi-z" data-h="${h}" cx="${x}" cy="${y}" r="${Math.min(15,Math.max(8,Math.min(o.w,o.h)*cam.k/2.6))*p}" style="cursor:${cur}"/>`,w=o.w/2,h=o.h/2,gx=o.w*cam.k>28,gy=o.h*cam.k>28;
  return`<g transform="translate(${o.x} ${o.y}) rotate(${o.r||0})"><rect class="cad" x="${-w}" y="${-h}" width="${o.w}" height="${o.h}" style="stroke-width:${1.4*p}"/><path class="cad" d="M0 ${-h}V${-h-(o.k==='table'?36:0)-26*p}" style="stroke-width:${1.4*p}"/>${gy?c(w,0,'1,0','ew-resize')+c(-w,0,'-1,0','ew-resize'):''}${gx?c(0,h,'0,1','ns-resize'):''}${c(w,h,'1,1','nwse-resize')}<circle class="poi" data-h="r" cx="0" cy="${-h-(o.k==='table'?36:0)-26*p}" r="${7*p}" style="cursor:grab;stroke-width:${1.6*p}"/><circle class="poi-z" data-h="r" cx="0" cy="${-h-(o.k==='table'?36:0)-26*p}" r="${16*p}" style="cursor:grab"/></g>`;
}
const GROS=.62; // en dessous de ce zoom, le nom du client prend toute la table
function dessiner(S=salle(tmp?.v)){
  const s=S.O.find(o=>o.k==='salle'),f=document.activeElement?.closest?.('#plan [data-o]')?.dataset.o;
  $('monde').innerHTML=`<g class="plan">${dessinSalle(s)}${mode==='plan'?`<rect class="grille" width="${s.w}" height="${s.h}" fill="url(#g1)"/>`:''}${contenu(S)}${dessinEchelle(s)}</g>${reperes.map(([x1,y1,x2,y2])=>`<path class="rep" d="M${x1} ${y1}L${x2} ${y2}" style="stroke-width:${1.2/cam.k}"/>`).join('')}${poignees(S)}`;
  if(f)[...$('monde').querySelectorAll('[data-o]')].find(g=>g.dataset.o===f)?.focus({preventScroll:true});
  $('plan').classList.toggle('modif',mode==='plan');dessiner.gros=cam.k<GROS;cadrer();
}
function cadrer(){
  if(cam.k<GROS!==dessiner.gros&&mode==='service')return dessiner(); // les noms grossissent quand on s'éloigne
  $('monde').setAttribute('transform',`translate(${cam.x} ${cam.y}) scale(${cam.k})`);$('plan').classList.toggle('loin',cam.k<.31);$('plan').classList.toggle('moyen',cam.k<.38);
  $('z-pc').textContent=Math.round(cam.k*200)+' %';
}
function ajuster(tout){
  const b=$('plan').getBoundingClientRect(),s=objets().find(o=>o.k==='salle')||BASE[0];if(!b.width)return;const bas=compact()?0:44;
  const kl=(b.width-40)/(s.w+32),kt=Math.min(kl,(b.height-30-bas)/(s.h+60));cam.k=tout?kt:Math.min(kl,.75);
  cam.x=(b.width-s.w*cam.k)/2;cam.y=tout?(b.height-bas-(s.h+30)*cam.k)/2:22;camPrete=true;dessiner();
}
function zoomer(k,cx,cy){const b=$('plan').getBoundingClientRect();cx??=b.width/2;cy??=b.height/2;k=Math.max(.08,Math.min(4,k));const f=k/cam.k;cam.x=cx-(cx-cam.x)*f;cam.y=cy-(cy-cam.y)*f;cam.k=k;mode==='plan'&&sel.length?dessiner():cadrer()}
/* Garde la salle dans la vue */
function resserrer(){
  const b=$('plan').getBoundingClientRect(),s=objets().find(o=>o.k==='salle')||BASE[0],f=(v,t,n)=>n+110>t?Math.min(56,Math.max(t-n-56,v)):(t-n)/2;
  cam.x=f(cam.x,b.width,s.w*cam.k);cam.y=f(cam.y,b.height,s.h*cam.k);cadrer();
}
function montrer(ids){
  const S=salle(),l=ids.map(i=>S.O.find(o=>o.id===i)).filter(Boolean),b=$('plan').getBoundingClientRect();if(!l.length||!b.width)return;
  const c=cadre(l),x1=c.x1*cam.k+cam.x,x2=c.x2*cam.k+cam.x,y1=c.y1*cam.k+cam.y,y2=c.y2*cam.k+cam.y;
  if(x1<20||y1<20||x2>b.width-20||y2>b.height-20){cam.x=b.width/2-c.cx*cam.k;cam.y=b.height/2-c.cy*cam.k;resserrer()}
}

/* ---------- Réservations ---------- */
const correspond=(r,S)=>{const n=norm(recherche);if(!n)return true;const c=n.replace(/\D/g,'');return norm([r.nom,r.prenom,r.nom,r.note].join(' ')).includes(n)||(c.length>3&&String(r.tel||'').replace(/\D/g,'').includes(c))||r.tables.some(i=>norm(S.parId.get(i)?.num)===n.replace(/^table\s*/,''))};
const FILTRES=[['aplacer','À placer',r=>r.statut!=='annulee'&&!r.tables.length],['places','Placés',r=>r.tables.length],['attendus','Pas arrivés',r=>r.statut!=='annulee'&&!r.arrive,1],['attente','À confirmer',r=>r.statut==='attente',1],['telv','Tél. à vérifier',r=>r.statut!=='annulee'&&r.telv,1],['tous','Tous',r=>r.statut!=='annulee'],['annulees','Annulés',r=>r.statut==='annulee',1]];
const BASE_F=['aplacer','places','tous']; // les trois onglets ; le reste est rangé dans le menu
function peindreListe(S){
  const n=f=>S.L.filter(f).length,bouton=([k,t,f])=>`<button data-f="${k}" aria-pressed="${filtre===k}">${t} <b>${n(f)}</b></button>`,parCle=k=>FILTRES.find(x=>x[0]===k);
  $('filtres').innerHTML=BASE_F.includes(filtre)?BASE_F.map(k=>bouton(parCle(k))).join(''):`<button data-f="aplacer" class="actif" title="Retirer ce filtre">${parCle(filtre)[1]} <b>${n(parCle(filtre)[2])}</b>${ico('fermer')}</button>`;
  $('filtres-plus').innerHTML=FILTRES.filter(x=>!BASE_F.includes(x[0])).map(bouton).join('');
  const f=recherche?()=>true:parCle(filtre)[2],v={prio:r=>r.prio||9999,nom:r=>norm(r.nom),pers:r=>-r.pers,table:r=>r.tables.length?cleNum(nums(r.tables,S.parId)):'zz'}[tri];
  const l=S.L.filter(r=>f(r)&&correspond(r,S)).sort((a,b)=>{const x=v(a),y=v(b);return x<y?-1:x>y?1:a.prio-b.prio});
  $('corps').innerHTML=l.map(r=>{
    const etat=r.arrive?'<i class="ok">Arrivé</i>':r.statut==='attente'?'<i class="att">À confirmer</i>':'',tel=r.tel?`<span class="${r.telv?'averif':''}"${r.telv?' title="Téléphone à vérifier"':''}>${esc(r.tel)}</span>`:'Sans téléphone';
    return`<tr data-r="${esc(r.id)}" class="${selR===r.id?'on ':''}${r.statut==='annulee'?'ann':r.arrive?'e-arr':r.statut==='attente'?'e-att':r.tables.length?'e-res':'e-ap'}"><td class="pe"><span title="${pl(r.pers,'personne')}">${r.pers}</span></td><td class="qui"><b>${esc(titre(r.nom))}</b> ${esc(r.prenom)}<small class="mini">${[etat,r.heure?esc(heureFr(r.heure)):'',r.amis.length?`<span class="avec">avec ${esc(r.amis.map(x=>titre(x.nom)).join(', '))}</span>`:'',tel].filter(Boolean).join(' · ')}</small></td><td class="tb">${r.statut==='annulee'?'':`<input id="tb-${esc(r.id)}" value="${esc(nums(r.tables,S.parId))}" placeholder="Table" aria-label="Table de ${esc(complet(r))}" autocomplete="off">`}</td></tr>`}).join('')
    ||`<tr class="vide"><td colspan="3">${!pret()?(sauvegarde==='absente'?'Ouvre cette page dans claude.ai avec ton compte pour voir les réservations.':'Chargement des réservations…'):recherche?'Aucun résultat.':filtre==='aplacer'&&S.actives.length?'Tout le monde est placé.':'Rien à afficher ici.'}</td></tr>`;
}
/* Bandeau au-dessus du plan : état de la salle, qui sert aussi de légende */
function peindreBandeau(S){
  const n={libre:0,reserve:0,attente:0,arrive:0};S.T.forEach(t=>n[statutDe(S.affiche.get(t.id))]++);
  $('resume').innerHTML=pret()?[['libre','libre','libres'],['reserve','réservée','réservées'],['attente','à confirmer','à confirmer'],['arrive','arrivée','arrivées']].map(([k,un,des])=>`<span class="l-${k}" title="Tables"><b>${n[k]}</b> ${n[k]>1?des:un}</span>`).join('')+`<span class="occ"><b>${S.occ}</b> places prises sur ${S.cap}</span>`:'';
  const a=S.alertes;$('alertes').hidden=!a.length;if(!a.length)$('alertes').open=false;
  $('alertes').firstElementChild.textContent=`${a.length} à corriger`;$('al-l').innerHTML=a.map(x=>`<button data-r="${esc(x.b)}">${esc(x.txt)}</button>`).join('');
}

/* ---------- Panneau de propriétés ---------- */
const B=(a,t,c='',i='')=>`<button data-a="${a}" class="${c}">${i?ico(i):''}${t}</button>`;
const liste=(id,lab,l,v,cl='')=>`<label class="${cl}">${lab}<select id="${id}">${l.map(([k,n])=>`<option value="${k}"${v===k?' selected':''}>${n}</option>`).join('')}</select></label>`;
const champ=(id,l,v,type='number',x='')=>`<label>${l}<input id="${id}" type="${type}" value="${esc(v)}" ${x}></label>`;
const RETOUR=()=>B('fermer','Toutes les réservations','retour','gauche');
/* Rassembler : on touche les tables une par une, puis on les colle */
function propJoindre(S){
  const T=sel.map(i=>S.parId.get(i)).filter(Boolean),occ=[...new Set(T.flatMap(t=>S.sur.get(t.id)))],plus=occ.some(r=>!lies(r,occ[0])),uni=T.length>1&&T[0].g&&T.every(t=>t.g===T[0].g);
  let o=`<div class="tete"><h2>Rassembler des tables</h2>${B('finJoindre','','nu','fermer')}</div>`;
  if(!T.length)return o+'<p class="mut">Touche sur le plan les tables à mettre ensemble.</p>';
  o+=`<p class="gros">Table ${esc(nums(T.map(t=>t.id),S.parId))}<span>${pl(T.reduce((a,t)=>a+t.s,0),'place')}</span></p>`;
  if(occ.length)o+=`<p class="mut">${plus?'Ces groupes seront mis ensemble, chacun garde son nom : ':'Pour '}${esc(occ.map(r=>`${complet(r)} (${r.pers})`).join(', '))}.</p>`;
  if(uni&&!plus)return o+`<p class="mut">Déjà ensemble. Touche une autre table pour l’ajouter.</p><div class="pile">${B('separer','Séparer les tables','','separer')}</div>`;
  if(T.length<2)return o+'<p class="mut">Touche maintenant la table à mettre avec.</p>';
  return o+`<div class="pile">${B('asmA','Coller les tables','p','assembler')}<div class="deux">${B('asmH','Côte à côte')}${B('asmV','L’une sous l’autre')}</div></div>`;
}
const amisHtml=r=>r.amis.length?`<h3>Ensemble avec</h3><div class="pile">${r.amis.map(x=>`<button data-r="${esc(x.id)}" class="prop"><b>${esc(complet(x))}</b><span>${x.pers} pers.</span></button>`).join('')}</div>`:'';
/* Table de 4 occupée par une petite réservation : qui d'autre y est, et qui peut encore s'y mettre */
const poser=(l,t)=>`<div class="pile">${l.map(x=>`<button data-pose="${esc(x.id)}" data-sur="${esc(t.id)}" class="prop"><b>${esc(x.amis.length?nomsDe(x):complet(x))}</b><span>${x.besoin} pers.</span></button>`).join('')}</div>`;
function partageHtml(t,S,r){
  const l=t?S.sur.get(t.id):[];if(!l.length||!partage(t,l))return'';
  const avec=r?l.filter(x=>!lies(x,r)):[],reste=resteA(t,l),p=S.aPlacer.filter(x=>x.besoin<=Math.min(PETIT,reste));
  return(avec.length?`<h3>À la même table</h3><div class="pile">${avec.map(x=>`<button data-r="${esc(x.id)}" class="prop"><b>${esc(complet(x))}</b><span>${x.pers} pers.</span></button>`).join('')}</div>`:'')
    +(reste>0?`<h3>Encore ${pl(reste,'place libre','places libres')} à la table ${esc(t.num)}</h3><div class="pile"><button data-a="nouveauCote" data-sur="${esc(t.id)}">Nouvelle réservation à côté</button></div>${p.length?poser(p,t):''}`:'');
}
const enBloc=(ids,S)=>ids.some(i=>S.parId.get(i)?.g);
function propService(S){
  if(outil==='joindre')return propJoindre(S);
  const r=selR&&S.L.find(x=>x.id===selR);
  if(r){
    const st=r.statut==='annulee'?'ann':r.arrive?'arr':r.statut==='attente'?'att':'res',manque=r.tables.length&&r.places<r.besoin;
    let o=`${RETOUR()}<h2>${esc(complet(r))}</h2>
    <p class="etqs"><span class="etat-r ${st==='res'&&!r.tables.length?'':st}">${st==='res'&&!r.tables.length?'À placer':libelleStatut(r)}</span>${etiquettes(r).map(t=>`<span class="puce">${t}</span>`).join('')}</p>
    <div class="carte"><div><small>Personnes</small><b>${r.pers}</b></div><div><small>Table</small><b>${esc(nums(r.tables,S.parId))||'–'}</b></div><div><small>Heure</small><b>${esc(heureFr(r.heure))||'–'}</b></div></div>`;
    if(manque)o+=`<p class="avis">${pl(r.places,'place')} à cette table : il en manque ${r.besoin-r.places}${r.amis.length?` pour les ${r.besoin} personnes`:''}.</p>`;
    if(choix){
      const s=choix.reduce((a,i)=>a+(S.parId.get(i)?.s||0),0),pris=[...new Set(choix.flatMap(i=>S.sur.get(i)||[]))].filter(x=>!lies(x,r)),t1=choix.length===1&&S.parId.get(choix[0]),cote=pris.length&&partage(t1,pris,r);
      o+=`<h3>Choisir une table</h3>`;
      if(choix.length){o+=`<p class="gros">Table ${esc(nums(choix,S.parId))}<span>${cote?pl(resteA(t1,pris),'place libre','places libres'):s+' places'} pour ${r.besoin}</span></p>`;
        if(cote)o+=`<p class="mut">${esc(pris.map(x=>`${complet(x)} (${x.pers})`).join(', '))} y ${pris.length>1?'sont':'est'} déjà. Chacun garde son nom.</p><div class="pile">${B('attribuer','Partager cette table','p')}${B('vider','Choisir une autre table')}</div>`;
        else         if(pris.length)o+=`<p class="avis">Déjà attribuée à ${esc(pris.map(x=>`${complet(x)} (${x.pers})`).join(', '))}.</p><div class="pile">${B('ensemble','Mettre ensemble, garder les noms','p','groupe')}${B('prendre','Prendre la table à sa place')}${B('vider','Choisir une autre table')}</div>`;
        else o+=`${s<r.besoin?`<p class="avis">Il manque ${pl(r.besoin-s,'place')}. Touche une table voisine pour l’ajouter.</p>`:''}<div class="pile">${B('attribuer',s<r.besoin?'Attribuer quand même':'Attribuer cette table','p')}${B('vider','Effacer le choix')}</div>`}
      else{const c=conseils(r,S);o+=`<p class="mut">Touche une table sur le plan${c.length?', ou prends une proposition.':'.'}</p><div class="pile">${c.map(x=>`<button data-ids="${esc(x.ids.join())}" class="prop"><b>Table ${esc(nums(x.ids,S.parId))}</b><span>${x.avec?`à côté de ${esc(x.avec)}`:`${x.s} places`}</span></button>`).join('')}</div>`}
      if(r.tables.length)o+=`<div class="pile">${B('garder','Garder la table actuelle')}</div>`;
    }else if(r.statut!=='annulee')o+=`<div class="pile">${B('arrive',r.arrive?'Annuler l’arrivée':'Marquer arrivé',r.arrive?'':'p')}<div class="deux">${B('changer','Changer de table')}${B('modifier','Modifier')}</div>${r.tables.length?enBloc(r.tables,S)?B('separer','Séparer les tables','','separer'):B('joindre',r.tables.length>1?'Coller les tables':'Ajouter une table à côté','','assembler'):''}</div>`;
    else o+=`<div class="pile">${B('retablir','Rétablir la réservation','p')}${B('modifier','Modifier')}</div>`;
    if(!choix)o+=partageHtml(r.tables.length===1&&S.parId.get(r.tables[0]),S,r);
    if(r.statut!=='annulee')o+=`${amisHtml(r)}<div class="pile">${B('lier',r.amis.length?'Ajouter un autre groupe':'Mettre avec une autre réservation','','groupe')}${r.amis.length?B('delier','Ne plus les mettre ensemble'):''}</div>`;
    o+=`<dl><dt>Téléphone</dt><dd class="tel">${r.tel?esc(r.tel):'Non renseigné'}${r.telv?`<br>${B('telok','Marquer comme vérifié','lien')}`:''}</dd><dt>Caution</dt><dd>${r.acompte?`${euros(r.acompte)}${PAIES[r.paie]?', '+PAIES[r.paie].toLowerCase():''}`:'Aucune'}</dd>${r.enf?`<dt>Enfants</dt><dd>${r.enf}</dd>`:''}${r.note?`<dt>Remarque</dt><dd>${esc(r.note)}</dd>`:''}<dt>Réservation</dt><dd>n° ${r.prio||'–'}${r.cree?', le '+new Date(r.cree).toLocaleDateString('fr-FR',{day:'numeric',month:'long'}):''}</dd></dl>`;
    if(r.statut==='annulee')return o+`<div class="bas">${B('effacer','Effacer définitivement','d')}</div>`;
    return o+`<div class="bas">${choix?B('modifier','Modifier la réservation','lien'):''}${r.tables.length&&!choix?B('liberer','Libérer la table','lien'):''}${B('annulerR','Annuler la réservation','d')}</div>`;
  }
  const ts=sel.map(i=>S.parId.get(i)).filter(Boolean);if(!ts.length)return'';
  const s=ts.reduce((a,t)=>a+t.s,0),l=[...new Set(ts.flatMap(t=>S.sur.get(t.id)))];
  let o=`${RETOUR()}<h2>Table ${esc(nums(ts.map(t=>t.id),S.parId))}</h2><p class="etqs"><span class="etat-r">${l.length?l.every(x=>lies(x,l[0]))?'Ensemble':ts.length===1&&partage(ts[0],l)?'Partagée':'Deux réservations':'Libre'}</span><span class="puce">${pl(s,'place')}</span></p>`;
  if(l.length&&(l.every(x=>lies(x,l[0]))||ts.length===1&&partage(ts[0],l)))return o+`<div class="pile">${l.map(x=>`<button data-r="${esc(x.id)}" class="prop"><b>${esc(complet(x))}</b><span>${x.pers} pers.</span></button>`).join('')}</div>${partageHtml(ts.length===1&&ts[0],S)}`;
  if(l.length)return o+`<p class="avis">Cette table est donnée deux fois. Ouvre un groupe pour le déplacer.</p><div class="pile">${l.map(x=>`<button data-r="${esc(x.id)}" class="prop"><b>${esc(complet(x))}</b><span>${x.pers} pers.</span></button>`).join('')}</div>`;
  const p=S.aPlacer.filter(x=>x.besoin<=s&&x.besoin>s/2).slice(0,6),duos=ts.length===1&&partage(ts[0],[])?S.aPlacer.filter(x=>x.besoin<=PETIT):[];
  return o+`<div class="pile">${B('nouveauIci','Nouvelle réservation ici','p')}${enBloc(sel,S)?B('separer','Séparer les tables','','separer'):''}${B('joindre','Ajouter une table à côté','','assembler')}</div>${p.length?`<h3>Groupes de cette taille à placer</h3><div class="pile">${p.map(x=>`<button data-pose="${esc(x.id)}" class="prop"><b>${esc(complet(x))}</b><span>${x.pers} pers.</span></button>`).join('')}</div>`:duos.length?'':'<p class="mut">Aucun groupe à placer ne correspond à cette taille.</p>'}${duos.length?`<h3>Réservations de 1 ou 2 à placer</h3>${poser(duos,ts[0])}`:''}`;
}
function propPlan(S){
  if(outil==='joindre')return propJoindre(S);
  if(outil==='numero')return`<div class="tete"><h2>Numéroter les tables</h2>${B('finNum','','nu','fermer')}</div><div class="g"><label class="w">Prochain numéro<input id="p-prochain" value="${esc(prochain)}" maxlength="6" autocomplete="off"></label></div><p class="mut">Touche les tables dans l’ordre voulu : chacune prend ce numéro, puis le compteur avance tout seul.</p><p class="mut">Si le numéro est déjà porté par une autre table, les deux échangent. Les réservations restent sur leur table.</p><div class="pile">${B('finNum','Terminer','p')}</div>`;
  const l=sel.map(i=>S.O.find(o=>o.id===i)).filter(Boolean);
  if(!l.length){const s=S.O.find(o=>o.k==='salle'),c=chevauchements(S.O);
    return`<h2>Salle</h2><div class="g">${champ('p-W','Largeur (cm)',s.w,'number','min="300" max="6000" step="10"')}${champ('p-H','Profondeur (cm)',s.h,'number','min="300" max="6000" step="10"')}</div><p class="mut">Les cotes sont estimées d’après ton schéma. Corrige-les quand tu auras les vraies mesures.</p>${c.size?`<p class="avis">${pl(c.size,'objet')} se chevauchent (contour rouge).</p>`:''}<h3>Gestes</h3><dl class="gestes"><dt>Déplacer un objet</dt><dd>Glisser</dd><dt>Régler un objet</dt><dd>Cliquer dessus</dd><dt>En choisir plusieurs</dt><dd>Maj + clic, ou Zone</dd><dt>Ajuster de 5 cm</dt><dd>Flèches</dd><dt>Copier, couper, coller</dt><dd>Ctrl + C, X, V</dd><dt>Annuler, rétablir</dt><dd>Ctrl + Z, Y</dd><dt>Supprimer</dt><dd>Suppr</dd><dt>Parcourir le plan</dt><dd>Molette</dd><dt>Zoomer</dt><dd>Ctrl + molette</dd></dl><p class="mut">« Élément » ouvre la bibliothèque : banquettes, buffets droits, ronds ou en arc, colonnes, plantes…</p>`}
  if(l.length===1){const o=l[0],T=o.k==='table',arc=o.f==='arc',R=T&&(!o.f||o.f==='rect'||o.f==='box'),A=o.f==='box'?'b':o.sa||'',Z=o.f==='box'?'b':o.sb||'';
    const fo=T?Object.entries(FORMES):(FORME_DE[o.k]||[]).map(k=>[k,k==='rect'&&['pilier','zone','jeux'].includes(o.k)?'Rectangulaire':FORMES_E[k]]),noms=l=>l.map(k=>[k,MATIERES[k]]);
    const aspect=[T||o.k==='chaise'?liste('p-ch',T?'Chaises':'Modèle',Object.entries(CHAISES),o.ch||'cuir',T&&R?'':'w'):'',
      R?liste('p-sa','Grand côté 1',Object.entries(COTES),A)+liste('p-sb','Grand côté 2',Object.entries(COTES),Z):'',
      R&&(A==='b'||Z==='b')?liste('p-m','Couleur des banquettes',noms(MAT_DE.table),o.m||'bordeaux','w'):'',
      !T&&MAT_DE[o.k]?liste('p-m',['banquette','porte'].includes(o.k)?'Couleur':'Matière',noms(MAT_DE[o.k]),matiere(o),'w'):'',
      o.k==='porte'?liste('p-d','Modèle',[['vitree','Vitrée'],['pleine','Pleine']],o.d==='pleine'?'pleine':'vitree','w'):'',
      o.k==='buffet'?liste('p-d','Garniture',Object.entries(GARNIS),GARNIS[o.d]?o.d:arc||o.f==='rond'?'plats':'bacs','w'):''].join('');
    return`<div class="tete"><h2>${T?'Table '+esc(o.num):TYPES[o.k][0]}</h2>${B('fermer','','nu','fermer')}</div><div class="g">
    ${T?champ('p-num','Numéro',o.num,'text','maxlength="6" autocomplete="off"')+champ('p-s','Places',o.s,'number','min="1" max="60"'):`<div class="w">${champ('p-n',o.k==='texte'?'Texte affiché':'Nom affiché',o.n||'','text','maxlength="24" autocomplete="off"')}</div>`}
    ${fo.length>1?liste('p-f','Forme',fo,o.f==='box'?'rect':o.f||'rect','w'):''}
    ${champ('p-w',arc?'Largeur du cercle (cm)':o.k==='cloison'?'Longueur (cm)':'Largeur (cm)',Math.round(o.w),'number','min="5" max="5000" step="5"')}${champ('p-h',arc?'Hauteur du cercle (cm)':o.k==='cloison'?'Épaisseur (cm)':o.k==='texte'?'Hauteur (cm)':'Profondeur (cm)',Math.round(o.h),'number','min="5" max="5000" step="5"')}
    ${arc?champ('p-a','Ouverture (°)',Math.round(arcA(o)),'number','min="20" max="360" step="5"')+champ('p-e','Épaisseur (cm)',Math.round(arcE(o)),'number','min="6" max="1000" step="5"'):''}
    ${champ('p-r','Rotation (°)',Math.round(o.r||0),'number','step="15"')}<div class="deux">${B('tourner','90°','','tourner')}</div>
    ${champ('p-x','Position X (cm)',Math.round(o.x),'number','step="5"')}${champ('p-y','Position Y (cm)',Math.round(o.y),'number','step="5"')}</div>
    ${arc?'<p class="mut">L’arc suit un cercle complet : règle sa taille, puis l’ouverture et l’épaisseur. Fais-le pivoter pour l’orienter.</p>':''}
    ${aspect?`<h3>Aspect</h3><div class="g">${aspect}</div>`:''}
    ${R?`<label class="case"><input type="checkbox" id="p-bouts"${o.bouts?' checked':''}> Une chaise à chaque bout</label>`:''}
    ${o.k==='banquette'&&arc?`<label class="case"><input type="checkbox" id="p-inv"${o.inv?' checked':''}> Dossier du côté intérieur</label>`:''}
    ${T&&S.sur.get(o.id).length?`<p class="avis">Attribuée à ${esc(S.sur.get(o.id).map(complet).join(', '))}.</p>`:''}
    <div class="pile bas">${B('dupliquer','Dupliquer','','copier')}${B('supprimer','Supprimer','d','poubelle')}</div>`}
  const T=l.filter(o=>o.k==='table'),g=T.length&&T.every(t=>t.g&&t.g===T[0].g),unites=new Set(l.map(o=>o.g||o.id)).size;
  const bt=(a,i,t)=>`<button data-a="${a}" class="ic" title="${t}" aria-label="${t}">${ico(i)}</button>`;
  return`<div class="tete"><h2>${g&&T.length===l.length?'Tables assemblées '+esc(nums(T.map(t=>t.id),S.parId)):pl(l.length,'objet')}</h2>${B('fermer','','nu','fermer')}</div>${T.length?`<p class="gros">${pl(T.reduce((a,t)=>a+t.s,0),'place')}<span>${pl(T.length,'table')}</span></p>`:''}
  ${T.length?`<div class="g">${liste('p-chs','Chaises des tables choisies',[['','Ne pas changer'],...Object.entries(CHAISES)],'','w')}</div>`:''}
  ${T.length>1?`<h3>Mettre ensemble</h3>${g?`<div class="pile">${B('separer','Séparer les tables','p','separer')}</div>`:`<div class="pile">${B('asmH','Assembler côte à côte','p','assembler')}${B('asmV','Assembler l’une sous l’autre')}${B('asm0','Assembler sans déplacer')}</div>`}`:''}
  ${unites>1?`<h3>Aligner</h3><div class="rang">${bt('al-g','ag','Aligner à gauche')}${bt('al-cx','acx','Centrer horizontalement')}${bt('al-d','ad','Aligner à droite')}${bt('al-h','ah','Aligner en haut')}${bt('al-cy','acy','Centrer verticalement')}${bt('al-b','ab','Aligner en bas')}</div>
  <h3>Espacer</h3><div class="rang">${bt('rep-x','rh','Répartir à égale distance en largeur')}${bt('rep-y','rv','Répartir à égale distance en hauteur')}<label class="esp">Écart (cm)<input id="p-ecart" type="number" value="60" min="0" max="1000" step="5"></label></div><div class="deux">${B('esp-x','Appliquer en largeur')}${B('esp-y','En hauteur')}</div>`:''}
  <div class="pile bas">${B('tourner','Pivoter de 90°','','tourner')}${B('dupliquer','Dupliquer','','copier')}${B('supprimer','Supprimer','d','poubelle')}</div>`;
}

/* ---------- Rendu général ---------- */
const saisieDans=id=>{const a=document.activeElement;return a?.closest?.('#'+id)&&/INPUT|SELECT|TEXTAREA/.test(a.tagName)&&a.type!=='search'};
function rendre(force){
  const S=salle(tmp?.v);
  sel=sel.filter(i=>S.O.some(o=>o.id===i));if(selR&&!R.has(selR)){selR=null;choix=null}if(choix)choix=choix.filter(i=>S.parId.has(i));
  if(!camPrete)ajuster();else dessiner(S);
  if(saisieDans('corps')&&!force)aRafraichir=true;else peindreListe(S);
  if(saisieDans('props')&&!force)aRafraichir=true;else $('props').innerHTML=!pret()?`<p class="mut">${sauvegarde==='absente'?'Ouvre cette page dans claude.ai avec ton compte pour voir les réservations.':'Chargement…'}</p>`:mode==='plan'?propPlan(S):propService(S);
  peindreBandeau(S);peindreFeuille(S);
  const cle=[mode,selR,...sel].join();if(cle!==rendre.cle){rendre.cle=cle;$('props').scrollTop=0}
  const lp=()=>$('plan').getBoundingClientRect().width,av=lp(),ouv=$('fiche').open;
  document.body.className=['m-'+mode,'v-'+vue,page!=='plan'?'hors-plan p-'+page:'',(selR||sel.length||outil==='numero'||outil==='joindre')&&!$('fiche').open?'choisi':'',choix?'pose':'',$('fiche').open?'f-ouverte':''].join(' ');
  // La fiche de réservation prend de la place à droite : la salle reste entière à l'écran si elle l'était
  if(rendre.f!==ouv){rendre.f=ouv;const ap=lp(),w=S.O.find(o=>o.k==='salle').w;if(camPrete&&av>0&&ap>0&&Math.abs(av-ap)>1&&cam.x>=0&&cam.x+w*cam.k<=av+1)zoomer(cam.k*ap/av,0,0)}
  document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));document.querySelectorAll('[data-page]').forEach(b=>b.setAttribute('aria-pressed',b.closest('header,#onglets')&&b.dataset.page!=='plan'?page!=='plan':(mode==='service'||!!b.closest('header'))&&b.dataset.page===page));document.querySelectorAll('[data-vue]').forEach(b=>b.setAttribute('aria-pressed',page==='plan'&&b.dataset.vue===vue));document.querySelectorAll('[data-outil]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.outil===outil));
  $('b-annuler').disabled=!passe.length;$('b-annuler').title=passe.length?'Annuler : '+passe.at(-1).libelle:'Annuler';$('b-retablir').disabled=!futur.length;
  document.querySelectorAll('[data-besoin]').forEach(b=>b.disabled=sel.length<+b.dataset.besoin);
  const e=evenement();$('ev-nom').textContent=e.nom;const[ja,jm,jj]=String(e.date||'').split('-').map(Number),jn=ja?Math.round((new Date(ja,jm-1,jj)-new Date(new Date().setHours(0,0,0,0)))/864e5):-1;$('jour').hidden=jn<0;$('jour').textContent=jn?'J-'+jn:'Ce soir';$('b-liste-n').textContent=S.aPlacer.length?`À placer (${S.aPlacer.length})`:'Liste';
  if(page!=='plan')$('b-resa').dataset.page=page; // « Réservations » rouvre la dernière présentation choisie
  peindreEtat();
}
const ETATS={chargement:['Chargement…','a'],ok:['Enregistré','o'],envoi:['Enregistrement…','a'],attente:['Hors ligne','e'],reconnexion:['Reconnexion…','e'],lecture:['Lecture seule','e'],absente:['Non connecté','e']};
function peindreEtat(){
  const coupe=base&&navigator.onLine===false,n=enAttente(),[t,c]=ETATS[coupe&&sauvegarde!=='lecture'?'attente':sauvegarde];$('etat').textContent=t;$('etat').title=t;$('etat').className=c;
  const b=$('reseau'),hors=coupe||sauvegarde==='attente',rec=sauvegarde==='reconnexion';b.hidden=!(hors||rec);
  b.textContent=hors?(n?`Hors ligne. ${pl(n,'modification')} ${n>1?'gardées':'gardée'} sur cet appareil : ${n>1?'elles partiront':'elle partira'} toute seule au retour du réseau.`:'Hors ligne. Tu peux continuer : tes modifications partiront toutes seules au retour du réseau.'):'Connexion perdue, reconnexion en cours. La liste affichée peut dater de quelques instants.';
}
surChange=q=>{peindreEtat();if(q==='etat')return;if(q==='evenement'){outil='select';sel=[];selR=null;choix=null;camPrete=false;vus=false;peindreMenuEv()}if(geste)return aRafraichir=true;rendre();if(q!=='etat')peindreMenuEv();reprendreFiche()};
let minuteur,action=null;
surMessage=(t,a)=>{action=a?.[1]||null;$('toast').firstElementChild.textContent=t;$('toast').lastElementChild.hidden=!a;$('toast').lastElementChild.textContent=a?.[0]||'';$('toast').hidden=false;clearTimeout(minuteur);minuteur=setTimeout(()=>$('toast').hidden=true,a?8000:4500)};
$('toast').lastElementChild.onclick=()=>{$('toast').hidden=true;action?.()};
let vus=false;
document.addEventListener('focusout',()=>setTimeout(()=>{if(aRafraichir&&!geste&&!saisieDans('corps')&&!saisieDans('props')){aRafraichir=false;rendre()}}));

/* ---------- Attribution ---------- */
function choisirR(id,poser){
  const S=salle(),r=S.L.find(x=>x.id===id);if(!r)return;
  if(page!=='plan'){if(!poser)return ouvrirCarte(id);page='plan'}
  if(mode==='plan')mode='service';outil='select';selR=id;sel=[];choix=r.statut!=='annulee'&&(poser||!r.tables.length)?[]:null;
  vue='plan';document.activeElement?.blur?.();rendre(true);montrer(r.tables.length?r.tables:choix?conseils(r,S)[0]?.ids||[]:[]);
}
/* Refuse toute double réservation ; prendre=true remet l'ancien groupe « à placer » */
function attribuer(id,ids,prendre){
  const S=salle(),r=S.L.find(x=>x.id===id);if(!r)return false;
  const autres=[...new Set(ids.flatMap(i=>S.sur.get(i)||[]))].filter(x=>!lies(x,r)),cote=autres.length>0&&!prendre&&ids.length===1&&partage(S.parId.get(ids[0]),autres,r);
  if(autres.length&&!prendre&&!cote){surMessage(`Table déjà attribuée à ${autres.map(x=>titre(x.nom)).join(', ')}.`,['Les mettre ensemble',()=>mettreEnsemble(id,autres.map(x=>x.id),ids)]);return false}
  const ops=[...opsTables([r,...r.amis],ids,S),...(cote?[]:autres).map(x=>({t:'r',id:x.id,v:{tables:x.propres.filter(i=>!ids.includes(i))}}))];
  const txt=ids.length?`${nomsDe(r)}, table ${nums(ids,S.parId)}${cote?`, à côté de ${groupesDe(autres).map(nomsDe).join(', ')}`:''}`:`${nomsDe(r)} remis à placer`;
  selR=null;sel=[];choix=null;const ok=faire(ops,txt);
  if(ok){const n=salle().aPlacer[0];surMessage(txt,ids.length&&n&&page==='plan'?[`Suivant : ${titre(n.nom)}`,()=>choisirR(n.id,true)]:['Annuler',annuler])}
  rendre(true);return ok;
}
/* Deux réservations (ou plus) à la même table : chacune garde sa fiche et son nom. ids : tables voulues pour la première */
function mettreEnsemble(id,autres,ids){
  const S=salle(),r=S.L.find(x=>x.id===id),l=autres.map(i=>S.L.find(x=>x.id===i)).filter(x=>x&&x.id!==id);if(!r||!l.length)return false;
  const[,ops]=opsLier([r,...l]),tous=[...new Set([r,...l].flatMap(x=>[x,...x.amis]))];
  if(ids){const eux=new Set(l.flatMap(x=>x.tables)),nv=ids.filter(i=>!eux.has(i));ops.push(...opsTables([r,...r.amis.filter(x=>!l.includes(x))],nv,S))}
  const noms=tous.map(x=>titre(x.nom)).join(' et ');if(!faire(ops,`${noms} ensemble`))return false;
  outil='select';sel=[];choix=null;if(page==='plan')selR=id;rendre(true);
  const N=salle(),t=N.L.find(x=>x.id===id).tables,colle=t.length>1&&new Set(t.map(i=>N.parId.get(i).g||i)).size>1;
  surMessage(`${noms} ensemble${t.length?', table '+nums(t,N.parId):''}.`,colle&&page==='plan'?['Coller leurs tables',()=>{sel=t;assembler('auto')}]:['Annuler',annuler]);return true;
}
/* La réservation quitte le groupe ; des tables collées qui ne sont plus au même groupe sont remises à leur place */
function delier(id){
  const S=salle(),r=S.L.find(x=>x.id===id);if(!r?.amis.length)return;
  const ops=[r,...(r.amis.length===1?r.amis:[])].map(x=>({t:'r',id:x.id,v:{avec:''}})),a=new Set(r.propres),b=new Set(r.amis.flatMap(x=>x.propres)),G=new Set(S.T.filter(t=>t.g&&a.has(t.id)).map(t=>t.g).filter(g=>S.T.some(t=>t.g===g&&b.has(t.id)))),bouge=S.T.filter(t=>G.has(t.g));
  if(bouge.length)ops.push({t:'p',v:patch(bouge,o=>({...(o.av?{x:o.av.x,y:o.av.y,r:o.av.r}:{}),g:null,av:null}))});
  if(!faire(ops,`${nomsDe(r)} séparés`))return;const sans=r.tables.length?[!a.size&&r,...(!b.size?r.amis:[])].filter(Boolean):[];
  rendre(true);surMessage(`${nomsDe(r)} ne sont plus ensemble.${sans.length?` À replacer : ${sans.map(x=>titre(x.nom)).join(', ')}.`:''}`,['Annuler',annuler]);
}
let avecId=null;
function choisirAvec(id){
  const r=R.get(id);if(!r)return;avecId=id;$('avec-titre').textContent=`Mettre ${titre(r.nom)} avec…`;$('q-avec').value='';listeAvec();$('avec-dlg').showModal();
}
function listeAvec(){
  const S=salle(),r=S.L.find(x=>x.id===avecId);if(!r)return $('avec-dlg').close();
  const l=S.actives.filter(x=>!lies(x,r)).filter(x=>{const n=norm($('q-avec').value);return!n||norm(`${x.nom} ${x.prenom||''} ${x.nom}`).includes(n)||nums(x.tables,S.parId).split(' + ').some(t=>norm(t)===n)}).sort((a,b)=>norm(a.nom)<norm(b.nom)?-1:1);
  $('l-avec').innerHTML=l.map(x=>`<button type="button" data-avec="${esc(x.id)}" class="prop"><b>${esc(complet(x))}</b><span>${x.pers} pers. · ${x.tables.length?'table '+esc(nums(x.tables,S.parId)):'à placer'}</span></button>`).join('')||'<p class="mut">Aucune réservation à ce nom.</p>';
}
$('q-avec').addEventListener('input',listeAvec);
$('avec-dlg').addEventListener('click',e=>{if(e.target===$('avec-dlg'))return e.target.close();const b=e.target.closest('[data-avec]');if(b){$('avec-dlg').close();mettreEnsemble(avecId,[b.dataset.avec])}});
$('avec-form').addEventListener('submit',e=>{e.preventDefault();$('l-avec').querySelector('[data-avec]')?.click()});
function toucher(id,ajout){
  if(!pret())return;const S=salle();
  if(outil==='joindre'){if(!S.parId.has(id))return;const e=ensemble(id,S.T);sel=sel.includes(id)?sel.filter(i=>!e.includes(i)):[...sel,...e];return rendre(true)}
  if(mode==='plan'){if(outil==='numero')return numeroter(id);const e=ensemble(id,S.T);sel=ajout?(sel.includes(id)?sel.filter(i=>!e.includes(i)):[...sel,...e]):e;return rendre(true)}
  if($('fiche').open){if(!S.parId.has(id))return;const e=ensemble(id,S.T),{ids}=lireTables($('f-tables').value,S.T);$('f-tables').value=nums(ids.includes(id)?ids.filter(i=>!e.includes(i)):[...ids,...e.filter(i=>!ids.includes(i))],S.parId);return ficheAide()}
  if(!S.parId.has(id)){if(!choix){selR=null;sel=[];rendre(true)}return}
  const e=ensemble(id,S.T);
  if(choix){choix=choix.includes(id)?choix.filter(i=>!e.includes(i)):[...choix,...e.filter(i=>!choix.includes(i))];return rendre(true)}
  const ici=S.affiche.get(id),l=ici.length===1&&S.sur.get(id).every(x=>lies(x,ici[0]))?ici:[...new Set(e.flatMap(i=>S.sur.get(i)))];
  if(l.length===1){selR=l[0].id;sel=[]}else{selR=null;sel=e}rendre(true);
}

/* ---------- Édition du plan ---------- */
/* Numérotation à la chaîne : chaque table touchée prend le numéro suivant ; un numéro déjà porté est échangé */
function numeroter(id){
  const T=objets().filter(o=>o.k==='table'),t=T.find(x=>x.id===id),n=prochain.trim().toUpperCase();if(!t)return;
  if(!n||/[\s,;+/&]/.test(n))return surMessage('Indique le prochain numéro, par exemple 1 ou 12B.');
  const autre=T.find(x=>x.id!==id&&norm(x.num)===norm(n));
  if(norm(t.num)!==norm(n)&&!faire([{t:'p',v:{[id]:{num:n},...(autre?{[autre.id]:{num:t.num}}:{})}}],`Table ${n}`))return;
  if(autre)surMessage(`L’ancienne table ${n} devient la ${t.num}.`,['Annuler',annuler]);
  const m=/^(\d+)/.exec(n);dernierNum=id;prochain=m?String(+m[1]+1):n;aRafraichir=false;rendre(true);
}
const patch=(l,f)=>Object.fromEntries(l.map(o=>[o.id,f(o)]));
const modif=(l,f,txt)=>faire([{t:'p',v:patch(l,f)}],txt)&&rendre(true);
const choisis=()=>{const O=objets();return sel.map(i=>O.find(o=>o.id===i)).filter(o=>o&&o.k!=='salle')};
const numLibre=(T,n=1)=>{const p=new Set(T.map(t=>norm(t.num)));const r=[];for(let i=1;r.length<n;i++)if(!p.has(String(i))&&i>Math.max(0,...T.map(t=>parseInt(t.num)||0)))r.push(String(i));return r};
function centreVue(){const b=$('plan').getBoundingClientRect(),s=objets().find(o=>o.k==='salle'),lim=(v,m)=>Math.round(Math.max(60,Math.min(m-60,v))/5)*5;return[lim((b.width/2-cam.x)/cam.k,s.w),lim((b.height/2-cam.y)/cam.k,s.h)]}
function ajouter(o){
  let[x,y]=centreVue();const id='x'+nouvelId(),s=objets().find(q=>q.k==='salle');if(o.k==='porte'){x=Math.max(o.w/2,Math.min(s.w-o.w/2,x));y=o.h/2} // une porte se pose contre le mur du haut
  if(o.k==='table')o.num=numLibre(objets().filter(t=>t.k==='table'))[0];if(faire([{t:'p',v:{[id]:{x,y,r:0,...o}}}],o.k==='table'?`Table ${o.num} ajoutée`:`${TYPES[o.k][0]} ajouté`)){sel=[id];outil='select';rendre(true);if(o.k==='porte')montrer([id])}}
function dupliquer(){
  const l=choisis();if(!l.length)return;const nT=numLibre(objets().filter(t=>t.k==='table'),l.filter(o=>o.k==='table').length),v={},g=new Map,c=cadre(l),s=objets().find(o=>o.k==='salle'),dx=c.x2+40<s.w?40:-40,dy=c.y2+40<s.h?40:-40;
  for(const{id,av,...o}of l){const n='x'+nouvelId();if(o.k==='table')o.num=nT.shift();if(o.g){if(!g.has(o.g))g.set(o.g,nouvelId());o.g=g.get(o.g)}v[n]={...o,x:o.x+dx,y:o.y+dy}}
  if(faire([{t:'p',v}],pl(l.length,'objet')+' en double')){sel=Object.keys(v);rendre(true)}
}
/* Copier, couper, coller. On colle sous la souris si elle est sur le plan, sinon juste à côté de l'original */
let presse=null, souris=null;
function copier(){
  const l=choisis();if(!l.length){surMessage('Choisis d’abord une table ou un élément.');return false}
  presse={l:l.map(({id,av,...o})=>o),n:0};surMessage(`${l.length>1?pl(l.length,'objet')+' copiés':l[0].k==='table'?`Table ${l[0].num} copiée`:'Élément copié'}. Ctrl + V pour coller.`);return true;
}
function couper(){if(copier()){const n=presse;supprimer();if(sel.length)presse=null;else{n.coupe=true;surMessage(`${n.l.length>1?pl(n.l.length,'objet')+' coupés':n.l[0].k==='table'?`Table ${n.l[0].num} coupée`:'Élément coupé'}. Ctrl + V pour coller.`,['Annuler',annuler])}}}
function collerIci(){
  if(!presse)return surMessage('Rien à coller : choisis une table, puis Ctrl + C.');
  const O=objets(),T=O.filter(t=>t.k==='table'),s=O.find(o=>o.k==='salle'),c=cadre(presse.l),ici=souris&&!souris.pris&&souris.x>0&&souris.y>0&&souris.x<s.w&&souris.y<s.h;
  if(ici)souris.pris=true;else presse.n++;
  const rond=v=>Math.round(v/5)*5,pas=ici?0:presse.coupe?(presse.n-1)*40:presse.n*40,borne=(d,a,b,m)=>b-a>m?d:Math.max(-a,Math.min(m-b,d));
  const dx=rond(borne(ici?souris.x-c.cx:pas,c.x1,c.x2,s.w)),dy=rond(borne(ici?souris.y-c.cy:pas,c.y1,c.y2,s.h)),v={},g=new Map,pris=[...T];
  for(const m of presse.l){const o={...m,x:m.x+dx,y:m.y+dy};
    if(o.k==='table'){if(pris.some(t=>norm(t.num)===norm(o.num)))o.num=numLibre([...pris,...presse.l.filter(t=>t.k==='table')])[0];pris.push(o)} // une table coupée reprend son numéro, une copie prend le suivant
    if(o.g){if(!g.has(o.g))g.set(o.g,nouvelId());o.g=g.get(o.g)}v['x'+nouvelId()]=o}
  const l=Object.values(v);if(faire([{t:'p',v}],pl(l.length,'objet')+(l.length>1?' collés':' collé'))){sel=Object.keys(v);outil='select';rendre(true);montrer(sel);dessiner();surMessage(l.length===1&&l[0].k==='table'?`Table ${l[0].num} collée.`:`${pl(l.length,'objet')} ${l.length>1?'collés':'collé'}.`,['Annuler',annuler])}
}
$('plan').addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){const[x,y]=monde(e);if(!souris||Math.hypot(e.clientX-souris.cx,e.clientY-souris.cy)>4)souris={x,y,cx:e.clientX,cy:e.clientY}}});
$('plan').addEventListener('pointerleave',()=>souris=null);
function supprimer(){
  const l=choisis(),S=salle(),occ=l.filter(o=>S.sur.get(o.id)?.length);if(!l.length)return;
  if(occ.length)return surMessage(`Table ${nums(occ.map(o=>o.id),S.parId)} occupée : libère-la avant de la supprimer.`);
  if(faire([{t:'p',v:patch(l,()=>null)}],pl(l.length,'objet')+' en moins')){sel=[];rendre(true);surMessage(`${l.length>1?pl(l.length,'objet')+' supprimés':l[0].k==='table'?`Table ${l[0].num} supprimée`:'Élément supprimé'}`,['Annuler',annuler])}
}
function tourner(d=90){
  const l=choisis();if(!l.length)return;const c=cadre(l),a=rad(d);
  modif(l,o=>{const u=o.x-c.cx,v=o.y-c.cy;return{x:Math.round(c.cx+u*Math.cos(a)-v*Math.sin(a)),y:Math.round(c.cy+u*Math.sin(a)+v*Math.cos(a)),r:((o.r||0)+d+360)%360}},'Rotation');
}
/* Un assemblage de tables se déplace comme un seul bloc */
const unites=l=>{const m=new Map;for(const o of l){const k=o.g||o.id;m.set(k,[...(m.get(k)||[]),o])}return[...m.values()].map(l=>({l,c:cadre(l)}))};
function aligner(k){
  const U=unites(choisis()),c=cadre(U.flatMap(u=>u.l)),v={};
  for(const u of U){const dx={g:c.x1-u.c.x1,cx:c.cx-u.c.cx,d:c.x2-u.c.x2}[k]||0,dy={h:c.y1-u.c.y1,cy:c.cy-u.c.cy,b:c.y2-u.c.y2}[k]||0;u.l.forEach(o=>v[o.id]={x:o.x+dx,y:o.y+dy})}
  faire([{t:'p',v}],'Alignement')&&rendre(true);
}
function espacer(axe,ecart){
  const x=axe==='x',U=unites(choisis()).sort((a,b)=>x?a.c.cx-b.c.cx:a.c.cy-b.c.cy),n=U.length;if(n<2)return;
  const T=x?'w':'h',d=x?'x1':'y1',total=x?U[n-1].c.x2-U[0].c.x1:U[n-1].c.y2-U[0].c.y1;
  if(ecart==null){if(n<3)return surMessage('Il faut au moins trois objets pour répartir.');ecart=(total-U.reduce((a,u)=>a+u.c[T],0))/(n-1)}
  let p=U[0].c[d];const v={};for(const u of U){const k=p-u.c[d];u.l.forEach(o=>v[o.id]=x?{x:o.x+k,y:o.y}:{x:o.x,y:o.y+k});p+=u.c[T]+ecart}
  faire([{t:'p',v}],'Espacement')&&rendre(true);
}
/* Sens le plus naturel d'après la position des tables ; l'autre s'il évite de toucher le reste de la salle */
function assembler(sens){
  if(sens!=='auto')return coller(sens);
  const l=choisis().filter(o=>o.k==='table'),X=l.map(o=>o.x),Y=l.map(o=>o.y),d=Math.max(...X)-Math.min(...X)>=Math.max(...Y)-Math.min(...Y)?['x','y']:['y','x'],O=objets(),ids=new Set(l.map(o=>o.id));
  const gene=s=>{const v=coller(s,true);if(!v)return 0;const N=O.map(o=>v[o.id]?{...o,...v[o.id]}:o),ch=chevauchements(N);return[...ch].filter(i=>!ids.has(i)).length+(ch.size?.5:0)};
  return coller(l.length>1&&gene(d[1])<gene(d[0])?d[1]:d[0]);
}
function coller(sens,essai){
  const l=choisis().filter(o=>o.k==='table');if(l.length<2)return;const S=salle(),s=S.O.find(o=>o.k==='salle'),g=nouvelId(),v={};
  const occ=[...new Set(l.flatMap(t=>S.sur.get(t.id)))];
  l.forEach(o=>v[o.id]={g,av:o.av||{x:o.x,y:o.y,r:o.r||0}});
  if(sens){
    const x=sens==='x',ref=l.reduce((a,b)=>b.s>a.s?b:a),n=l.map(o=>({...o,r:o.f==='rond'?o.r||0:ref.r||0})).sort((a,b)=>x?a.x-b.x||a.y-b.y:a.y-b.y||a.x-b.x),c=cadre(l),D=n.map(o=>cadre([o])),L=D.reduce((a,d)=>a+(x?d.w:d.h),0),E=Math.max(...D.map(d=>x?d.h:d.w));
    const max=x?s.w:s.h,maxE=x?s.h:s.w,deb=x?c.x1:c.y1,fin=x?c.x2:c.y2,cen=x?c.cx:c.cy;
    let p=fin>max-25?max-L:deb<25?0:cen-L/2;p=Math.max(0,Math.min(max-L,p));const q=Math.max(E/2+38,Math.min(maxE-E/2-38,x?(ref.y):(ref.x)));
    const collee=!x&&(ref.x+cadre([{...ref}]).w/2>s.w-10||ref.x-cadre([ref]).w/2<10)?ref.x:q;
    n.forEach((o,i)=>{const t=x?D[i].w:D[i].h;Object.assign(v[o.id],x?{x:Math.round(p+t/2),y:Math.round(q),r:o.r}:{x:Math.round(collee),y:Math.round(p+t/2),r:o.r});p+=t});
  }
  if(essai)return v;
  const ops=[{t:'p',v}];
  if(occ.length){ // les tables libres vont à qui manque de places ; des groupes différents sont mis ensemble
    const m=[...new Set(occ.flatMap(r=>[r,...r.amis]))],a=new Map(m.map(r=>[r.id,[...r.propres]])),manque=r=>r.pers-a.get(r.id).reduce((x,i)=>x+S.parId.get(i).s,0);
    const nv=l.filter(t=>!S.sur.get(t.id).length);nv.forEach(t=>a.get([...m].sort((x,y)=>(a.get(x.id).length?1:0)-(a.get(y.id).length?1:0)||manque(y)-manque(x))[0].id).push(t.id));
    m.forEach(r=>{if(a.get(r.id).length!==r.propres.length)ops.push({t:'r',id:r.id,v:{tables:a.get(r.id)}})});
    if(occ.some(r=>!lies(r,occ[0])))ops.push(...opsLier(occ)[1]);
  }
  if(faire(ops,'Tables assemblées')){const ids=l.map(t=>t.id),ch=chevauchements(objets());outil='select';sel=ids;if(mode==='service'&&occ.length){selR=occ[0].id;sel=[]}rendre(true);montrer(ids);dessiner();surMessage(ids.some(i=>ch.has(i))?`Tables ensemble, mais elles touchent un autre objet${mode==='service'?' : ouvre « Modifier le plan » pour les décaler.':' : déplace le bloc.'}`:'Tables mises ensemble.',['Annuler',annuler])}
}
function separer(){
  if(selR)sel=[...(salle().L.find(x=>x.id===selR)?.tables||[])];
  const G=new Set(choisis().map(o=>o.g).filter(Boolean)),l=objets().filter(o=>G.has(o.g));if(!l.length)return surMessage('Ces tables ne sont pas assemblées.');const qui=l.flatMap(o=>salle().sur.get(o.id)||[])[0];
  if(modif(l,o=>({...(o.av?{x:o.av.x,y:o.av.y,r:o.av.r}:{}),g:null,av:null}),'Tables séparées'),true){if(mode==='service')sel=[];if(outil==='joindre')outil='select';rendre(true)}surMessage(qui?`Tables séparées, toujours réservées à ${nomsDe(qui)}.`:'Tables séparées, remises à leur place.',['Annuler',annuler]);
}

/* ---------- Actions du panneau ---------- */
const ACTIONS={
  fermer(){selR=null;sel=[];choix=null},finNum(){outil='select'},finJoindre(){outil='select';sel=[]},lier(){choisirAvec(selR);return true},delier(){delier(selR);return true},ensemble(){const S=salle(),r=S.L.find(x=>x.id===selR);return mettreEnsemble(selR,[...new Set(choix.flatMap(i=>S.sur.get(i)))].filter(x=>!lies(x,r)).map(x=>x.id),choix)},joindre(){sel=selR?[...(salle().L.find(x=>x.id===selR)?.tables||[])]:sel;selR=null;choix=null;outil='joindre'},asmA(){assembler('auto')},telok(){const r=R.get(selR);faire([{t:'r',id:selR,v:{telv:false}}],`Téléphone de ${titre(r.nom)} vérifié`)},attribuer(){return attribuer(selR,choix)},prendre(){return attribuer(selR,choix,true)},vider(){choix=[]},garder(){choix=null},
  changer(){choix=[]},liberer(){return attribuer(selR,[])},modifier(){return fiche(selR)},
  arrive(){const r=R.get(selR);faire([{t:'r',id:selR,v:{arrive:!r.arrive}}],`${titre(r.nom)} ${r.arrive?'non arrivé':'arrivé'}`)},
  annulerR(){const r=salle().L.find(x=>x.id===selR),id=selR;selR=null;choix=null;if(faire([{t:'r',id,v:{statut:'annulee',tables:[],arrive:false}},...opsDepart(r)],`Annulation de ${titre(r.nom)}`))surMessage(`Réservation ${titre(r.nom)} annulée${r.amis.length?', la table reste à '+r.amis.map(x=>titre(x.nom)).join(' et '):', table libérée'}.`,['Annuler',annuler])},
  retablir(){const r=R.get(selR);if(faire([{t:'r',id:selR,v:{statut:'ok'}}],`${titre(r.nom)} rétabli`)){choix=[];filtre='aplacer'}},
  effacer(){const r=R.get(selR),id=selR;selR=null;if(faire([{t:'r',id,v:null}],`${titre(r.nom)} effacé`))surMessage(`${titre(r.nom)} effacé.`,['Annuler',annuler])},
  nouveauIci(){return fiche(null,sel)},dupliquer,supprimer,tourner(){tourner(90)},asmH(){assembler('x')},asmV(){assembler('y')},asm0(){assembler()},separer,
  'rep-x'(){espacer('x')},'rep-y'(){espacer('y')},'esp-x'(){espacer('x',+$('p-ecart').value||0)},'esp-y'(){espacer('y',+$('p-ecart').value||0)}};
$('props').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.r)return choisirR(d.r);if(d.pose)return attribuer(d.pose,d.sur?[d.sur]:[...sel]);if(d.a==='nouveauCote')return fiche(null,[d.sur]);if(d.ids)return attribuer(selR,d.ids.split(','));
  if(d.a?.startsWith('al-'))return aligner(d.a.slice(3));
  if(d.a in ACTIONS){const x=ACTIONS[d.a]();if(x===undefined)rendre(true)}
});
$('props').addEventListener('change',e=>{
  const i=e.target.id,v=e.target.value.trim(),n=+v,O=objets(),o=choisis()[0],refus=t=>{surMessage(t);aRafraichir=false;rendre(true)};
  if(i==='p-W'||i==='p-H'){if(!(n>=300&&n<=6000))return refus('Entre 300 et 6000 cm.');return modif([O.find(x=>x.k==='salle')],()=>i==='p-W'?{w:n}:{h:n},'Dimensions de la salle')}
  if(!o||i==='p-ecart'||i==='p-prochain')return;
  if(i==='p-num'){if(!v||/[\s,;+/&]/.test(v))return refus('Numéro sans espace ni signe, par exemple 12 ou 12B.');const autre=O.find(x=>x.k==='table'&&x.id!==o.id&&norm(x.num)===norm(v));
    if(autre){if(faire([{t:'p',v:{[o.id]:{num:autre.num},[autre.id]:{num:o.num}}}],'Numéros échangés'))surMessage(`Les tables ${o.num} et ${autre.num} ont échangé leurs numéros.`,['Annuler',annuler]);aRafraichir=false;return rendre(true)}return modif([o],()=>({num:v.toUpperCase()}),`Table ${o.num} renumérotée`)}
  if(i==='p-n')return modif([o],()=>({n:v}),'Nom modifié');
  if(i==='p-s')return n>=1&&n<=60?modif([o],()=>({s:Math.round(n)}),'Nombre de places'):refus('Entre 1 et 60 places.');
  if(i==='p-chs')return v?modif(choisis().filter(x=>x.k==='table'),()=>({ch:v==='cuir'?'':v}),'Chaises modifiées'):0;
  if(i==='p-ch')return modif([o],()=>({ch:v==='cuir'?'':v}),'Chaises modifiées');
  if(i==='p-sa'||i==='p-sb'){const bx=o.f==='box';return modif([o],()=>({f:'rect',sa:i==='p-sa'?v:bx?'b':o.sa||'',sb:i==='p-sb'?v:bx?'b':o.sb||''}),'Assises modifiées')}
  if(i==='p-m')return modif([o],()=>({m:v}),'Aspect modifié');
  if(i==='p-d')return modif([o],()=>({d:v}),'Aspect modifié');
  if(i==='p-inv')return modif([o],()=>({inv:e.target.checked}),'Dossier retourné');
  if(i==='p-f'){const m=Math.max(o.w,o.h);return modif([o],()=>v==='arc'?{f:v,w:Math.max(m,240),h:Math.max(m,240),a:o.a||120,e:o.e||Math.max(10,Math.min(o.w,o.h,110))}:o.f==='arc'?(v==='rond'?{f:v}:{f:v,w:Math.min(o.w,300),h:Math.round(arcE(o))}):v==='rond'&&o.k==='table'?{f:v,w:Math.min(m,180),h:Math.min(m,180)}:v==='tete'?{f:v,w:Math.max(o.w,300),h:Math.min(o.h,90)}:o.f==='rond'&&o.k==='table'?{f:v,h:70}:{f:v},'Forme modifiée')}
  if(i==='p-bouts')return modif([o],()=>({bouts:e.target.checked}),'Chaises en bout');
  if(i==='p-r')return modif([o],()=>({r:((n%360)+360)%360}),'Rotation');
  if(!Number.isFinite(n)||v==='')return refus('Valeur incorrecte.');
  if(i==='p-a')return n>=20&&n<=360?modif([o],()=>({a:n}),'Ouverture de l’arc'):refus('Entre 20 et 360 degrés.');
  if(i==='p-e')return n>=6&&n<=Math.min(o.w,o.h)/2-4?modif([o],()=>({e:n}),'Épaisseur'):refus(`Entre 6 et ${Math.floor(Math.min(o.w,o.h)/2-4)} cm pour ce cercle.`);
  if(i==='p-w'||i==='p-h')return n>=5&&n<=5000?modif([o],()=>({[i[2]]:n}),'Dimensions'):refus('Entre 5 et 5000 cm.');
  if(i==='p-x'||i==='p-y')return modif([o],()=>({[i[2]]:n}),'Position');
});
$('props').addEventListener('input',e=>{if(e.target.id==='p-prochain')prochain=e.target.value});
$('props').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT')e.target.blur()});

/* ---------- Gestes : déplacer, redimensionner, zoomer ---------- */
let geste=null;const doigts=new Map;
const monde=e=>{const b=$('plan').getBoundingClientRect();return[(e.clientX-b.left-cam.x)/cam.k,(e.clientY-b.top-cam.y)/cam.k]};
let image=0;const plusTard=()=>{image||=requestAnimationFrame(()=>{image=0;if(geste)dessiner()})};
$('plan').addEventListener('pointerdown',e=>{
  if(document.activeElement&&document.activeElement!==document.body&&/INPUT|SELECT/.test(document.activeElement.tagName))document.activeElement.blur();
  doigts.set(e.pointerId,[e.clientX,e.clientY]);$('plan').setPointerCapture(e.pointerId);
  if(doigts.size===2){tmp=null;reperes=[];const[a,b]=[...doigts.values()];geste={t:'pince',d:Math.hypot(a[0]-b[0],a[1]-b[1]),k:cam.k,m:[(a[0]+b[0])/2,(a[1]+b[1])/2]};return dessiner()}
  if(doigts.size>2)return;
  const sous=document.elementsFromPoint(e.clientX,e.clientY).find(x=>x.closest('#plan [data-o]')),cible=sous?.closest('[data-o]').dataset.o,h=e.shiftKey?null:e.target.closest('[data-h]')?.dataset.h,[x,y]=monde(e),pan=outil==='main'||outil==='numero'||outil==='joindre'||espace||e.button===1;
  geste={t:'pan',x:e.clientX,y:e.clientY,cx:cam.x,cy:cam.y,cible,maj:e.shiftKey,bouge:false};
  if(mode!=='plan'||pan||!pret())return;
  if(h){const o=choisis()[0];geste=h==='r'?{...geste,t:'tourne',o}:{...geste,t:'taille',o,s:h.split(',').map(Number)};return}
  if(cible){geste={...geste,t:'deplace',wx:x,wy:y};return}
  if(e.pointerType==='mouse'||outil==='multi')geste={...geste,t:'cadre',wx:x,wy:y,avant:e.shiftKey||outil==='multi'?[...sel]:[]};
});
$('plan').addEventListener('pointermove',e=>{
  if(!doigts.has(e.pointerId)||!geste)return;doigts.set(e.pointerId,[e.clientX,e.clientY]);
  if(geste.t==='pince'){if(doigts.size<2)return;const[a,b]=[...doigts.values()],r=$('plan').getBoundingClientRect(),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];cam.x+=m[0]-geste.m[0];cam.y+=m[1]-geste.m[1];geste.m=m;return zoomer(geste.k*Math.hypot(a[0]-b[0],a[1]-b[1])/geste.d,m[0]-r.left,m[1]-r.top)}
  const dx=e.clientX-geste.x,dy=e.clientY-geste.y;if(!geste.bouge&&Math.hypot(dx,dy)<(e.pointerType==='mouse'?4:9))return;
  if(!geste.bouge){geste.bouge=true;if(geste.t==='deplace'){const en=ensemble(geste.cible,objets().filter(o=>o.k==='table'));if(!sel.includes(geste.cible))sel=geste.maj?[...sel,...en]:en;geste.l=choisis();geste.c=cadre(geste.l);const S=new Set(sel);geste.autres=objets().filter(o=>!S.has(o.id)&&o.k!=='salle').map(o=>cadre([o]));const s=objets().find(o=>o.k==='salle');geste.autres.push({x1:0,x2:s.w,cx:s.w/2,y1:0,y2:s.h,cy:s.h/2,w:s.w,h:s.h})}}
  const[x,y]=monde(e);
  if(geste.t==='pan'){cam.x=geste.cx+dx;cam.y=geste.cy+dy;return cadrer()}
  if(geste.t==='deplace'){
    let mx=Math.round((x-geste.wx)/5)*5,my=Math.round((y-geste.wy)/5)*5;const c=geste.c,seuil=7/cam.k;reperes=[];
    if(!e.altKey)for(const[axe,brut]of[['x',x-geste.wx],['y',y-geste.wy]]){ // repères d'alignement
      let best=null;for(const a of geste.autres)for(const p of[axe+'1','c'+axe,axe+'2'])for(const q of[axe+'1','c'+axe,axe+'2']){if((p[0]==='c')!==(q[0]==='c'))continue;const d=a[q]-(c[p]+brut);if(Math.abs(d)<seuil&&(!best||Math.abs(d)<Math.abs(best.d)))best={d,v:a[q],a}}
      if(best){axe==='x'?mx=brut+best.d:my=brut+best.d;geste['rep'+axe]=best}else geste['rep'+axe]=null}
    if(geste.repx){const b=geste.repx;reperes.push([b.v,Math.min(b.a.y1,c.y1+my),b.v,Math.max(b.a.y2,c.y2+my)])}if(geste.repy){const b=geste.repy;reperes.push([Math.min(b.a.x1,c.x1+mx),b.v,Math.max(b.a.x2,c.x2+mx),b.v])}
    tmp={mouvement:true,v:new Map(geste.l.map(o=>[o.id,{x:Math.round(o.x+mx),y:Math.round(o.y+my)}]))};return plusTard();
  }
  if(geste.t==='tourne'){const o=geste.o,pas=e.shiftKey?1:15;tmp={v:new Map([[o.id,{r:((Math.round((Math.atan2(y-o.y,x-o.x)*180/Math.PI+90)/pas)*pas)%360+360)%360}]])};return plusTard()}
  if(geste.t==='taille'){
    const o=geste.o,[sx,sy]=geste.s,[lx,ly]=versLocal(o,x,y),pas=v=>Math.round(v/5)*5,min=o.k==='table'?40:5;let w=sx?Math.max(min,pas(sx*lx+o.w/2)):o.w,h=sy?Math.max(min,pas(sy*ly+o.h/2)):o.h;
    if(o.f==='rond'&&o.k==='table')w=h=sx?w:h;const[nx,ny]=versMonde(o,sx*(w-o.w)/2,sy*(h-o.h)/2);
    tmp={v:new Map([[o.id,{w,h,x:Math.round(nx*2)/2,y:Math.round(ny*2)/2}]])};return plusTard();
  }
  if(geste.t==='cadre'){const x1=Math.min(x,geste.wx),x2=Math.max(x,geste.wx),y1=Math.min(y,geste.wy),y2=Math.max(y,geste.wy);
    const T=objets(),d=T.filter(o=>o.k!=='salle').filter(o=>{const c=cadre([o]);return c.x1>=x1&&c.x2<=x2&&c.y1>=y1&&c.y2<=y2}).flatMap(o=>o.k==='table'?ensemble(o.id,T.filter(t=>t.k==='table')):[o.id]);
    sel=[...new Set([...geste.avant,...d])];dessiner();$('monde').insertAdjacentHTML('beforeend',`<rect class="lasso" x="${x1}" y="${y1}" width="${x2-x1}" height="${y2-y1}" style="stroke-width:${1.2/cam.k}"/>`)}
});
function finGeste(e){
  doigts.delete(e.pointerId);if(!geste)return;const g=geste;
  if(g.t==='pince'){if(!doigts.size)geste=null;return}
  geste=null;reperes=[];const t=tmp;tmp=null;
  if(e.type==='pointercancel')return rendre(true);
  if(!g.bouge){if(g.cible)toucher(g.cible,g.maj||outil==='multi');else if(!g.maj&&!choix&&outil!=='joindre'&&g.t!=='tourne'&&g.t!=='taille'){sel=[];selR=null;rendre(true)}else rendre(true);return}
  if(t){const v=Object.fromEntries(t.v);faire([{t:'p',v}],{deplace:'Déplacement',tourne:'Rotation',taille:'Dimensions'}[g.t])}
  rendre(true);
}
$('plan').addEventListener('pointerup',finGeste);$('plan').addEventListener('pointercancel',finGeste);
$('plan').addEventListener('wheel',e=>{e.preventDefault();const b=$('plan').getBoundingClientRect();if(e.ctrlKey||e.metaKey)zoomer(cam.k*Math.exp(-e.deltaY/250),e.clientX-b.left,e.clientY-b.top);else{cam.x-=e.shiftKey?e.deltaY:e.deltaX;cam.y-=e.shiftKey?0:e.deltaY;cadrer()}},{passive:false});
$('z-moins').onclick=()=>zoomer(cam.k/1.25);$('z-plus').onclick=()=>zoomer(cam.k*1.25);$('z-pc').onclick=()=>ajuster(false);$('z-tout').onclick=()=>ajuster(true);
let largeur=0;const ro=new ResizeObserver(()=>{const w=$('plan').clientWidth;if(w&&Math.abs(w-largeur)>60&&!geste){largeur=w;ajuster(false)}else if(w&&camPrete&&!geste)resserrer()});ro.observe($('plan'));

/* ---------- Bulle : qui occupe la table survolée ---------- */
let bulleId=null;
const cacherBulle=()=>{bulleId=null;$('bulle').hidden=true};
$('plan').addEventListener('pointermove',e=>{
  const id=e.pointerType==='mouse'&&!geste&&!e.buttons?e.target.closest?.('.t[data-o]')?.dataset.o:null;if(!id)return bulleId&&cacherBulle();
  const b=$('bulle'),c=$('centre').getBoundingClientRect();
  if(id!==bulleId){const S=salle(),t=S.parId.get(id);if(!t)return cacherBulle();const l=S.sur.get(id);bulleId=id;b.hidden=false;
    b.innerHTML=`<b>Table ${esc(t.num)}</b> <span>${pl(t.s,'place')}${l.length&&partage(t,l)&&resteA(t,l)>0?`, encore ${resteA(t,l)} libre${resteA(t,l)>1?'s':''}`:''}</span><br>${l.length?l.map(r=>`${esc(complet(r))}, ${r.pers} pers.${r.arrive?' (arrivé)':r.statut==='attente'?' (à confirmer)':''}`).join('<br>'):'Libre'}`}
  const x=e.clientX-c.left,y=e.clientY-c.top,w=b.offsetWidth,h=b.offsetHeight;b.style.transform=`translate(${Math.round(x+16+w>c.width?x-w-10:x+16)}px,${Math.round(y+20+h>c.height?y-h-10:y+20)}px)`;
});
$('plan').addEventListener('pointerleave',cacherBulle);$('plan').addEventListener('pointerdown',cacherBulle);

/* ---------- Clavier ---------- */
addEventListener('keydown',e=>{
  const c=e.ctrlKey||e.metaKey,k=e.key.toLowerCase(),champ=/INPUT|SELECT|TEXTAREA/.test(e.target.tagName);
  if(document.querySelector('dialog[open]'))return;
  // Dans le tableau : Ctrl + Z corrige d'abord la frappe en cours, puis annule la dernière modification enregistrée
  if(c&&(k==='z'||k==='y')&&e.target.closest('#corps-f')&&caseIntacte(e.target)){e.preventDefault();k==='y'||e.shiftKey?retablir():annuler();return caseIntacte(e.target,true)}
  if(c&&k==='z'&&!champ){e.preventDefault();return e.shiftKey?retablir():annuler()}if(c&&k==='y'&&!champ){e.preventDefault();return retablir()}
  if(c&&!e.shiftKey&&!e.altKey&&'cxv'.includes(k)&&page==='plan'&&(!champ||e.target.tagName==='SELECT')&&!String(getSelection())){
    if(mode==='plan'){e.preventDefault();return k==='c'?copier():k==='x'?couper():collerIci()}
    if(sel.length||presse){e.preventDefault();return surMessage('Pour copier ou coller des tables, ouvre « Modifier le plan ».',['Ouvrir',()=>{const s=sel;mode='plan';selR=null;choix=null;outil='select';sel=s;rendre(true)}])}
  }
  if(champ)return;
  if(k==='escape'){sel=[];selR=null;choix=null;if(outil==='numero'||outil==='joindre')outil='select';return rendre(true)}
  const o=e.target.closest?.('#plan [data-o]');if(o&&(k==='enter'||k===' ')){e.preventDefault();return toucher(o.dataset.o,e.shiftKey)}
  if(k===' '&&!/BUTTON|SUMMARY/.test(e.target.tagName)){e.preventDefault();espace=true;return}
  if(k==='+'||k==='=')return zoomer(cam.k*1.25);if(k==='-')return zoomer(cam.k/1.25);
  if(mode!=='plan')return;
  if(c&&k==='a'){e.preventDefault();sel=objets().filter(x=>x.k==='table').map(x=>x.id);return rendre(true)}if(c&&k==='d'){e.preventDefault();return dupliquer()}if(c&&k==='g'){e.preventDefault();return e.shiftKey?separer():assembler()}
  if(k==='delete'||k==='backspace'){e.preventDefault();return supprimer()}if(k==='r'&&!c)return tourner(90);
  const d={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]}[k];if(d&&sel.length){e.preventDefault();const p=e.shiftKey?25:5;modif(choisis(),o=>({x:o.x+d[0]*p,y:o.y+d[1]*p}),'Déplacement')}
});
addEventListener('keyup',e=>{if(e.key===' ')espace=false});

/* ---------- Barres et liste ---------- */
document.addEventListener('click',e=>{
  const b=e.target.closest('button'),d=b?.dataset||{};
  document.querySelectorAll('details.menu[open]').forEach(m=>{if(!m.contains(e.target)||b)m.open=false});
  if(d.mode){if($('fiche').open)$('fiche').close();mode=d.mode;page='plan';selR=null;choix=null;sel=[];outil='select';vue='plan';rendre(true)}
  if(d.page)allerA(d.page);
  if(d.vue){if(page!=='plan')allerA('plan');vue=d.vue;rendre(true)}if(d.outil){if(d.outil==='joindre'&&$('fiche').open)return surMessage('Enregistre d’abord la réservation ouverte.');outil=outil===d.outil&&['numero','joindre'].includes(outil)?'select':d.outil;if(outil==='numero'){sel=[];dernierNum=null}if(outil==='joindre'){const S=salle();sel=(selR?S.L.find(x=>x.id===selR)?.tables||[]:sel).filter(i=>S.parId.has(i));selR=null;choix=null;vue='plan'}rendre(true)}
  if(d.modele){const[,w,h,s,f,x]=MODELES[+d.modele];ajouter({k:'table',w,h,s,f,...x})}
  if(d.piece){const p=CATALOGUE.flatMap(c=>c[1]).find(x=>x[0]===d.piece);if(p)ajouter({n:'',f:'rect',...p[2]})}
  if(d.ev&&d.ev!==ev){if(enCours||fileAttente.length)return surMessage('Enregistrement en cours, réessaie dans un instant.');ouvrir(d.ev)}
});
// Vignette d'un modèle : le vrai dessin du plan, cadré sur l'objet
function vignette(o){
  const T=o.k==='table',m=T?58:o.k==='porte'?24:10,d={x:0,y:0,r:0,id:'',...o};let x=-o.w/2-m,y=-o.h/2-m,W=o.w+2*m,H=o.h+2*m;
  if(o.f==='arc'&&o.a<=180){const q=rad(o.a/2);W=o.w*Math.sin(q)+2*m;x=-W/2;H=o.h/2-(o.h/2-o.e)*Math.cos(q)+2*m}
  const c=T?dessinTable({...d,num:''},{cls:'libre',l1:'',nom:'',bas:'',voisins:[],titre:''}):dessinElement({...d,n:o.k==='texte'?'Abc':''});
  return`<svg class="plan vg" viewBox="${x.toFixed(0)} ${y.toFixed(0)} ${W.toFixed(0)} ${H.toFixed(0)}" aria-hidden="true">${c.replace(/ (data-o|tabindex|role|aria-label)="[^"]*"/g,'')}</svg>`;
}
$('menu-tables').className=$('menu-elements').className='bib';
$('menu-tables').innerHTML=`<div class="gr">${MODELES.map((m,i)=>`<button data-modele="${i}">${vignette({k:'table',w:m[1],h:m[2],s:m[3],f:m[4],...m[5]})}<span>${m[0]}</span></button>`).join('')}</div>`;
$('menu-elements').innerHTML=CATALOGUE.map(([t,l])=>`<h4>${t}</h4><div class="gr">${l.map(([k,n,o])=>`<button data-piece="${k}">${vignette(o)}<span>${n}</span></button>`).join('')}</div>`).join('');
$('b-annuler').onclick=annuler;$('b-retablir').onclick=retablir;$('b-dup').onclick=dupliquer;$('b-tour').onclick=()=>tourner(90);$('b-sup').onclick=supprimer;$('b-sep').onclick=separer;
$('b-ajout').onclick=()=>fiche(null);
$('x-pdf').onclick=exporterPdf;$('x-png').onclick=exporterImage;$('x-xls').onclick=exporterExcel;$('x-imp').onclick=()=>$('fichier').click();
$('q').addEventListener('input',e=>{recherche=e.target.value.trim();$('q-f').value=e.target.value;rendre()});
$('q').addEventListener('keydown',e=>{if(e.key==='Enter'){const r=$('corps').querySelector('[data-r]');if(r&&recherche)choisirR(r.dataset.r)}});
$('tri').addEventListener('change',e=>{tri=e.target.value;rendre()});
['filtres','filtres-plus'].forEach(i=>$(i).addEventListener('click',e=>{const f=e.target.closest('button')?.dataset.f;if(f){filtre=f;rendre(true)}}));
$('al-l').addEventListener('click',e=>{const r=e.target.closest('button')?.dataset.r;if(r)choisirR(r)});
// L'apparence suit le réglage de Claude ou de l'appareil, sauf si on l'a changée ici
const racine=document.documentElement,sombre=()=>{const c=racine.classList;return c.contains('sombre')||!c.contains('claire')&&(racine.dataset.theme?racine.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches)};
const peindreTheme=()=>$('b-theme').textContent=sombre()?'Apparence claire':'Apparence sombre';peindreTheme();$('m-plus').addEventListener('toggle',peindreTheme);
$('b-theme').onclick=()=>{const a=sombre()?'claire':'sombre';racine.classList.remove('claire','sombre');racine.classList.add(a);try{localStorage.setItem('apparence',a)}catch(e){}peindreTheme()};
$('corps').addEventListener('click',e=>{const r=e.target.closest('[data-r]');if(r&&e.target.tagName!=='INPUT')choisirR(r.dataset.r)});
$('corps').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT')e.target.blur()});
$('corps').addEventListener('change',e=>{
  const id=e.target.closest('[data-r]').dataset.r,S=salle(),{ids,non}=lireTables(e.target.value,S.T);aRafraichir=true;
  if(non.length)return surMessage(`Table ${non.join(', ')} introuvable sur le plan.`);
  attribuer(id,ids);
});

/* ---------- Fiche réservation ---------- */
const CHAMPS=['nom','prenom','pers','enf','tables','tel','heure','acompte','paie','prio','statut','note'];let ficheTags=new Set,ficheProp=null,ficheAvec=new Set;
function fiche(id,ids,val){
  const S=salle(),r=id&&S.L.find(x=>x.id===id);ficheId=r?.id||null;ficheAvec=new Set;
  const v=val||{nom:r&&titre(r.nom),prenom:r?.prenom,pers:r?.pers,tel:r?.tel,heure:r?.heure,enf:r?.enf||'',acompte:r?.acompte||'',paie:r?.paie||'',tags:r?.tags,prio:r?.prio||Math.max(0,...S.L.map(x=>x.prio))+1,statut:r?.statut||'ok',note:r?.note,tables:nums(ids||r?.tables||[],S.parId),telv:r?.telv};
  CHAMPS.forEach(k=>$('f-'+k).value=v[k]??'');$('f-telv').checked=!!v.telv;$('f-titre').textContent=r?'Modifier la réservation':'Nouvelle réservation';$('f-err').hidden=true;ficheTags=new Set(Array.isArray(v.tags)?v.tags:[]);$('f-encore').hidden=!!r;
  // Panneau à côté du plan (et non par-dessus) : on voit la salle et on touche les tables pour les choisir
  mode='service';outil='select';selR=null;choix=null;if(compact())vue='plan';const d=$('fiche');d.classList.remove('pioche');d.style.setProperty('--haut',document.querySelector('header').offsetHeight+'px');if(!d.open)d.show();d.scrollTop=0;ficheAide();if(!compact())$('f-nom').focus({preventScroll:true});return true;
}
document.querySelectorAll('[data-ferme]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
// Aides de saisie : doublon possible, tables proposées, particularités
function ficheAide(){
  const S=salle(),g=k=>$('f-'+k).value.trim(),pers=Math.round(+g('pers'))||0,nom=norm(g('nom')),pre=norm(g('prenom')),tel=g('tel').replace(/\D/g,'');
  $('f-tags').innerHTML=Object.entries(TAGS).map(([k,n])=>`<button type="button" data-tag="${k}" aria-pressed="${ficheTags.has(k)}">${n}</button>`).join('');
  const d=S.actives.find(x=>x.id!==ficheId&&((nom.length>1&&norm(x.nom)===nom&&(!pre||!x.prenom||norm(x.prenom)===pre))||(tel.length>7&&String(x.tel||'').replace(/\D/g,'')===tel)));
  $('f-double').hidden=!d;$('f-double').innerHTML=d?`Déjà une réservation : <b>${esc(complet(d))}</b>, ${pl(d.pers,'personne')}${d.tables.length?', table '+esc(nums(d.tables,S.parId)):''}. <button type="button" data-voir="${esc(d.id)}">Voir sa fiche</button>`:'';
  const moi=S.L.find(x=>x.id===ficheId)||{id:'',amis:[]},total=pers+[...new Set([...moi.amis,...S.L.filter(x=>ficheAvec.has(x.id))])].reduce((a,x)=>a+x.pers,0);
  const c=pers>0?conseils({id:ficheId||'',avec:moi.avec,pers:total},S):[],ici=norm(g('tables')).replace(/\s/g,''),{ids,non}=lireTables(g('tables'),S.T),tenues=[...new Set(ids.flatMap(i=>S.sur.get(i)))].filter(x=>!lies(x,moi)),cote=aCote(S,ids,tenues,total),cap=cote?resteA(S.parId.get(ids[0]),tenues):ids.reduce((a,i)=>a+S.parId.get(i).s,0),pris=cote?[]:tenues.filter(x=>!ficheAvec.has(x.id)),avec=S.L.filter(x=>ficheAvec.has(x.id)&&ids.some(i=>x.tables.includes(i)));
  const souci=non.length?`Table ${non.join(', ')} introuvable sur le plan.`:pris.length?`Déjà attribuée à ${complet(pris[0])}.`:ids.length&&pers&&cap<total?`${pl(cap,'place')} : il en manque ${total-cap}${total>pers?` pour les ${total} personnes`:''}. Touche une table voisine pour l’ajouter.`:'';
  $('f-cap').className=souci?'avis':'mut';$('f-cap').textContent=(avec.length?`Ensemble avec ${avec.map(complet).join(', ')}, chacun garde son nom. `:'')+(souci||(cote?`Table partagée avec ${groupesDe(tenues).map(nomsDe).join(', ')} : ${pl(cap,'place libre','places libres')}${pers?' pour '+total:''}. Chacun garde son nom.`:ids.length?`${pl(cap,'place')}${pers?' pour '+total:''}.`:''));$('f-cap').hidden=!$('f-cap').textContent;if(pris.length&&!non.length)$('f-cap').insertAdjacentHTML('beforeend',` <button type="button" data-avecpris="${esc(pris.map(x=>x.id).join())}">Les mettre ensemble</button>`);
  $('f-choix').textContent=ids.length?`Table ${nums(ids,S.parId)} · ${souci||pl(cap,'place')+(pers?' pour '+pers:'')}`:'Touche une table sur le plan';$('f-res').textContent=page==='plan'||ids.length?$('f-choix').textContent:'Table à choisir maintenant ou plus tard';
  ficheProp=new Set(c.flatMap(x=>x.ids));sel=ids;rendre();
  $('f-props').innerHTML=!pers?'':c.length?`<span>Libres pour ${total} :</span>`+c.map(x=>{const n=nums(x.ids,S.parId);return`<button type="button" data-prop="${esc(n)}" aria-pressed="${norm(n).replace(/\s/g,'')===ici}">${esc(n)} <small>${x.avec?`avec ${esc(x.avec)}`:`${x.s} pl.`}</small></button>`}).join(''):'<span>Aucune table libre de cette taille. Laisse vide pour placer plus tard.</span>';
}
// La table choisie est une table de 4 où il reste de la place pour cette petite réservation (et on n'a pas demandé à les lier)
const aCote=(S,ids,tenues,pers)=>ids.length===1&&tenues.length>0&&!tenues.some(x=>ficheAvec.has(x.id))&&partage(S.parId.get(ids[0]),tenues,{pers});
function valider(encore){
  const g=k=>$('f-'+k).value.trim(),S=salle(),err=t=>{$('f-err').textContent=t;$('f-err').hidden=false},{ids,non}=lireTables(g('tables'),S.T),id=ficheId||nouvelId();
  if(!g('nom'))return err('Il manque le nom.');if(!(+g('pers')>=1))return err('Il manque le nombre de personnes.');
  const enf=Math.max(0,Math.round(+g('enf')||0)),acompte=Math.max(0,Math.round((+g('acompte')||0)*100)/100);if(enf>+g('pers'))return err('Il y a plus d’enfants que de personnes.');
  if(non.length)return err(`Table ${non.join(', ')} introuvable sur le plan.`);
  const r0=S.L.find(x=>x.id===id),la=[...new Set(ids.flatMap(i=>S.sur.get(i)))].filter(x=>!r0||!lies(x,r0)),tenues=aCote(S,ids,la,Math.round(+g('pers'))+(r0?.amis||[]).reduce((a,x)=>a+x.pers,0))?[]:la,pris=tenues.filter(x=>!ficheAvec.has(x.id));if(pris.length&&g('statut')!=='annulee')return err(`Table déjà attribuée à ${titre(pris[0].nom)}. Choisis-en une autre, mets-les ensemble ou laisse vide.`);
  const o={nom:g('nom').toUpperCase(),prenom:g('prenom'),pers:Math.round(+g('pers')),enf,tel:g('tel'),telv:$('f-telv').checked,heure:g('heure'),acompte,paie:g('paie'),tags:Object.keys(TAGS).filter(k=>ficheTags.has(k)),prio:Math.max(1,Math.round(+g('prio')||1)),statut:g('statut'),note:g('note'),tables:g('statut')==='annulee'?[]:ids};
  if(!ficheId)o.cree=Date.now();
  const ops=[{t:'r',id,v:o}],annule=o.statut==='annulee',ami=[...(r0?.amis||[])],nv=ids.filter(i=>!tenues.some(x=>x.tables.includes(i)));
  if(annule){if(r0)ops.push(...opsDepart(r0))}
  else if(r0&&[...ids].sort().join()===[...r0.tables].sort().join())delete o.tables; // rien de changé : chacun garde sa table
  else{const m=repartir([{id,pers:o.pers},...ami],nv,S);o.tables=m.get(id);ami.forEach(x=>ops.push({t:'r',id:x.id,v:{tables:m.get(x.id)}}))}
  if(!annule&&tenues.length){const[g,l]=opsLier([...(r0?[r0]:[]),...tenues]);o.avec=g;ops.push(...l.filter(x=>x.id!==id))}
  if(!faire(ops,ficheId?`${titre(o.nom)} modifié`:`${titre(o.nom)} ajouté`))return err('Pas enregistré. Réessaie dans un instant.');
  $('fiche').close();surMessage(ficheId?`${titre(o.nom)} modifié.`:`${titre(o.nom)} ajouté, n° ${o.prio}.`,['Annuler',annuler]);if(encore){rendre(true);fiche(null)}else if(page!=='plan'){rendre(true);montrerLigne(id)}else choisirR(id);
}
$('form').addEventListener('submit',e=>{e.preventDefault();valider()});
$('fiche').addEventListener('close',()=>{if($('fiche').open)return;ficheProp=null;sel=[];if(page==='plan'&&ficheId&&!selR&&R.has(ficheId))selR=ficheId;rendre(true)});
$('fiche').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();const d=$('fiche');d.classList.contains('pioche')?d.classList.remove('pioche'):d.close()}});
$('form').addEventListener('input',e=>{if(['f-nom','f-prenom','f-tel','f-pers','f-tables'].includes(e.target.id))ficheAide()});
$('form').addEventListener('click',e=>{
  const b=e.target.closest('button[type=button]'),d=b?.dataset;if(!d)return;
  if(d.pas){const i=$('f-pers');i.value=Math.max(1,Math.min(300,(Math.round(+i.value)||0)+ +d.pas));ficheAide()}
  if(d.tag){ficheTags.has(d.tag)?ficheTags.delete(d.tag):ficheTags.add(d.tag);b.setAttribute('aria-pressed',ficheTags.has(d.tag))}
  if(d.prop){$('f-tables').value=b.getAttribute('aria-pressed')==='true'?'':d.prop;ficheAide()}
  if(d.avecpris){d.avecpris.split(',').forEach(i=>ficheAvec.add(i));ficheAide()}
  if(d.voir){$('fiche').close();choisirR(d.voir)}
  if(b.id==='f-pioche'){$('fiche').classList.add('pioche');vue='plan';page='plan';rendre(true)}
  if(b.id==='f-retour')$('fiche').classList.remove('pioche');
  if(b.id==='f-encore')valider(true);
});
/* ---------- Événements ---------- */
const dateFr=d=>{const[a,m,j]=String(d||'').split('-').map(Number);return a?new Date(a,m-1,j).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}):''};
function peindreMenuEv(){$('menu-ev').innerHTML=evenements().map(e=>`<button data-ev="${esc(e.id)}" aria-pressed="${e.id===ev}">${esc(e.nom)}<small>${dateFr(e.date)}</small></button>`).join('')+'<hr><button id="ev-ren">Renommer cet événement</button><button id="ev-new">Nouvel événement</button>'}
let evNouveau=true;
$('menu-ev').addEventListener('click',e=>{const i=e.target.closest('button')?.id;if(!['ev-new','ev-ren'].includes(i))return;evNouveau=i==='ev-new';$('ev-titre').textContent=evNouveau?'Nouvel événement':'Renommer l’événement';$('ev-f-nom').value=evNouveau?'':evenement().nom;$('ev-f-date').value=evNouveau?'':evenement().date||'';$('ev-info').hidden=!evNouveau;$('ev-dlg').showModal()});
$('ev-form').addEventListener('submit',e=>{
  e.preventDefault();const nom=$('ev-f-nom').value.trim(),date=$('ev-f-date').value;if(!nom||!date)return;const id=evNouveau?'e'+nouvelId():ev,ops=[{t:'e',id,v:{nom,date}}];
  if(evNouveau){const v={};for(const k in P)v[k]=P[k]===null?null:{...P[k]};ops.push({t:'p',ev:id,v})}
  if(!faire(ops,'Événement',true))return;$('ev-dlg').close();
  if(evNouveau){const attendre=()=>enCours||fileAttente.length?setTimeout(attendre,120):ouvrir(id);attendre()}else rendre(true);
});

/* ---------- Import ---------- */
$('fichier').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;if(!pret())return surMessage('Les données ne sont pas encore chargées.');
  try{const x=await lireFichier(f);if(x.erreur)return surMessage(x.erreur);importe=x.ops;$('i-ok').hidden=!x.ops.length;
    $('i-txt').innerHTML=`<p><b>${x.nv}</b> à ajouter, <b>${x.md}</b> à mettre à jour.</p><p>Les groupes absents du fichier restent dans la liste.</p>${x.ig?`<p class="avis">${pl(x.ig,'ligne')} sans nombre de personnes ou en double : non importé.</p>`:''}${x.non.length?`<p class="avis">Table inconnue ou déjà prise, à placer à la main : ${esc(x.non.join(', '))}</p>`:''}`;$('imp').showModal();
  }catch(err){surMessage('Ce fichier n’a pas pu être lu. Il faut un fichier .xlsx ou .csv.')}
};
$('i-ok').onclick=()=>{$('imp').close();if(faire(importe,'Import de la liste'))surMessage('Liste importée.',['Annuler',annuler]);rendre(true)};
addEventListener('claude:export',e=>{const S=salle();e.detail.setRows('#table-r',S.L.map(r=>({'Priorité':r.prio,Nom:r.nom,'Prénom':r.prenom||'',Personnes:r.pers,'N° de table':nums(r.tables,S.parId),'Téléphone':r.tel||'',Statut:libelleStatut(r),Remarque:r.note||''})))});

/* ---------- Démarrage ---------- */
brancherFeuille();
const chaud=window.claude?.hot;let repris=null;
chaud?.snapshot?.(()=>({mode,vue,page,ligne:Object.fromEntries(COLS.map(([k])=>[k,$('n-'+k).value])),cam:{...cam},recherche,f:$('fiche').open?{id:ficheId,val:{...Object.fromEntries(CHAMPS.map(k=>[k,$('f-'+k).value])),telv:$('f-telv').checked,tags:[...ficheTags]}}:null}));
function reprendreFiche(){if(repris&&pret()){const f=repris;repris=null;fiche(f.id,null,f.val)}}
const reprendre=d=>{if(d){if(d.mode)mode=d.mode;if(d.vue)vue=d.vue;if(PAGES.includes(d.page))page=d.page;if(d.ligne)for(const k in d.ligne)if($('n-'+k))$('n-'+k).value=d.ligne[k];if(d.recherche)$('q').value=$('q-f').value=recherche=d.recherche;repris=d.f}rendre()};
if(chaud?.ready)chaud.ready(reprendre);else reprendre(chaud?.data);
window.claude?.use?.('downloads').then(x=>telech=x);
demarrer();
