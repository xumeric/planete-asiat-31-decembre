/* La salle : objets de départ, géométrie et dessin.
   Toutes les cotes sont en centimètres et ESTIMÉES à partir du schéma Canva
   (mobilier de taille standard, allées resserrées). Matières et îlots de buffet d'après les photos
   de la salle ; l'emplacement exact des buffets et des colonnes reste à ajuster sur place. */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const CH=36; // profondeur visible d'une chaise

/* k:'table' f: rect | rond | box (deux banquettes) | tete (rectangle fini par une ronde) */
const BASE=(()=>{
  const o=[{id:'salle',k:'salle',w:1690,h:2790}];
  const t=(num,x,y,w,h,s,f='rect',r=0)=>o.push({id:'t'+num,k:'table',num,x,y,w,h,s,f,r});
  const e=(id,k,n,x,y,w,h,r=0,f='rect')=>o.push({id,k,n,x,y,w,h,r,f});
  e('c1','jardiniere','',316,525,14,1050);e('c2','cloison','',464,296,284,12);e('p1','pilier','',300,456,40,40);
  [400,590,780].forEach((y,i)=>{e('c3'+i,'jardiniere','',848,y,12,120);e('c4'+i,'jardiniere','',1120,y,12,120)});
  [1045,1230,1415,1600].forEach((y,i)=>e('c5'+i,'jardiniere','',1330,y,12,120));
  e('porte','porte','Entrée',430,45,180,90);
  e('buffet','buffet','Buffet',600,1195,340,200,0,'rond');e('buffet2','buffet','Buffet',935,1040,280,180,0,'rond');e('buffet3','buffet','',900,1475,420,240,0,'rond');
  e('p2','pilier','',900,1475,70,70,0,'rond');e('p3','pilier','',470,935,70,70,0,'rond');
  e('work','bar','Work',200,1840,384,80);e('bar','bar','Bar',700,1840,420,80);e('dj','dj','DJ',760,2365,100,420);
  ['1','2','3','4','5','6'].forEach((n,i)=>t(n,65,105+170*i,120,70,4,'box'));
  [['14',80],['13',222],['12',364],['11',548],['10B',690],['10',832],['9',974]].forEach(([n,y])=>t(n,270,y,70,60,2));
  [['16B',385],['15C',545],['15B',705]].forEach(([n,y])=>t(n,362,y,70,60,2));
  t('16',547,410,120,70,4,'box');t('15',547,590,120,70,4,'box');
  [400,590,780].forEach((y,i)=>{t(['19','18','17'][i],777,y,120,70,4);t(['23','22','21'][i],894,y,70,70,2);t(['27','26','25'][i],1049,y,120,70,4)});
  t('31',1166,400,70,70,2);t('30',1166,590,70,70,2);t('29',1191,780,120,70,4);t('31B',1290,400,70,70,2);t('30B',1262,590,70,70,2);
  t('20',765,62,120,70,4,'rect',90);t('24',955,92,180,70,6,'rect',90);t('28',1145,92,180,70,6,'rect',90);
  t('32A',1370,125,150,150,6,'rond');t('32',1465,345,150,150,6,'rond');t('33',1560,620,150,150,6,'rond');
  t('7',95,1150,180,70,6);t('8',246,1345,150,150,6,'rond');
  ['34','35','36','37','38'].forEach((n,i)=>t(n,1600,860+185*i,180,70,6));
  ['43','44','45','46'].forEach((n,i)=>t(n,1260,1045+185*i,120,70,4));
  t('41',1375,1230,70,70,2);t('39',1375,1600,70,70,2);
  t('47',1355,1810,670,70,30,'tete');t('49',1450,1975,480,70,16);t('51',1480,2155,420,70,14);t('52',1480,2335,420,70,14);t('53',1540,2515,300,70,10);t('54',1540,2695,300,70,10);
  return o;
})();
const FORMES={rect:'Rectangulaire',rond:'Ronde',tete:'Longue avec bout rond'}; // « box » (deux banquettes) reste lu pour les anciennes tables
const TYPES={cloison:['Cloison',200,12],pilier:['Pilier',40,40],porte:['Porte',90,90],fenetre:['Fenêtre',200,14],buffet:['Buffet',300,120],bar:['Comptoir',300,80],dj:['Espace DJ',200,100],banquette:['Banquette',180,55],chaise:['Chaise',45,45],jardiniere:['Jardinière',160,45],plante:['Plante',60,60],ecran:['Écran',140,12],jeux:['Jeux',70,70],texte:['Texte',220,60],zone:['Zone libre',300,200]};
const MODELES=[['2 places',70,70,2,'rect'],['4 places',120,70,4,'rect'],['6 places',180,70,6,'rect'],['8 places',240,70,8,'rect'],['10 places',300,70,10,'rect'],['Ronde, 6 places',150,150,6,'rond'],['Ronde, 8 places',180,180,8,'rond'],['Banquettes, 4 places',120,70,4,'box'],
  ['Banquette d’un côté, 2 places',70,70,2,'rect',{sa:'b'}],['Banquette d’un côté, 4 places',120,70,4,'rect',{sa:'b'}],['Contre un mur, 2 places',70,70,2,'rect',{sa:'x',sb:'x'}],['Chaises en bois, 4 places',120,70,4,'rect',{ch:'bois'}],['Mange-debout, 4 tabourets',80,80,4,'rond',{ch:'tab'}]];
const CHAISES={cuir:'Cuir noir',bois:'Bois foncé',tab:'Tabouret'};
const COTES={'':'Chaises',b:'Banquette',x:'Rien (mur)'};
const FORMES_E={rect:'Droite',rond:'Ronde ou ovale',arc:'En arc de cercle'};
const FORME_DE={buffet:['rect','rond','arc'],bar:['rect','arc'],banquette:['rect','arc'],cloison:['rect','arc'],jardiniere:['rect','arc'],fenetre:['rect','arc'],pilier:['rect','rond'],zone:['rect','rond'],jeux:['rect','rond']};
const MATIERES={granit:'Granit noir',marbre:'Marbre blanc',bois:'Bois',or:'Mosaïque dorée',bordeaux:'Cuir bordeaux',noir:'Cuir noir',orange:'Orange',creme:'Crème',verre:'Verre',mur:'Mur sombre',cnoir:'Noire',cblanc:'Blanche',calu:'Grise, aluminium',cbois:'Bois',crouge:'Rouge',cor:'Dorée'};
const MAT_DE={buffet:['granit','marbre','bois'],bar:['granit','marbre','bois','or'],dj:['granit','bois'],banquette:['bordeaux','noir','orange','creme'],table:['bordeaux','noir','orange','creme'],cloison:['mur','bois','or','verre','creme'],pilier:['mur','or','bois','creme'],jeux:['or','noir','creme'],porte:['cnoir','cblanc','calu','cbois','crouge','cor']};
const matiere=o=>MAT_DE[o.k]?.includes(o.m)?o.m:o.k==='pilier'&&o.f==='rond'?'or':MAT_DE[o.k]?.[0]||'';
const GARNIS={bacs:'Bacs inox',plats:'Plats ronds',vide:'Sans garniture'};
/* La bibliothèque du menu « Élément » : [clé, nom, objet de départ] par famille */
const CATALOGUE=[
  ['Entrées et portes',[['entree','Grande entrée',{k:'porte',n:'Entrée',w:320,h:130}],['porte-double','Porte double',{k:'porte',n:'Entrée',w:180,h:110}],['porte','Porte simple',{k:'porte',w:90,h:110}]]],
  ['Assises',[['banquette','Banquette droite',{k:'banquette',w:180,h:55}],['banquette-arc','Banquette courbe',{k:'banquette',f:'arc',w:320,h:320,a:120,e:55}],['banquette-noire','Banquette noire',{k:'banquette',w:180,h:55,m:'noir'}],['chaise','Chaise cuir',{k:'chaise',w:45,h:45}],['chaise-bois','Chaise bois',{k:'chaise',w:45,h:45,ch:'bois'}],['tabouret','Tabouret',{k:'chaise',w:40,h:40,ch:'tab'}]]],
  ['Buffets',[['buffet','Buffet droit',{k:'buffet',n:'Buffet',w:300,h:120}],['buffet-ovale','Îlot ovale',{k:'buffet',n:'Buffet',f:'rond',w:340,h:200}],['buffet-rond','Îlot rond',{k:'buffet',n:'Buffet',f:'rond',w:220,h:220}],['buffet-quart','Arc, quart de cercle',{k:'buffet',f:'arc',w:460,h:460,a:90,e:90}],['buffet-demi','Arc, demi-cercle',{k:'buffet',f:'arc',w:400,h:400,a:180,e:90}],['buffet-couronne','Couronne',{k:'buffet',f:'arc',w:400,h:400,a:360,e:90}]]],
  ['Comptoirs',[['bar','Comptoir droit',{k:'bar',n:'Bar',w:300,h:80}],['bar-arc','Comptoir arrondi',{k:'bar',f:'arc',w:300,h:300,a:180,e:70}],['caisse','Caisse',{k:'bar',n:'Caisse',w:110,h:70}],['dj','Espace DJ',{k:'dj',n:'DJ',w:200,h:100}]]],
  ['Murs et fenêtres',[['cloison','Cloison',{k:'cloison',w:200,h:12}],['cloison-arc','Mur courbe',{k:'cloison',f:'arc',w:300,h:300,a:90,e:12}],['pilier','Pilier carré',{k:'pilier',w:40,h:40}],['colonne','Colonne dorée',{k:'pilier',f:'rond',w:70,h:70}],['fenetre','Fenêtre',{k:'fenetre',w:200,h:14}]]],
  ['Décor',[['jardiniere','Jardinière',{k:'jardiniere',w:160,h:45}],['plante','Plante',{k:'plante',w:60,h:60}],['ecran','Écran',{k:'ecran',w:140,h:12}],['jeux','Jeux',{k:'jeux',n:'Jeux',w:70,h:70}],['texte','Texte',{k:'texte',n:'Cuisine',w:220,h:60}],['zone','Zone libre',{k:'zone',n:'Zone',w:300,h:200}]]]];


/* ---------- Géométrie ---------- */
const rad=d=>(d||0)*Math.PI/180;
const versMonde=(o,x,y)=>{const a=rad(o.r),c=Math.cos(a),s=Math.sin(a);return[o.x+x*c-y*s,o.y+x*s+y*c]};
const versLocal=(o,x,y)=>{const a=rad(-(o.r||0)),c=Math.cos(a),s=Math.sin(a),u=x-o.x,v=y-o.y;return[u*c-v*s,u*s+v*c]};
const coins=(o,m=0)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>versMonde(o,i*(o.w/2+m),j*(o.h/2+m)));
function cadre(l){const p=l.flatMap(o=>coins(o)),x=p.map(a=>a[0]),y=p.map(a=>a[1]),x1=Math.min(...x),x2=Math.max(...x),y1=Math.min(...y),y2=Math.max(...y);return{x1,x2,y1,y2,w:x2-x1,h:y2-y1,cx:(x1+x2)/2,cy:(y1+y2)/2}}
/* Arc : portion de couronne inscrite dans le cadre w × h, centrée en haut ; a = ouverture en degrés, e = épaisseur */
const arcA=o=>Math.max(20,Math.min(360,+o.a||90)),arcE=o=>Math.max(6,Math.min(+o.e||60,Math.min(o.w,o.h)/2-4));
// i : retrait vers l'intérieur, q : rayon des coins
function arcD(rx,ry,e,a,i=0,q=0){
  const X=rx-i,Y=ry-i,x=rx-e+i,y=ry-e+i;if(x<=0||y<=0||X<=x)return'';
  if(a>=359.5)return`M${-X} 0A${X} ${Y} 0 1 1 ${X} 0A${X} ${Y} 0 1 1 ${-X} 0ZM${-x} 0A${x} ${y} 0 1 0 ${x} 0A${x} ${y} 0 1 0 ${-x} 0Z`;
  const da=i?Math.min(a/2-1,i/Math.max(1,(rx+ry)/2-e/2)*180/Math.PI):0,t1=rad(-90-a/2+da),t2=rad(-90+a/2-da),g=a-2*da>180?1:0,p=(u,v,t)=>`${(u*Math.cos(t)).toFixed(1)} ${(v*Math.sin(t)).toFixed(1)}`;
  if(q>0){const d=Math.min(q/((X+Y)/2),(t2-t1)/3),f=Math.min(q/((x+y)/2),(t2-t1)/3),go=t2-t1-2*d>Math.PI?1:0,gi=t2-t1-2*f>Math.PI?1:0;
    return`M${p(X,Y,t1+d)}A${X} ${Y} 0 ${go} 1 ${p(X,Y,t2-d)}Q${p(X,Y,t2)} ${p(X-q,Y-q,t2)}L${p(x+q,y+q,t2)}Q${p(x,y,t2)} ${p(x,y,t2-f)}A${x} ${y} 0 ${gi} 0 ${p(x,y,t1+f)}Q${p(x,y,t1)} ${p(x+q,y+q,t1)}L${p(X-q,Y-q,t1)}Q${p(X,Y,t1)} ${p(X,Y,t1+d)}Z`}
  return`M${p(X,Y,t1)}A${X} ${Y} 0 ${g} 1 ${p(X,Y,t2)}L${p(x,y,t2)}A${x} ${y} 0 ${g} 0 ${p(x,y,t1)}Z`;
}
// Trait le long de l'arc, à la distance d du bord extérieur
function arcL(rx,ry,a,d){const X=rx-d,Y=ry-d;if(X<=0||Y<=0)return'';if(a>=359.5)return`M${-X} 0A${X} ${Y} 0 1 1 ${X} 0A${X} ${Y} 0 1 1 ${-X} 0`;const t1=rad(-90-a/2),t2=rad(-90+a/2);return`M${(X*Math.cos(t1)).toFixed(1)} ${(Y*Math.sin(t1)).toFixed(1)}A${X} ${Y} 0 ${a>180?1:0} 1 ${(X*Math.cos(t2)).toFixed(1)} ${(Y*Math.sin(t2)).toFixed(1)}`}
// n points répartis sur la ligne médiane : [x, y, angle de la tangente]
function arcPts(o,n,bout=0){const e=arcE(o),rx=o.w/2-e/2,ry=o.h/2-e/2,a=arcA(o)>=359.5?360:Math.max(10,arcA(o)-bout*2/((rx+ry)/2)*180/Math.PI);return Array.from({length:n},(_,i)=>{const t=rad(-90-a/2+a*(i+.5)/n);return[rx*Math.cos(t),ry*Math.sin(t),Math.atan2(ry*Math.cos(t),-rx*Math.sin(t))*180/Math.PI]})}
const arcLong=o=>rad(arcA(o))*((o.w+o.h)/4-arcE(o)/2);
// Un arc est découpé en petits rectangles pour savoir s'il touche autre chose
function pieces(o){if(o.f!=='arc')return[o];const a=arcA(o),e=arcE(o),n=Math.max(2,Math.ceil(a/24)),L=rad(a)*(o.w+o.h)/4/n;return arcPts(o,n).map(([x,y,t])=>{const[X,Y]=versMonde(o,x,y);return{x:X,y:Y,w:L,h:e,r:(o.r||0)+t}})}
// Deux rectangles tournés se touchent-ils ? (axes séparateurs, 2 cm de tolérance)
function touche(a,b){
  if(a.f==='arc'||b.f==='arc'){const B=pieces(b);return pieces(a).some(p=>B.some(q=>touche(p,q)))}
  if(a.f==='rond'&&b.f==='rond'&&a.w===a.h&&b.w===b.h)return Math.hypot(a.x-b.x,a.y-b.y)<(a.w+b.w)/2-2;
  const A=coins(a,-1),B=coins(b,-1);
  for(const r of[a.r,(a.r||0)+90,b.r,(b.r||0)+90]){const u=Math.cos(rad(r)),v=Math.sin(rad(r)),p=l=>l.map(([x,y])=>x*u+y*v),P=p(A),Q=p(B);if(Math.max(...P)<=Math.min(...Q)||Math.max(...Q)<=Math.min(...P))return false}
  return true;
}
const chevauchements=O=>{const l=O.filter(o=>!['salle','porte','zone','texte','chaise','fenetre','ecran'].includes(o.k)),r=new Set;for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++)if((l[i].k==='table'||l[j].k==='table')&&!(l[i].g&&l[i].g===l[j].g)&&touche(l[i],l[j])){r.add(l[i].id);r.add(l[j].id)}return r};

/* ---------- Dessin ---------- */
// Chaise vue de dessus : l'assise, puis le dossier enveloppant. L'origine est le bord de la table.
const COQUE='M-20 -13V-22Q-20 -40 0 -40Q20 -40 20 -22V-13Q20 -10.5 17.5 -10.5T15 -13V-21Q15 -34 0 -34Q-15 -34 -15 -21V-13Q-15 -10.5 -17.5 -10.5T-20 -13Z';
const place=(x,y,a,l,st,d)=>`<g class="${st}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)}) scale(${l.toFixed(2)} 1)">${d}</g>`;
const chaise=(x,y,a,l=1,st)=>place(x,y,a,l,'ch '+(st||''),st==='tab'?'<circle cy="-19" r="15"/><circle class="cd" cy="-19" r="8.5"/>':st==='bois'?'<rect x="-15" y="-31" width="30" height="29" rx="6"/><rect class="cd" x="-18" y="-38" width="36" height="7" rx="3.5"/>':`<rect x="-12.5" y="-31" width="25" height="29" rx="8"/><path class="cd" d="${COQUE}"/>`);
// Assiette posée devant chaque place, dessinée sur les tables libres
const assiette=(x,y,a,l=1)=>place(x,y,a,l,'as','<circle cy="11" r="6.5"/>');
// Ombre douce en deux couches, toujours vers le bas quelle que soit la rotation
const ombre=o=>[[2,3],[4,9]].map(([u,v],i)=>{const a=rad(-(o.r||0)),x=u*Math.cos(a)-v*Math.sin(a),y=u*Math.sin(a)+v*Math.cos(a);return forme(o).replace('class="c"',`class="om o${i}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"`)}).join('');
function chaises(t,voisins,rendu=chaise){
  const{w,h,s,f}=t,C=(x,y,a,l)=>rendu(x,y,a,l,t.ch),rang=(n,len,g)=>Array.from({length:n},(_,i)=>g(-len/2+len*(i+.5)/n,Math.min(1,(len/n-4)/40))).join('');
  const cote={h:n=>rang(n,w,(p,l)=>C(p,-h/2,0,l)),b:n=>rang(n,w,(p,l)=>C(p,h/2,180,l)),g:n=>rang(n,h,(p,l)=>C(-w/2,p,-90,l)),d:n=>rang(n,h,(p,l)=>C(w/2,p,90,l))};
  if(f==='rond')return Array.from({length:s},(_,i)=>{const a=i/s*2*Math.PI-Math.PI/2;return C(Math.cos(a)*w/2,Math.sin(a)*h/2,a*180/Math.PI+90,Math.min(1,(Math.PI*Math.min(w,h)/s)/46))}).join('');
  if(f==='tete'){const R=h*1.07,x0=-w/2+R,n=Math.min(6,s),len=w-2*R+20,d=Math.max(0,s-n),mid=x0+R-20+len/2;
    return Array.from({length:n},(_,i)=>{const a=1.12+i*4.04/Math.max(1,n-1);return C(x0+Math.cos(a)*R,Math.sin(a)*R,a*180/Math.PI+90)}).join('')+`<g transform="translate(${mid+0} 0)">${rang(Math.ceil(d/2),len,(p,l)=>C(p,-h/2,0,l))}${rang(Math.floor(d/2),len,(p,l)=>C(p,h/2,180,l))}</g>`}
  // Rectangle : chaque long côté porte des chaises, une banquette ou rien (mur) ; jamais de chaise contre une table assemblée
  const pt={h:[0,-h/2-12],b:[0,h/2+12],g:[-w/2-12,0],d:[w/2+12,0]},bloque=c=>voisins.some(v=>{const[x,y]=versLocal(v,...versMonde(t,...pt[c]));return Math.abs(x)<v.w/2&&Math.abs(y)<v.h/2});
  const[la,lb]=w>=h?['h','b']:['g','d'],ty={[la]:f==='box'?'b':t.sa||'',[lb]:f==='box'?'b':t.sb||''},libres=[la,lb].filter(c=>!bloque(c));
  const bancs=libres.filter(c=>ty[c]==='b'),longs=libres.filter(c=>!ty[c]),bouts=(w>=h?['g','d']:['h','b']).filter(c=>!bloque(c)),n={h:0,b:0,g:0,d:0};
  const tr={h:`translate(0 ${-h/2})`,b:`translate(0 ${h/2}) rotate(180)`,g:`translate(${-w/2} 0) rotate(-90)`,d:`translate(${w/2} 0) rotate(90)`};
  const banc=(c,q)=>{const L=c==='h'||c==='b'?w:h,l=(L-8)/q,x=i=>-L/2+4+l*i,rang=g=>Array.from({length:q},(_,i)=>g(i)).join('');
    return`<g transform="${tr[c]}">${rendu===chaise?`<rect class="bq" x="${-L/2}" y="-49" width="${L}" height="48" rx="12"/>${rang(i=>`<rect class="bl" x="${(x(i)+1.5).toFixed(1)}" y="-36" width="${(l-3).toFixed(1)}" height="33" rx="8"/>`)}`:rang(i=>rendu(x(i)+l/2,0,0,1))}</g>`};
  let reste=s,out='';const place=c=>Math.max(1,Math.floor((c==='h'||c==='b'?w:h)/44));
  if(t.bouts&&s>2)bouts.forEach(c=>{if(reste>0){n[c]++;reste--}});
  bancs.forEach((c,i)=>{const q=Math.ceil(reste/(bancs.length+longs.length-i));out+=banc(c,q);reste-=q});
  for(const l of[longs,bouts])for(let ok=true;ok&&reste>0;){ok=false;for(const c of l)if(reste>0&&n[c]<place(c)){n[c]++;reste--;ok=true}}
  const tous=longs.length?longs:bouts;for(let i=0;reste>0&&tous.length;i++,reste--)n[tous[i%tous.length]]++;
  return out+Object.keys(n).map(c=>n[c]?cote[c](n[c]):'').join('');
}
function forme(o){
  const x=-o.w/2,y=-o.h/2;
  if(o.f==='arc')return`<path class="c" d="${arcD(o.w/2,o.h/2,arcE(o),arcA(o),0,['buffet','bar'].includes(o.k)?Math.min(18,arcE(o)/4):0)}"/>`;
  if(o.f==='rond')return`<ellipse class="c" rx="${o.w/2}" ry="${o.h/2}"/>`;
  if(o.f==='tete'){const R=o.h*1.07,d=Math.sqrt(R*R-o.h*o.h/4),c=x+R;return`<path class="c" d="M${c+d} ${y}H${-x}V${-y}H${c+d}A${R} ${R} 0 1 1 ${c+d} ${y}Z"/>`}
  return`<rect class="c" x="${x}" y="${y}" width="${o.w}" height="${o.h}" rx="${({table:16,buffet:26,bar:20,dj:20,banquette:14,jeux:16,jardiniere:7,cloison:5,pilier:9,fenetre:5,ecran:5,zone:18})[o.k]||0}"/>`;
}
/* i : {cls, l1, nom, bas, alerte, voisins, titre, image} */
function dessinTable(t,i){
  const horiz=Math.abs(Math.cos(rad(t.r)))>.7,L=(t.f==='rond'?.84:1)*(horiz?t.w:t.h)-(t.f==='tete'?t.h*2:8),H=horiz?t.h:t.w,dx=t.f==='tete'?t.h*.95:0;
  const n=i.nom||'',N=n.split(' / '),k=N.length,lon=Math.max(...N.map(x=>x.length)),gros=i.gros&&n,max=gros?Math.min(H*.42,34):t.w>250?26:19,serre=H<66;
  let fs=n?Math.max(8,Math.min(max,L/(lon*.63))):0,pas=0,y1=gros?-(25+fs*.72)/2+14:n?(serre?-10:-12):-1,yn=gros?y1+8+fs*.72:y1+fs*.55+8,yp=gros?yn+18:n?y1+fs*.55+(serre?21:24):17,bas=gros&&H<96?'':i.bas;
  if(k>1){ // plusieurs groupes à la même table : un nom par ligne, le tout centré dans la table
    fs=Math.max(7,Math.min(max,L/(lon*.63),(H-28)/(k*1.1)));pas=fs*1.1;let h=17+k*pas-fs*.3;if(H-h<32)bas='';else h+=18;
    y1=-h/2+13;yn=y1+4+fs*.78;yp=yn+(k-1)*pas+18}
  const force=x=>(x.length*fs*(i.image?.66:.65)>L)?` textLength="${L.toFixed(0)}" lengthAdjust="spacingAndGlyphs"`:'';
  return`<g class="t ${i.cls}${t.m?' q-'+esc(t.m):''}" data-o="${esc(t.id)}" transform="translate(${t.x} ${t.y}) rotate(${t.r||0})" tabindex="0" role="button" aria-label="${esc(i.titre)}">${chaises(t,i.voisins)}${ombre(t)}${forme(t)}${t.f==='tete'?'':forme({...t,w:t.w-10,h:t.h-10}).replace('class="c"','class="bd"').replace('rx="16"','rx="11"')}${i.assiettes&&!n?chaises(t,i.voisins,assiette):''}<g transform="translate(${dx} 0) rotate(${-(t.r||0)})"><text class="no" y="${y1}">${esc(i.l1)}</text>${n?N.map((x,j)=>`<text class="nm" y="${(yn+j*pas).toFixed(1)}" font-size="${fs.toFixed(1)}"${force(x)}>${esc(x)}</text>`).join(''):''}<text class="pp" y="${yp}">${esc(bas)}</text></g>${i.alerte?`<g class="al" transform="rotate(${-(t.r||0)}) translate(${(horiz?t.w:t.h)/2-6} ${-H/2+6})"><circle r="13"/><text y="6">!</text></g>`:''}</g>`;
}
// Garniture d'un buffet : bacs ou plats posés aux points donnés [x, y, angle]
const garnir=(g,pts,pw,ph)=>g==='vide'||pw<8||ph<8?'':pts.map(([x,y,t],i)=>g==='bacs'?`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${t.toFixed(0)})"><rect class="plat" x="${(-pw/2).toFixed(1)}" y="${(-ph/2).toFixed(1)}" width="${pw.toFixed(1)}" height="${ph.toFixed(1)}" rx="7"/><rect class="mets k${i%4}" x="${(-pw/2+4).toFixed(1)}" y="${(-ph/2+4).toFixed(1)}" width="${Math.max(0,pw-8).toFixed(1)}" height="${Math.max(0,ph-8).toFixed(1)}" rx="4"/></g>`:`<circle class="plat" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(Math.min(pw,ph)/2).toFixed(1)}"/><circle class="mets k${i%4}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(Math.min(pw,ph)*.35).toFixed(1)}"/>`).join('');
// Haie : deux rangs de feuillage décalés, un peu plus large que son bac
const haie=(pts,r)=>[['j2',1,0],['j3',.82,1]].map(([k,z,p])=>{const q=(r*z).toFixed(1);return`<path class="${k}" d="${pts.map(([x,y],i)=>i%2===p?`M${(x-q).toFixed(1)} ${y.toFixed(1)}a${q} ${q} 0 1 0 ${2*q} 0a${q} ${q} 0 1 0 ${-2*q} 0`:'').join('')}"/>`}).join('');
function dessinElement(o,cls=''){
  let c=forme(o),lab=o.n;const a=o.w/2,b=o.h/2,arc=o.f==='arc',A=arc?arcA(o):0,E=arc?arcE(o):0,lm=arc?arcLong(o):0,clic=`<rect class="zone-clic" x="${-a}" y="${-b}" width="${o.w}" height="${o.h}"/>`;
  if(o.k==='porte'){ // dessinée de face : cadre, battants, poignées. Moins de 130 cm : un battant ; au-delà : deux ; à partir de 240 cm : une vitre fixe de chaque côté
    const e=Math.min(11,o.w/9,o.h/7),fixe=o.w>=240?o.w*.19:0,nb=o.w>=130?2:1,H=o.h-2*e,L=(o.w-2*e-2*fixe-(nb-1)*3)/nb,pleine=o.d==='pleine',r=v=>v.toFixed(1),
      boite=(k,x,y,w,h,rx)=>`<rect class="${k}" x="${r(x)}" y="${r(y)}" width="${r(Math.max(0,w))}" height="${r(Math.max(0,h))}" rx="${rx}"/>`,
      vitre=(x,w,m=0)=>{const y=-b+e+m,h=H-2*m,q=Math.min(w,h)*.3;return boite('vitre',x,y,w,h,3)+`<path class="reflet" d="M${r(x+w*.2)} ${r(y+h*.15+q)}L${r(x+w*.2+q)} ${r(y+h*.15)}"/>`};
    c=`<rect class="baie" x="${-a}" y="${-b-17}" width="${o.w}" height="24"/>`+boite('c',-a,-b-2,o.w,o.h+2,6);
    if(fixe)c+=vitre(-a+e,fixe-e*.7)+vitre(a-fixe-e*.3,fixe-e*.7);
    for(let n=0;n<nb;n++){const x=-a+e+fixe+n*(L+3),m=Math.min(9,L*.13),gauche=nb===2&&n===0,p=gauche||nb===1?x+L-m*.5:x+m*.5;
      c+=boite('battant',x,-b+e,L,H,3)+(pleine?boite('panneau',x+m*1.4,-b+e+m*1.2,L-m*2.8,H*.42-m,3)+boite('panneau',x+m*1.4,-b+e+H*.5+m*.4,L-m*2.8,H*.5-m*1.6,3):vitre(x+m,L-2*m,m))+boite('poignee',p-2.5+(gauche||nb===1?-3:3),-H*.24,5,H*.48,2.5)}
  }
  if(['buffet','bar','dj','pilier','banquette','jeux'].includes(o.k))c=ombre(o)+c;
  if(o.k==='pilier')c+=o.f==='rond'?`<ellipse class="fin" rx="${a*.68}" ry="${b*.68}"/>`:`<rect class="fin" x="${-a+7}" y="${-b+7}" width="${Math.max(0,o.w-14)}" height="${Math.max(0,o.h-14)}" rx="4"/>`;
  if(o.k==='dj'&&Math.max(o.w,o.h)>=150){const v=o.h>o.w,d=Math.max(o.w,o.h)*.3,r=Math.min(Math.min(o.w,o.h)*.36,42);c+=[-d,d].map(p=>`<circle class="vin" cx="${v?0:p}" cy="${v?p:0}" r="${r}"/><circle class="fin" cx="${v?0:p}" cy="${v?p:0}" r="${r*.72}"/><circle class="mets k0" cx="${v?0:p}" cy="${v?p:0}" r="${r*.34}"/>`).join('')}
  if(o.k==='bar')c+=arc?(E>=30?`<path class="fin" d="${arcD(a,b,E,A,8)}"/>`:''):`<rect class="fin" x="${-a+8}" y="${-b+8}" width="${o.w-16}" height="${Math.max(0,o.h-16)}" rx="13"/>`;
  if(o.k==='buffet'){const g=GARNIS[o.d]?o.d:arc||o.f==='rond'?'plats':'bacs'; // plan de travail en granit, bacs en inox, décor au centre
    if(arc){if(E>=44){const r=Math.min(20,(E-24)/2-5),tour=A>=359.5,L=tour?lm:lm-28,pas=r*2+18,n=tour?Math.max(4,Math.round(L/pas/4)*4):Math.max(1,Math.round(L/pas));c+=`<path class="b1" d="${arcD(a,b,E,A,11,Math.min(10,E/8))}"/>`+garnir(g,arcPts(o,n,14),r*2.3,r*2)}}
    else if(o.f==='rond'){if(Math.min(a,b)>=60){const n=Math.max(6,Math.round(Math.PI*(a+b-100)/62));c+=`<ellipse class="b1" rx="${a-26}" ry="${b-26}"/>`+garnir(g,Array.from({length:n},(_,i)=>{const t=i/n*2*Math.PI;return[Math.cos(t)*(a-50),Math.sin(t)*(b-50),Math.atan2((b-50)*Math.cos(t),-(a-50)*Math.sin(t))*180/Math.PI]}),g==='bacs'?40:32,g==='bacs'?28:32)+(Math.min(a,b)>=90?`<ellipse class="b2" rx="${a-74}" ry="${b-74}"/>`:'')}}
    else{const W=Math.max(0,o.w-28),H=Math.max(0,o.h-28),v=H>W,L=Math.max(W,H),l=Math.min(W,H),rg=l>=84?2:1,n=Math.max(1,Math.floor((L-6)/58)),pw=(L-6*(n+1))/n,ph=(l-6*(rg+1))/rg,pts=[];
      for(let i=0;i<n;i++)for(let j=0;j<rg;j++){const p=-L/2+6+pw/2+i*(pw+6),q=-l/2+6+ph/2+j*(ph+6);pts.push(v?[q,p,90]:[p,q,0])}
      c+=`<rect class="b1" x="${-a+14}" y="${-b+14}" width="${W}" height="${H}" rx="14"/>`+garnir(g,pts,pw,ph)}}
  if(o.k==='jardiniere'){const L=Math.max(o.w,o.h),l=Math.min(o.w,o.h),v=o.h>o.w,ep=arc?E:l,fin=ep<24,r=fin?ep*.72:Math.min(ep*.42,20),n=Math.max(1,Math.round((arc?lm:L)/(r*1.35)));
    c+=haie(arc?arcPts(o,n):Array.from({length:n},(_,i)=>{const p=-L/2+L*(i+.5)/n,q=(i%2?1:-1)*ep*.07;return v?[q,p]:[p,q]}),r)}
  if(o.k==='banquette'){ // dossier d'un côté, séparations entre les places
    if(arc){const n=Math.max(1,Math.round(lm/60)),d=Math.min(11,E/3),r1=o.inv?E-d:d,r2=o.inv?0:E,t0=-90-A/2;c+=`<path class="fin" d="${arcL(a,b,A,r1)}${Array.from({length:A>=359.5?n:n-1},(_,i)=>{const t=rad(t0+A*(i+1)/n),u=Math.cos(t),w=Math.sin(t);return`M${((a-r1)*u).toFixed(1)} ${((b-r1)*w).toFixed(1)}L${((a-r2)*u).toFixed(1)} ${((b-r2)*w).toFixed(1)}`}).join('')}"/>`}
    else{const n=Math.max(1,Math.round(o.w/60)),d=Math.min(12,o.h/3),l=(o.w-8)/n;c+=Array.from({length:n},(_,i)=>`<rect class="bl" x="${(-a+5.5+l*i).toFixed(1)}" y="${(-b+d).toFixed(1)}" width="${Math.max(0,l-3).toFixed(1)}" height="${Math.max(0,o.h-d-4).toFixed(1)}" rx="8"/>`).join('')}}
  if(o.k==='chaise'){const k=Math.min(o.w,o.h)/45;c=`${clic}<g transform="translate(0 ${(k*(o.ch==='tab'?18:21)).toFixed(1)}) scale(${k.toFixed(2)})">${chaise(0,0,0,1,o.ch)}</g>`}
  if(o.k==='plante'){const R=Math.min(a,b);c=`${clic}<circle class="pot" r="${(R*.5).toFixed(1)}"/>`+Array.from({length:6},(_,i)=>`<circle class="j2" cx="${(Math.cos(i*Math.PI/3)*R*.52).toFixed(1)}" cy="${(Math.sin(i*Math.PI/3)*R*.52).toFixed(1)}" r="${(R*.4).toFixed(1)}"/>`).join('')+`<circle class="j3" r="${(R*.36).toFixed(1)}"/>`}
  if(o.k==='fenetre'&&!arc)c+=`<path class="fin" d="M${-a} 0H${a}"/>`;
  if(o.k==='texte'){c=clic;lab=o.n||'Texte'}
  const m=matiere(o),haut=o.k==='porte'?b+(o.w>=240?36:26):o.k==='zone'?7:8,fs=o.k==='texte'?Math.max(12,Math.min(o.h*.7,o.w/(lab.length*.5))):o.k==='buffet'?34:o.k==='porte'?(o.w>=240?34:22):26;
  const fa=Math.min(fs,o.k==='buffet'?fs:E*.6),ly=o.k==='texte'?fs*.35:haut,ya=o.k==='buffet'?-(b-E)+fa:-(b-E/2); // sur un arc : nom sur la bande, ou dans le creux pour un buffet
  const rt=((o.r||0)%360+360)%360,tp=o.k==='porte'&&lab?`<text transform="translate(0 ${(haut-fs*.35).toFixed(1)}) rotate(${rt>135&&rt<225?180:0})" y="${(fs*.35).toFixed(1)}" font-size="${fs}">${esc(lab)}</text>`:''; // le nom d'une porte suit le mur, côté salle
  return`<g class="e ${o.k} f-${o.f||'rect'}${m?' m-'+m:''} ${cls}" data-o="${esc(o.id)}" transform="translate(${o.x} ${o.y}) rotate(${o.r||0})">${c}${tp?tp:lab?arc&&A<359.5?`<text transform="translate(0 ${ya.toFixed(1)}) rotate(${-(o.r||0)})" y="${(fa*.34).toFixed(1)}" font-size="${fa.toFixed(1)}">${esc(lab)}</text>`:`<text transform="rotate(${-(o.r||0)})" y="${ly}" font-size="${typeof fs==='number'?fs.toFixed(1):fs}">${esc(lab)}</text>`:''}</g>`;
}
const dessinSalle=s=>`<rect class="mur" x="-16" y="-16" width="${s.w+32}" height="${s.h+32}" rx="26"/><rect class="sol" width="${s.w}" height="${s.h}" rx="12"/><rect class="plinthe" x="7" y="7" width="${s.w-14}" height="${s.h-14}" rx="8"/>`;
const dessinEchelle=s=>`<g class="ech" transform="translate(0 ${s.h+52})"><path d="M0 -7V0H500V-7M100 -5V0M200 -5V0M300 -5V0M400 -5V0"/><text x="0" y="26">0</text><text x="500" y="26">5 m</text><text x="${s.w}" y="8" class="dr">Cotes indicatives : ${(s.w/100).toFixed(1).replace('.',',')} × ${(s.h/100).toFixed(1).replace('.',',')} m</text></g>`;
