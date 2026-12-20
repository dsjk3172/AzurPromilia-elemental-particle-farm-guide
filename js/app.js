const chips=document.getElementById('chips'),out=document.getElementById('out'),status=document.getElementById('status'),q=document.getElementById('q');
document.getElementById('legend').innerHTML=`<img src="${BADGE}" alt=""><span>필드보스(하루 5회 사냥 가능)로도 나오는 키보입니다. 입자를 더 많이 주며, "서식지 많은 순"에서는 가장 먼저 표시됩니다.</span>`;
let sel=[];
const allBox=document.getElementById('all');
const sortSel=document.getElementById('sort');
// 정렬 순서: 서식지 곳 수 정보가 없는 필드보스 → 곳 수 정보가 있는 필드보스 → 일반 키보
const tier=k=>FB.has(k.n)?(CNT[k.n]?1:0):2;
const vis=()=>{const l=D.filter(k=>k.sp===allBox.checked);return sortSel.value==='cnt'?l.sort((a,b)=>tier(a)-tier(b)||(CNT[b.n]||0)-(CNT[a.n]||0)):l;};
const modeLabel=()=>allBox.checked?'스페셜 ':'';
const norm=s=>s.replace(/\s+/g,'');
document.getElementById('foot').textContent=`키보 ${D.length}종 수록: 일반 키보 ${D.filter(k=>!k.sp).length}종을 기본으로 표시하고, 서식지 정보가 없거나 희귀한 스페셜 키보 ${D.filter(k=>k.sp).length}종은 "스페셜 키보만 보기"를 켜면 볼 수 있습니다. 키보의 속성이 곧 획득할 수 있는 입자입니다. 정렬에 쓰는 서식지 곳 수는 다른 도감 사이트의 수치를 옮긴 것입니다. 도트 이미지의 권리는 각 권리자에게 있습니다.`;

function mk(key,label,color){
  const b=document.createElement('button');
  b.type='button';b.className='chip';b.dataset.k=key;b.style.setProperty('--c',color);
  b.setAttribute('aria-pressed','false');
  b.innerHTML=`${label} <small></small>`;
  chips.appendChild(b);return b;
}
mk('__all','✦ 전체','#5b6677').onclick=()=>{sel=[];render();};
Object.keys(P).forEach(k=>{
  mk(k,P[k][0]+' '+k,P[k][1]).onclick=()=>{
    if(sel.includes(k))sel=sel.filter(x=>x!==k);
    else{sel.push(k);if(sel.length>2)sel.shift();}
    render();
  };
});
function counts(){
  chips.querySelectorAll('.chip').forEach(b=>{
    const n=b.dataset.k==='__all'?vis().length:vis().filter(d=>d.a.includes(b.dataset.k)).length;
    b.querySelector('small').textContent=n;
  });
}
document.getElementById('clear').onclick=()=>{sel=[];q.value='';render();};
q.oninput=render;
allBox.onchange=()=>{counts();render();};
sortSel.onchange=render;

function locText(k){
  if(!k.loc.length)return '스페셜 키보';
  const g={};
  k.loc.forEach(c=>{const [r,s]=LOCN[c];(g[r]=g[r]||[]).push(s);});
  return '서식지 : '+Object.keys(g).map(r=>g[r].length===LOCSUM[r]?r+' 전 지역':r+' ('+g[r].join(', ')+')').join(' / ');
}
function card(k,both){
  const d=document.createElement('div');d.className='card'+(both?' both':'');
  const tags=k.a.map(t=>`<span class="tag${(!sel.length||sel.includes(t))?'':' dim'}" style="--c:${P[t][1]}" title="${t}" role="img" aria-label="${t}">${P[t][0]}</span>`).join('');
  let pic;
  if(k.boss)pic=`<img class="pic art" src="${BOSSIMG}" alt="${k.name}" width="96" height="96">`;
  else if(IMG[k.n])pic=`<img class="pic" src="${IMG[k.n]}" alt="${k.name}" width="96" height="96" loading="lazy">`;
  else pic='<span class="pic none"></span>';
  const fbimg=FB.has(k.n)?`<img class="fb" src="${BADGE}" alt="필드보스" title="필드보스 (하루 5회 사냥 가능)" width="30" height="30">`:'';
  d.innerHTML=`<div class="pw">${pic}${fbimg}</div><div class="no">${k.boss?'필드보스':'No.'+k.n}</div><div class="nm">${k.name}</div><div class="lc">${locText(k)}</div>${CNT[k.n]?`<div class="cn">서식지 ${CNT[k.n]}곳</div>`:'<div class="cn">&nbsp;</div>'}<div class="tags">${tags}</div>`;
  return d;
}
function group(title,sub,list,both){
  if(!list.length)return;
  const s=document.createElement('section');
  s.innerHTML=`<h2>${title} <small>${sub}</small></h2>`;
  const g=document.createElement('div');g.className='grid';
  list.forEach(k=>g.appendChild(card(k,both)));
  s.appendChild(g);out.appendChild(s);
}
function render(){
  chips.querySelectorAll('.chip').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==='__all'?!sel.length:sel.includes(b.dataset.k)));
  out.innerHTML='';
  const pool=vis(),f=norm(q.value.trim());
  const empty=m=>{out.innerHTML=`<div class="empty">${m}</div>`;};
  if(f){
    const hit=pool.filter(k=>norm(k.name).includes(f));
    const other=D.filter(k=>k.sp!==allBox.checked&&norm(k.name).includes(f)).length;
    status.textContent=`"${q.value.trim()}" 검색 결과 · 키보 ${hit.length}종 (입자 선택과 관계없이 전체에서 찾습니다)`+(other?` · ${allBox.checked?'일반':'스페셜'} 키보 ${other}종이 더 있습니다. "스페셜 키보만 보기"를 ${allBox.checked?'끄면':'켜면'} 볼 수 있습니다.`:'');
    if(!hit.length)return empty('검색 결과가 없습니다.');
    return group('검색 결과',`${hit.length}종`,hit,false);
  }
  if(!sel.length){
    status.textContent=`${modeLabel()}키보 전체 ${pool.length}종`;
    return group(`${modeLabel()}전체 키보`,`${pool.length}종`,pool,false);
  }
  const has=k=>sel.filter(s=>k.a.includes(s));
  const hit=pool.filter(k=>has(k).length);
  status.textContent=`${sel.map(s=>P[s][0]+s).join(' + ')} 입자 · 키보 ${hit.length}종`;
  if(!hit.length)return empty('조건에 맞는 키보가 없습니다.');
  if(sel.length===1)return group(`${sel[0]} 입자를 드랍하는 키보`,`${hit.length}종`,hit,false);
  const both=hit.filter(k=>has(k).length===2);
  group('두 입자를 모두 드랍',`${both.length}종`,both,true);
  sel.forEach(s=>{
    const only=hit.filter(k=>has(k).length===1&&k.a.includes(s));
    group(`${s} 입자만 드랍`,`${only.length}종`,only,false);
  });
}
counts();render();
