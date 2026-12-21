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
const FORMES={rect:'Rectangulaire',rond:'Ronde',box:'Banquettes face à face',tete:'Longue avec bout rond'};
const TYPES={cloison:['Cloison',200,12],pilier:['Pilier',40,40],porte:['Porte',90,90],buffet:['Buffet',300,120],bar:['Comptoir',300,80],dj:['Espace DJ',200,100],banquette:['Banquette',180,55],jardiniere:['Jardinière',160,45],jeux:['Jeux',70,70],zone:['Zone libre',300,200]};
const MODELES=[['2 places',70,70,2,'rect'],['4 places',120,70,4,'rect'],['6 places',180,70,6,'rect'],['8 places',240,70,8,'rect'],['10 places',300,70,10,'rect'],['Ronde, 6 places',150,150,6,'rond'],['Ronde, 8 places',180,180,8,'rond'],['Banquettes, 4 places',120,70,4,'box']];

/* ---------- Géométrie ---------- */
const rad=d=>(d||0)*Math.PI/180;
const versMonde=(o,x,y)=>{const a=rad(o.r),c=Math.cos(a),s=Math.sin(a);return[o.x+x*c-y*s,o.y+x*s+y*c]};
const versLocal=(o,x,y)=>{const a=rad(-(o.r||0)),c=Math.cos(a),s=Math.sin(a),u=x-o.x,v=y-o.y;return[u*c-v*s,u*s+v*c]};
const coins=(o,m=0)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>versMonde(o,i*(o.w/2+m),j*(o.h/2+m)));
function cadre(l){const p=l.flatMap(o=>coins(o)),x=p.map(a=>a[0]),y=p.map(a=>a[1]),x1=Math.min(...x),x2=Math.max(...x),y1=Math.min(...y),y2=Math.max(...y);return{x1,x2,y1,y2,w:x2-x1,h:y2-y1,cx:(x1+x2)/2,cy:(y1+y2)/2}}
// Deux rectangles tournés se touchent-ils ? (axes séparateurs, 2 cm de tolérance)
function touche(a,b){
  if(a.f==='rond'&&b.f==='rond'&&a.w===a.h&&b.w===b.h)return Math.hypot(a.x-b.x,a.y-b.y)<(a.w+b.w)/2-2;
  const A=coins(a,-1),B=coins(b,-1);
  for(const r of[a.r,(a.r||0)+90,b.r,(b.r||0)+90]){const u=Math.cos(rad(r)),v=Math.sin(rad(r)),p=l=>l.map(([x,y])=>x*u+y*v),P=p(A),Q=p(B);if(Math.max(...P)<=Math.min(...Q)||Math.max(...Q)<=Math.min(...P))return false}
  return true;
}
const chevauchements=O=>{const l=O.filter(o=>!['salle','porte','zone'].includes(o.k)),r=new Set;for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++)if((l[i].k==='table'||l[j].k==='table')&&!(l[i].g&&l[i].g===l[j].g)&&touche(l[i],l[j])){r.add(l[i].id);r.add(l[j].id)}return r};

/* ---------- Dessin ---------- */
const chaise=(x,y,a,l=1)=>`<g class="ch" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)}) scale(${l.toFixed(2)} 1)"><path d="M-18 -2V-23Q-18 -30 -11 -30H11Q18 -30 18 -23V-2Z"/><path class="cd" d="M-19 -31Q0 -36 19 -31V-35Q0 -41 -19 -35Z"/></g>`;
// Ombre portée, toujours vers le bas à droite quelle que soit la rotation
const ombre=o=>{const a=rad(-(o.r||0)),x=5*Math.cos(a)-8*Math.sin(a),y=5*Math.sin(a)+8*Math.cos(a);return forme(o).replace('class="c"',`class="om" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"`)};
function chaises(t,voisins){
  const{w,h,s,f}=t,rang=(n,len,g)=>Array.from({length:n},(_,i)=>g(-len/2+len*(i+.5)/n,Math.min(1,(len/n-4)/40))).join('');
  const cote={h:n=>rang(n,w,(p,l)=>chaise(p,-h/2,0,l)),b:n=>rang(n,w,(p,l)=>chaise(p,h/2,180,l)),g:n=>rang(n,h,(p,l)=>chaise(-w/2,p,-90,l)),d:n=>rang(n,h,(p,l)=>chaise(w/2,p,90,l))};
  if(f==='box')return[-1,1].map(d=>{const y=d<0?-h/2-50:h/2;return`<rect class="bq" x="${-w/2}" y="${y}" width="${w}" height="50" rx="5"/><path class="bl" d="M${-w/2} ${d<0?y+11:y+39}H${w/2}${Array.from({length:Math.max(0,Math.round(s/2)-1)},(_,i)=>{const x=-w/2+w*(i+1)/Math.round(s/2);return`M${x} ${d<0?y+11:y}V${d<0?y+50:y+39}`}).join('')}"/>`}).join('');
  if(f==='rond')return Array.from({length:s},(_,i)=>{const a=i/s*2*Math.PI-Math.PI/2;return chaise(Math.cos(a)*w/2,Math.sin(a)*h/2,a*180/Math.PI+90,Math.min(1,(Math.PI*Math.min(w,h)/s)/46))}).join('');
  if(f==='tete'){const R=h*1.07,x0=-w/2+R,n=Math.min(6,s),len=w-2*R+20,d=Math.max(0,s-n),mid=x0+R-20+len/2;
    return Array.from({length:n},(_,i)=>{const a=1.12+i*4.04/Math.max(1,n-1);return chaise(x0+Math.cos(a)*R,Math.sin(a)*R,a*180/Math.PI+90)}).join('')+`<g transform="translate(${mid+0} 0)">${rang(Math.ceil(d/2),len,(p,l)=>chaise(p,-h/2,0,l))}${rang(Math.floor(d/2),len,(p,l)=>chaise(p,h/2,180,l))}</g>`}
  // Rectangle : chaises sur les longs côtés, puis aux bouts ; jamais contre une table assemblée
  const pt={h:[0,-h/2-12],b:[0,h/2+12],g:[-w/2-12,0],d:[w/2+12,0]},bloque=c=>voisins.some(v=>{const[x,y]=versLocal(v,...versMonde(t,...pt[c]));return Math.abs(x)<v.w/2&&Math.abs(y)<v.h/2});
  const longs=(w>=h?['h','b']:['g','d']).filter(c=>!bloque(c)),bouts=(w>=h?['g','d']:['h','b']).filter(c=>!bloque(c)),n={h:0,b:0,g:0,d:0};
  let reste=s;const place=c=>Math.max(1,Math.floor((c==='h'||c==='b'?w:h)/44));
  if(t.bouts&&s>2)bouts.forEach(c=>{if(reste>0){n[c]++;reste--}});
  for(const l of[longs,bouts])for(let ok=true;ok&&reste>0;){ok=false;for(const c of l)if(reste>0&&n[c]<place(c)){n[c]++;reste--;ok=true}}
  const tous=longs.length?longs:bouts;for(let i=0;reste>0&&tous.length;i++,reste--)n[tous[i%tous.length]]++;
  return Object.keys(n).map(c=>n[c]?cote[c](n[c]):'').join('');
}
function forme(o){
  const x=-o.w/2,y=-o.h/2;
  if(o.f==='rond')return`<ellipse class="c" rx="${o.w/2}" ry="${o.h/2}"/>`;
  if(o.f==='tete'){const R=o.h*1.07,d=Math.sqrt(R*R-o.h*o.h/4),c=x+R;return`<path class="c" d="M${c+d} ${y}H${-x}V${-y}H${c+d}A${R} ${R} 0 1 1 ${c+d} ${y}Z"/>`}
  return`<rect class="c" x="${x}" y="${y}" width="${o.w}" height="${o.h}" rx="${o.k==='table'?4:0}"/>`;
}
/* i : {cls, l1, nom, bas, alerte, voisins, titre, image} */
function dessinTable(t,i){
  const horiz=Math.abs(Math.cos(rad(t.r)))>.7,L=(t.f==='rond'?.84:1)*(horiz?t.w:t.h)-(t.f==='tete'?t.h*2:8),H=horiz?t.h:t.w,dx=t.f==='tete'?t.h*.95:0;
  const n=i.nom||'',gros=i.gros&&n,max=gros?Math.min(H*.42,34):t.w>250?26:19,fs=n?Math.max(8,Math.min(max,L/(n.length*.47))):0,force=n&&(n.length*fs*(i.image?.55:.49)>L)?` textLength="${L.toFixed(0)}" lengthAdjust="spacingAndGlyphs"`:'';
  const serre=H<66,y1=gros?-(23+fs*.72)/2+16:n?(serre?-10:-12):-1,yn=gros?y1+5+fs*.72:y1+fs*.55+8;
  return`<g class="t ${i.cls}" data-o="${esc(t.id)}" transform="translate(${t.x} ${t.y}) rotate(${t.r||0})" tabindex="0" role="button" aria-label="${esc(i.titre)}">${chaises(t,i.voisins)}${ombre(t)}${forme(t)}<g transform="translate(${dx} 0) rotate(${-(t.r||0)})"><text class="no" y="${y1}">${esc(i.l1)}</text>${n?`<text class="nm" y="${yn.toFixed(1)}" font-size="${fs.toFixed(1)}"${force}>${esc(n)}</text>`:''}<text class="pp" y="${n?y1+fs*.55+(serre?21:24):17}">${esc(i.bas)}</text></g>${i.alerte?`<g class="al" transform="rotate(${-(t.r||0)}) translate(${(horiz?t.w:t.h)/2-6} ${-H/2+6})"><circle r="13"/><text y="6">!</text></g>`:''}</g>`;
}
function dessinElement(o,cls=''){
  let c=forme(o),lab=o.n;
  if(o.k==='porte'){const double=o.w>=130,l=double?o.w/2:o.w,x=-o.w/2,y=-o.h/2;c=`<rect class="zone-clic" x="${x}" y="${y}" width="${o.w}" height="${o.h}"/><rect class="baie" x="${x}" y="${y-16}" width="${o.w}" height="16"/>`+(double?`<path class="vant" d="M${x} ${y}V${y+l}M${-x} ${y}V${y+l}"/><path class="arc" d="M${x} ${y+l}A${l} ${l} 0 0 0 0 ${y}A${l} ${l} 0 0 0 ${-x} ${y+l}"/>`:`<path class="vant" d="M${x} ${y}V${y+l}"/><path class="arc" d="M${x} ${y+l}A${l} ${l} 0 0 0 ${-x} ${y}"/>`)}
  if(['buffet','bar','dj'].includes(o.k))c=ombre(o)+c;
  if(o.k==='dj'&&Math.max(o.w,o.h)>=150){const v=o.h>o.w,d=Math.max(o.w,o.h)*.3,r=Math.min(Math.min(o.w,o.h)*.36,42);c+=[-d,d].map(p=>`<circle class="fin" cx="${v?0:p}" cy="${v?p:0}" r="${r}"/><circle class="fin" cx="${v?0:p}" cy="${v?p:0}" r="${r*.3}"/>`).join('')}
  if(o.k==='bar')c+=`<rect class="fin" x="${-o.w/2+8}" y="${-o.h/2+8}" width="${o.w-16}" height="${Math.max(0,o.h-16)}"/>`;
  if(o.k==='buffet'){const a=o.w/2,b=o.h/2; // plan de travail en granit, bacs en inox, décor au centre
    if(o.f!=='rond')c+=`<rect class="b1" x="${-a+14}" y="${-b+14}" width="${Math.max(0,o.w-28)}" height="${Math.max(0,o.h-28)}" rx="6"/>`;
    else if(Math.min(a,b)>=60){const n=Math.max(6,Math.round(Math.PI*(a+b-100)/62));c+=`<ellipse class="b1" rx="${a-26}" ry="${b-26}"/>`+Array.from({length:n},(_,i)=>{const t=i/n*2*Math.PI;return`<circle class="plat" cx="${(Math.cos(t)*(a-50)).toFixed(1)}" cy="${(Math.sin(t)*(b-50)).toFixed(1)}" r="16"/>`}).join('')+(Math.min(a,b)>=90?`<ellipse class="b2" rx="${a-74}" ry="${b-74}"/>`:'')}}
  if(o.k==='jardiniere'){const v=o.h>o.w,L=Math.max(o.w,o.h),l=Math.min(o.w,o.h),fin=l<24,n=Math.max(1,Math.round(L/(fin?26:42))),r=fin?Math.max(3,l/2-1.5):Math.min(l/2-7,15);c+=(fin?'':`<rect class="j1" x="${-o.w/2+5}" y="${-o.h/2+5}" width="${Math.max(0,o.w-10)}" height="${Math.max(0,o.h-10)}" rx="3"/>`)+Array.from({length:n},(_,i)=>{const p=-L/2+L*(i+.5)/n;return`<circle class="j2" cx="${v?0:p}" cy="${v?p:0}" r="${r}"/>`}).join('')}
  if(o.k==='banquette')c+=`<path class="fin" d="M${-o.w/2} ${-o.h/2+11}H${o.w/2}"/>`;
  const haut=o.k==='porte'?o.h/2+24:o.k==='zone'?7:8,fs=o.k==='buffet'?34:o.k==='porte'?20:26;
  return`<g class="e ${o.k} f-${o.f||'rect'} ${cls}" data-o="${esc(o.id)}" transform="translate(${o.x} ${o.y}) rotate(${o.r||0})">${c}${lab?`<text transform="rotate(${-(o.r||0)})" y="${haut}" font-size="${fs}">${esc(lab)}</text>`:''}</g>`;
}
const dessinSalle=s=>`<rect class="mur" x="-16" y="-16" width="${s.w+32}" height="${s.h+32}"/><rect class="sol" width="${s.w}" height="${s.h}"/>`;
const dessinEchelle=s=>`<g class="ech" transform="translate(0 ${s.h+52})"><path d="M0 -7V0H500V-7M100 -5V0M200 -5V0M300 -5V0M400 -5V0"/><text x="0" y="26">0</text><text x="500" y="26">5 m</text><text x="${s.w}" y="8" class="dr">Cotes indicatives : ${(s.w/100).toFixed(1).replace('.',',')} × ${(s.h/100).toFixed(1).replace('.',',')} m</text></g>`;
