/* Excel, PDF à imprimer, image, import */
let telech=null, lib=null;
const chargerExcel=()=>lib??=new Promise((ok,ko)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js';s.onload=()=>ok(window.ExcelJS);s.onerror=()=>{lib=null;ko(Error('réseau'))};document.head.append(s)});
const nomFichier=(a,x)=>`${a}_${evenement().date||'sans-date'}.${x}`;
async function livrer(filename,data){
  if(!telech)return surMessage('Le téléchargement n’est pas disponible ici : ouvre la page dans claude.ai.');
  try{await telech.save({filename,data});surMessage('Fichier prêt : '+filename)}catch(e){if(e?.code!=='declined')surMessage('Le fichier n’a pas pu être enregistré.')}
}
const libelleStatut=r=>r.statut==='annulee'?'Annulée':r.arrive?'Arrivé':r.statut==='attente'?'À confirmer':'Réservée';

async function exporterExcel(){
  surMessage('Préparation du fichier Excel…');
  try{
    const X=await chargerExcel(),S=salle(),wb=new X.Workbook(),plein=c=>({type:'pattern',pattern:'solid',fgColor:{argb:c}}),num=t=>/^\d+$/.test(t)?+t:t;
    const entete=(ws,n)=>{const r=ws.getRow(n);r.font={bold:true,color:{argb:'FFFFFFFF'}};r.eachCell(c=>c.fill=plein('FF253A4B'))},imp={orientation:'portrait',paperSize:9,fitToPage:true,fitToWidth:1,fitToHeight:0};
    const a=wb.addWorksheet('Réservations',{views:[{state:'frozen',ySplit:4}],pageSetup:imp});a.columns=[20,20,11,14,10,16,13,10,34,10,13,28,18,28].map(width=>({width}));
    a.getCell('A1').value='Planète Asiat, '+evenement().nom;a.getCell('A1').font={bold:true,size:15};
    const n=Math.max(5,S.actives.length+4);a.getRow(3).values=['Groupes',{formula:`COUNTA(A5:A${n})`,result:S.actives.length},'Couverts',{formula:`SUM(C5:C${n})`,result:S.couverts}];a.getRow(3).font={bold:true};
    a.getRow(4).values=['Nom','Prénom','Personnes','N° de table','Priorité','Téléphone','Statut','Heure','Remarque','Enfants','Caution (€)','Particularités','Payée en','Ensemble avec'];entete(a,4);
    S.actives.forEach(r=>{const w=a.addRow([r.nom,r.prenom||'',r.pers,num(nums(r.tables,S.parId)),r.prio||null,r.tel||'Non renseigné',libelleStatut(r),r.heure||'',r.note||'',r.enf||null,r.acompte||null,etiquettes(r).join(', '),PAIES[r.paie]||'',r.amis.map(complet).join(', ')]);w.getCell(4).fill=plein('FFFFF3D6');if(r.telv)w.getCell(6).fill=plein('FFFBDDB5')});a.autoFilter=`A4:N${n}`;
    const b=wb.addWorksheet('Tables',{views:[{state:'frozen',ySplit:1}],pageSetup:imp});b.columns=[12,10,34,12,12].map(width=>({width}));b.addRow(['N° de table','Places','Groupe','Personnes','Assemblée']);entete(b,1);
    [...S.T].sort(parNum).forEach(t=>{const l=S.sur.get(t.id);b.addRow([num(String(t.num)),t.s,l.map(complet).join(', '),l.reduce((x,r)=>x+r.pers,0)||null,t.g?'avec '+nums(ensemble(t.id,S.T).filter(i=>i!==t.id),S.parId):''])});
    const an=S.L.filter(r=>r.statut==='annulee');if(an.length){const c=wb.addWorksheet('Annulées');c.columns=[20,20,11,16].map(width=>({width}));c.addRow(['Nom','Prénom','Personnes','Téléphone']);entete(c,1);an.forEach(r=>c.addRow([r.nom,r.prenom||'',r.pers,r.tel||'']))}
    await livrer(nomFichier('Reservations_Planete_Asiat','xlsx'),await wb.xlsx.writeBuffer());
  }catch(e){surMessage('Le fichier Excel n’a pas pu être créé.')}
}

/* Plan au format A4, couleurs d'impression */
const ENCRE={fond:'#ffffff',sol:'#ffffff',mur:'#43303c',trait:'#7a6a74',chaise:'#ece7ea','chaise-t':'#9b8f96',dossier:'#bfb3ba',granit:'#43303c','granit-x':'#ffffff',inox:'#e6e9eb',etal:'#e6e9eb',plat:'#ffffff',or:'#ffd368','or-t':'#b98612',banq:'#f3c3ba','banq-t':'#e58b7b',bois:'#e2cfba',boisf:'#cdb9a3',orange:'#ffb26b',verre:'#dcebf0',vert:'#4fae7c',feuille:'#83cba2',haie:'#d5efdf',fin:'#b9adb4',meuble:'#f1f3f4',texte:'#1f1720',libre:'#ffffff','libre-t':'#7a6a74','libre-x':'#1f1720',res:'#2f5fe8','res-t':'#2049c4','res-x':'#ffffff',att:'#ffc233','att-t':'#dd9b06','att-x':'#402700',arr:'#0b8453','arr-t':'#066840','arr-x':'#ffffff',alerte:'#d6301c',sel:'#1769ff'};
const cssPlan=()=>document.getElementById('css-plan').textContent.replace(/var\(--p-([\w-]+)\)/g,(_,k)=>ENCRE[k]);
async function planEnImage(L=2480){
  const S=salle(),s=S.O.find(o=>o.k==='salle'),A=L/2480,H=Math.round(3508*A),z=(2480-2*130)/s.w,k=Math.min(z,(3508-560)/(s.h+90)),dx=(2480-s.w*k)/2;
  const tx=(x,y,t,fs,gras,anc='start',c='#1a2026')=>`<text x="${x}" y="${y}" font-family="Arial,Helvetica,sans-serif" font-size="${fs}" font-weight="${gras?700:400}" text-anchor="${anc}" fill="${c}">${esc(t)}</text>`;
  const leg=[['libre','Libre'],['res','Réservée'],['att','À confirmer'],['arr','Arrivés']].map(([c,n],i)=>`<rect x="${130+i*330}" y="282" width="34" height="34" fill="${ENCRE[c]}" stroke="#7a6a74" stroke-width="3"/>${tx(178+i*330,311,n,34)}`).join('');
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${L}" height="${H}" viewBox="0 0 2480 3508"><style>${cssPlan()}</style><rect width="2480" height="3508" fill="#fff"/>${tx(130,170,'Planète Asiat',72,1)}${tx(130,232,evenement().nom,42,0,'start','#56626b')}${tx(2350,170,`${S.couverts} couverts, ${pl(S.actives.length,'groupe')}`,46,1,'end')}${tx(2350,232,`${S.aPlacer.length} à placer · ${S.placesLibres} places libres sur ${S.cap}`,36,0,'end','#56626b')}${leg}<g class="plan" transform="translate(${dx} 370) scale(${k})">${dessinSalle(s)}${contenu(S,{image:true})}${dessinEchelle(s)}</g></svg>`;
  const i=new Image;i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await i.decode();
  const c=document.createElement('canvas');c.width=L;c.height=H;c.getContext('2d').drawImage(i,0,0,L,H);return c;
}
function listeEnImages(){
  const S=salle(),l=S.actives,par=46,pages=[],col=[[130,'N°'],[230,'Nom'],[980,'Pers.'],[1140,'Table'],[1460,'Téléphone'],[1840,'Statut et remarque']];
  for(let p=0;p*par<Math.max(1,l.length);p++){
    const c=document.createElement('canvas');c.width=2480;c.height=3508;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,2480,3508);
    const t=(x,y,s,f='400 36px',cl='#1a2026',m)=>{g.font=f+' Arial,Helvetica,sans-serif';g.fillStyle=cl;let u=String(s??'');if(m)while(g.measureText(u).width>m&&u.length>1)u=u.slice(0,-2)+'…';g.fillText(u,x,y)};
    t(130,170,'Liste des réservations','700 64px');t(130,232,`${evenement().nom}, page ${p+1}`,'400 40px','#56626b');
    g.fillStyle='#253a4b';g.fillRect(110,290,2260,66);col.forEach(([x,n])=>t(x,335,n,'700 36px','#fff'));
    l.slice(p*par,(p+1)*par).forEach((r,i)=>{const y=356+i*66;if(i%2){g.fillStyle='#f1f4f6';g.fillRect(110,y,2260,66)}t(130,y+45,r.prio||'');t(230,y+45,complet(r),'700 36px',undefined,720);t(980,y+45,r.pers);t(1140,y+45,nums(r.tables,S.parId)||'À placer','700 36px',r.tables.length?undefined:'#a3520a',300);t(1460,y+45,r.tel||'Non renseigné','400 36px',r.telv?'#a3520a':undefined);t(1840,y+45,[libelleStatut(r),r.amis.length?'avec '+r.amis.map(x=>titre(x.nom)).join(', '):'',r.heure,...etiquettes(r),r.acompte?'caution '+euros(r.acompte):'',r.note].filter(Boolean).join(' · '),'400 34px',undefined,510)});
    pages.push(c);
  }
  return pages;
}
/* PDF minimal : une image JPEG par page A4 */
async function fabriquerPdf(toiles){
  const enc=s=>Uint8Array.from(s,c=>c.charCodeAt(0)&255),morceaux=[],pos=[];let n=0;const add=x=>{const b=typeof x==='string'?enc(x):x;morceaux.push(b);n+=b.length},obj=(i,...c)=>{pos[i]=n;add(`${i} 0 obj\n`);c.forEach(add);add('\nendobj\n')};
  add('%PDF-1.4\n');obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,`<</Type/Pages/Count ${toiles.length}/Kids[${toiles.map((_,i)=>`${3+i*3} 0 R`).join(' ')}]>>`);
  for(let i=0;i<toiles.length;i++){const c=toiles[i],j=new Uint8Array(await(await new Promise(r=>c.toBlob(r,'image/jpeg',.93))).arrayBuffer()),k=3+i*3,flux='q 595.28 0 0 841.89 0 0 cm /I Do Q';
    obj(k,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I ${k+1} 0 R>>>>/Contents ${k+2} 0 R>>`);obj(k+1,`<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>\nstream\n`,j,'\nendstream');obj(k+2,`<</Length ${flux.length}>>\nstream\n${flux}\nendstream`)}
  const x=n,N=pos.length;add(`xref\n0 ${N}\n0000000000 65535 f \n${pos.slice(1).map(p=>String(p).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${N}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(morceaux,{type:'application/pdf'});
}
async function exporterPdf(){surMessage('Préparation du PDF…');try{await livrer(nomFichier('Plan_de_salle','pdf'),await fabriquerPdf([await planEnImage(),...listeEnImages()]))}catch(e){surMessage('Le PDF n’a pas pu être créé.')}}
async function exporterImage(){surMessage('Préparation de l’image…');try{const c=await planEnImage();await livrer(nomFichier('Plan_de_salle','png'),await new Promise(r=>c.toBlob(r,'image/png')))}catch(e){surMessage('L’image n’a pas pu être créée.')}}

/* Import : renvoie {ops, resume} sans rien écrire */
const cellule=v=>v==null?'':typeof v==='object'?(v.richText?v.richText.map(x=>x.text).join(''):cellule(v.result??v.text??'')):String(v).trim();
async function lireFichier(f){
  let G=[];
  if(/\.csv$/i.test(f.name)){const t=(await f.text()).replace(/^\ufeff/,''),s=(t.split('\n')[0].match(/;/g)||[]).length?';':',';G=t.split(/\r?\n/).map(l=>l.split(s).map(x=>x.replace(/^"|"$/g,'').trim()))}
  else{const X=await chargerExcel(),wb=new X.Workbook();await wb.xlsx.load(await f.arrayBuffer());for(const ws of wb.worksheets){const g=[];ws.eachRow(r=>g.push(Array.from({length:r.cellCount},(_,i)=>cellule(r.getCell(i+1).value))));if(g.some(r=>r.some(x=>norm(x)==='nom'))){G=g;break}}}
  const i=G.findIndex(r=>r.some(x=>norm(x)==='nom'));if(i<0)return{erreur:'Je ne trouve pas de colonne « Nom » dans ce fichier.'};
  const col=(...m)=>G[i].findIndex(x=>m.some(k=>norm(x).includes(k))),c={nom:G[i].findIndex(x=>norm(x)==='nom'),prenom:col('prenom'),pers:col('pers','couvert'),table:col('table'),prio:col('priorite'),tel:col('tel'),statut:col('statut'),heure:col('heure'),note:col('remarque','note'),enf:col('enfant'),acompte:col('acompte','caution'),paie:col('payee','paiement'),tags:col('particularit')};
  if(c.pers<0)return{erreur:'Je ne trouve pas de colonne « Personnes » dans ce fichier.'};
  const S=salle(),ops=[],non=[],vus=new Set,cle=r=>norm(r.nom)+'|'+norm(r.prenom),prises=new Map;const noter=(t,r)=>prises.set(t,[...(prises.get(t)||[]).filter(x=>x.id!==r.id),r]);S.L.forEach(r=>r.tables.forEach(t=>noter(t,r)));
  let nv=0,md=0,ig=0,p=Math.max(0,...S.L.map(r=>r.prio));
  for(const l of G.slice(i+1)){
    const g=k=>c[k]<0?'':(l[c[k]]||''),nom=g('nom').toUpperCase().replace(/’/g,"'"),pers=Math.round(+g('pers'));if(!nom)continue;if(!(pers>0)){ig++;continue}
    const o={nom,prenom:g('prenom'),pers},k=cle(o);if(vus.has(k)){ig++;continue}vus.add(k);
    if(+g('prio'))o.prio=+g('prio');if(g('tel')&&!/non rens/i.test(g('tel')))o.tel=g('tel');if(g('note'))o.note=g('note');if(g('heure'))o.heure=g('heure');if(+g('enf')>0)o.enf=Math.round(+g('enf'));if(+g('acompte')>0)o.acompte=+g('acompte');if(g('paie')){const x=Object.keys(PAIES).find(k=>norm(PAIES[k])===norm(g('paie')));if(x)o.paie=x}if(g('tags')){const t=Object.keys(TAGS).filter(k=>norm(g('tags')).includes(norm(TAGS[k])));if(t.length)o.tags=t}
    if(g('statut')){const s=norm(g('statut'));o.statut=/annul/.test(s)?'annulee':/confirmer|attente/.test(s)?'attente':'ok'}
    const av=S.L.find(r=>cle(r)===k),id=av?.id||nouvelId();
    if(g('table')&&!/placer/i.test(g('table'))){const t=lireTables(g('table'),S.T),moi={id,avec:av?.avec,pers,besoin:pers+(av?.amis||[]).reduce((a,x)=>a+x.pers,0),tables:t.ids},pris=t.ids.filter(x=>{const l=(prises.get(x)||[]).filter(y=>!lies(y,moi));return l.length&&!(t.ids.length===1&&partage(S.parId.get(x),l,moi))});if(t.non.length||pris.length)non.push(`${nom} (${g('table')})`);else{o.tables=t.ids;t.ids.forEach(x=>noter(x,moi))}}
    if(av){const d=Object.fromEntries(Object.entries(o).filter(([k,v])=>JSON.stringify(v)!==JSON.stringify(av[k]??'')));if(Object.keys(d).length){ops.push({t:'r',id,v:d});md++}}
    else{o.prio??=++p;ops.push({t:'r',id,v:{statut:'ok',tables:[],...o}});nv++}
  }
  return{ops,nv,md,ig,non};
}
