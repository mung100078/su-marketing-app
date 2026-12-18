{
const CH=['인스타그램','유튜브','틱톡','X','블로그','기타'];
const FMT=['숏폼','티저','포토','공지','라이브','비하인드','MV','직캠','기타'];
const D=window.PP_DATA,SAMPLE=D.sample,REAL=D.real;
const KEYS={er:'참여율',v:'조회수',sr:'공유율',cr:'댓글률'};
const LSK='promo-perf-v2',OLD='promo-perf-v1';
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const UNIT={'만':1e4,'천':1e3,'억':1e8,k:1e3,K:1e3,m:1e6,M:1e6,b:1e9,B:1e9};
const NUMRE=/^(\d+(?:\.\d+)?)(만|천|억|[kKmMbB])?$/;
// 숫자 읽기: 1,234 / 22.2M / 1.2만 / 3.4K 모두 읽어요
const n=x=>{const s=String(x??'').trim().replace(/[,\s회개명]/g,'');const m=NUMRE.exec(s);return m?Math.max(0,Math.round(parseFloat(m[1])*(UNIT[m[2]]||1))):0};
const okNum=x=>{const s=String(x??'').trim().replace(/[,\s회개명]/g,'');return s===''||NUMRE.test(s)};
const num=x=>Math.round(x).toLocaleString('ko-KR');
const pct=x=>x.toFixed(2)+'%';
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>ymd(new Date());
const isDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'');
const normDate=s=>{s=String(s||'').trim().replace(/[./]/g,'-');const m=/^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);return m?`${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}`:''};
const md=d=>{const m=/^\d{4}-(\d\d)-(\d\d)$/.exec(d||'');return m?(+m[1])+'월 '+(+m[2])+'일':''};
const sd=d=>{const m=/^\d{4}-(\d\d)-(\d\d)$/.exec(d||'');return m?(+m[1])+'/'+(+m[2]):''};
const dayDiff=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
let uid=Date.now();
const mk=o=>({id:'i'+(uid++),name:String(o.name||'').trim().slice(0,60),grp:String(o.grp||'').trim().slice(0,30),camp:String(o.camp||'').trim().slice(0,30),ch:CH.includes(o.ch)?o.ch:'기타',fmt:FMT.includes(o.fmt)?o.fmt:'기타',date:normDate(o.date),mdate:normDate(o.mdate),v:n(o.v),l:n(o.l),c:n(o.c),s:n(o.s),ex:!!o.ex,real:!!o.real,src:/^https:\/\//.test(o.src||'')?o.src:''});
const sample=()=>SAMPLE.map(o=>mk({...o,ex:true})).concat(REAL.map(o=>mk({...o,ex:true,real:true})));

// 판정 기준 기본값 (설정에서 변경)
const BM_DEF={std:7,maxage:28,hi:1.5,lo:0.7,min:5,hold:0.5,ref:{'유튜브':3,'인스타그램':5.5,'틱톡':5.5,'X':3,'블로그':3,'기타':3}};
// 색상 기본값과 추천 조합
const THEMES=[
  {id:'pulse',name:'펄스 (기본)',acc:'#D3105F',lk:'#1F4FB5',cm:'#E8932A',sh:'#0E9A88'},
  {id:'ocean',name:'오션',acc:'#1565C0',lk:'#0B3D91',cm:'#F2A33A',sh:'#00897B'},
  {id:'forest',name:'포레스트',acc:'#1E7F4F',lk:'#2F5DA8',cm:'#E39B2D',sh:'#7A4FB8'},
  {id:'sunset',name:'선셋',acc:'#E4572E',lk:'#2B4C7E',cm:'#F2C14E',sh:'#3E8E7E'},
  {id:'mono',name:'모노',acc:'#141820',lk:'#3C4A5C',cm:'#9AA5B1',sh:'#6B7A8C'},
  {id:'berry',name:'베리',acc:'#8E2C6B',lk:'#2E4A8F',cm:'#E5904A',sh:'#2E9C8F'}
];
const TH_DEF={acc:THEMES[0].acc,lk:THEMES[0].lk,cm:THEMES[0].cm,sh:THEMES[0].sh};
const CH_MIN=3;
const LV={good:'잘됨',mid:'보통',low:'개선 필요',hold:'판단 보류',ref:'참고'};
const fresh=()=>({items:sample(),bm:JSON.parse(JSON.stringify(BM_DEF)),th:{...TH_DEF},sort:'er',ch:'',grp:'',fmt:'',camp:'',per:'',showRef:false,view:'rank',open:null,edit:null,draft:{}});
let S,lastDel=null,toastT;

function persist(){try{localStorage.setItem(LSK,JSON.stringify({items:S.items,dv:S.dv,bm:S.bm,th:S.th,sort:S.sort,ch:S.ch,grp:S.grp,fmt:S.fmt,camp:S.camp,per:S.per,showRef:S.showRef}))}catch(e){}}
function met(it){const{v,l,c,s}=it,eng=l+c+s,d=v||0;return{...it,eng,er:d?eng/d*100:0,lr:d?l/d*100:0,cr:d?c/d*100:0,sr:d?s/d*100:0,age:isDate(it.date)&&isDate(it.mdate)?dayDiff(it.date,it.mdate):null}}
const fmtKey=(k,x)=>k==='v'?num(x)+'회':pct(x);
function ranked(list,k){const r=list.map(x=>({...x})).sort((a,b)=>b[k]-a[k]||b.v-a.v);let p=null,rk=0;r.forEach((x,i)=>{if(x[k]!==p){rk=i+1;p=x[k]}x.rank=rk});return r}
function segs(it,k){if(k==='er')return[['l',it.lr],['c',it.cr],['s',it.sr]];return[[k==='sr'?'s':k==='cr'?'c':'v',it[k]]]}
function inPeriod(x){
  if(!S.per)return true;if(!isDate(x.date))return false;
  const t=today();
  if(S.per==='month')return x.date.slice(0,7)===t.slice(0,7);
  const d=dayDiff(x.date,t);return d>=0&&d<+S.per;
}
const filtered=all=>all.filter(x=>(!S.ch||x.ch===S.ch)&&(!S.grp||x.grp===S.grp)&&(!S.fmt||x.fmt===S.fmt)&&(!S.camp||x.camp===S.camp)&&inPeriod(x)&&(S.showRef||!x.real));
const PER={'7':'최근 7일','30':'최근 30일','90':'최근 90일',month:'이번 달'};
const scopeText=()=>[S.camp||'전체 캠페인',S.per?PER[S.per]:null,S.grp||null,S.ch||null,S.fmt||null].filter(Boolean).join(' · ');
function agg(list,key){const m={};for(const x of list){const k=x[key]||'(없음)';const o=m[k]||(m[k]={k,n:0,v:0,e:0});o.n++;o.v+=x.v;o.e+=x.eng}return Object.values(m).map(o=>({...o,er:o.v?o.e/o.v*100:0})).sort((a,b)=>b.er-a.er)}
const med=a=>{if(!a.length)return 0;const s=a.slice().sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};
const mdn=(list,f)=>med(list.map(x=>x[f]));

// 판정: 같은 채널·형식 → 같은 채널 → 임시 기준. 측정 시점이 맞지 않으면 보류, 참고 데이터는 판정하지 않음
function judge(all){
  const b=S.bm,out={};
  const timingOk=x=>x.age===null||(x.age>=b.std&&x.age<=b.maxage);
  const pool=all.filter(x=>!x.real&&timingOk(x));
  for(const x of all){
    if(x.real){out[x.id]={lv:'ref',why:'참고 데이터라 판정하지 않아요. 외부 영상은 측정 시점과 공유 수가 달라 우리 콘텐츠와 바로 비교하기 어려워요.'};continue}
    if(x.age!==null&&x.age<b.std){out[x.id]={lv:'hold',early:true,tag:'측정 이름',why:`게시 후 ${x.age}일째 숫자라 아직 쌓이는 중이에요. ${b.std}일째에 다시 측정해서 고쳐 주세요.`};continue}
    if(x.age!==null&&x.age>b.maxage){out[x.id]={lv:'hold',tag:'너무 오래됨',why:`게시 후 ${x.age}일 동안 쌓인 숫자라 다른 콘텐츠와 비교가 불공정해요. ${b.std}일째 숫자로 맞춰 주세요.`};continue}
    let g=pool.filter(y=>y.ch===x.ch&&y.fmt===x.fmt),lab=x.ch+'·'+x.fmt;
    if(g.length<b.min){g=pool.filter(y=>y.ch===x.ch);lab=x.ch+' 전체'}
    let base,src,few=false,cnt=0;
    if(g.length>=b.min){base=mdn(g,'er');cnt=g.length;src=lab+' 중앙값 · '+cnt+'개'}
    else{base=+b.ref[x.ch]||3;src=x.ch+' 임시 기준';few=true}
    const ratio=base?x.er/base:0;
    if(cnt&&x.v<mdn(g,'v')*b.hold){out[x.id]={lv:'hold',tag:'조회수 적음',why:'조회수가 같은 묶음 중앙값의 절반이 안 돼서 판단을 보류해요. 팬 위주로 본 콘텐츠일 수 있어요.',base,ratio,src};continue}
    out[x.id]={lv:ratio>=b.hi?'good':ratio<b.lo?'low':'mid',base,ratio,src,few};
  }
  return out;
}
const judged=(J,x)=>J[x.id]&&J[x.id].lv!=='hold'&&J[x.id].lv!=='ref';

function insights(list,J){
  const own=list.filter(x=>judged(J,x));
  if(own.length<2)return[];
  const out=[],er=ranked(own,'er'),t=er[0];
  const comp=[['lr','좋아요율','가볍게 호감을 얻은'],['cr','댓글률','대화를 만들어낸'],['sr','공유율','퍼뜨리고 싶게 만든']].map(([f,lab,desc])=>({f,lab,desc,r:mdn(own,f)?t[f]/mdn(own,f):0})).sort((a,b)=>b.r-a.r)[0];
  out.push({pre:'1위 ‘'+t.name+'’ — ',em:comp.desc,post:' 콘텐츠',p:`${comp.lab} ${pct(t[comp.f])}로 보통 콘텐츠(${pct(mdn(own,comp.f))})의 ${comp.r.toFixed(1)}배예요.`});
  const byV=ranked(own,'v')[0];
  if(byV.id!==t.id){const r=er.find(x=>x.id===byV.id).rank;out.push({pre:'많이 본 것 ≠ ',em:'관심을 끈 것',post:'',p:`조회수 1위 ‘${byV.name}’(${num(byV.v)}회)은 참여율 ${r}위(${pct(byV.er)})예요.`})}
  const fm=agg(own,'fmt').filter(o=>o.n>=2);
  if(fm.length>1)out.push({pre:'반응이 가장 좋은 형식은 ',em:fm[0].k,post:'',p:`${fm[0].k} ${pct(fm[0].er)}(${fm[0].n}개) · 가장 낮은 ${fm[fm.length-1].k} ${pct(fm[fm.length-1].er)}(${fm[fm.length-1].n}개). 2개 이상인 형식끼리 비교했어요.`});
  const low=er[er.length-1];
  out.push({pre:'가장 반응이 약한 건 ',em:'‘'+low.name+'’',post:'',p:`참여율 ${pct(low.er)}로 보통 콘텐츠(${pct(mdn(own,'er'))})보다 낮아요. 썸네일, 첫 장면, 문구를 바꿔 볼 후보예요.`});
  const early=list.filter(x=>J[x.id]&&J[x.id].early);
  if(early.length)out.push({pre:'다시 측정할 콘텐츠 ',em:early.length+'개',post:'',p:`${early.map(x=>x.name).join(', ')}은 아직 ${S.bm.std}일이 안 돼서 판정에서 뺐어요.`});
  return out;
}
const insHtml=o=>esc(o.pre)+'<em>'+esc(o.em)+'</em>'+esc(o.post);
const insTxt=o=>o.pre+o.em+o.post;
function opts(el,label,vals,cur){el.innerHTML=`<option value="">${label}</option>`+vals.map(v=>`<option${v===cur?' selected':''}>${esc(v)}</option>`).join('');el.classList.toggle('on',!!cur)}
function ageTag(x){if(x.age===null)return '';const w=x.age<S.bm.std||x.age>S.bm.maxage;return `<span class="age${w?' warn':''}">D+${x.age} 측정</span>`}

// 색상
function lum(hex){const h=hex.replace('#','');const v=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255).map(c=>c<=.03928?c/12.92:((c+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]}
const contrast=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const validHex=h=>/^#[0-9a-fA-F]{6}$/.test(h||'');
function mix(hex,w,a){const h=hex.replace('#','');const c=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16));const t=w==='w'?255:0;return '#'+c.map(v=>Math.round(v+(t-v)*a).toString(16).padStart(2,'0')).join('')}
function applyTheme(){
  const t=S.th,r=document.documentElement.style;
  if(!validHex(t.acc))return;
  if(['acc','lk','cm','sh'].every(k=>t[k]===TH_DEF[k])){for(const k of['--acc','--lk','--cm','--sh','--on-acc','--soft'])r.removeProperty(k);const m=document.querySelector('meta[name=theme-color]');if(m)m.setAttribute('content',TH_DEF.acc);return}
  const dark=matchMedia('(prefers-color-scheme: dark)').matches&&document.documentElement.dataset.theme!=='light'||document.documentElement.dataset.theme==='dark';
  r.setProperty('--acc',t.acc);r.setProperty('--lk',t.lk);r.setProperty('--cm',t.cm);r.setProperty('--sh',t.sh);
  r.setProperty('--on-acc',contrast(t.acc,'#FFFFFF')>=contrast(t.acc,'#141820')?'#FFFFFF':'#141820');
  r.setProperty('--soft',dark?mix(t.acc,'k',.72):mix(t.acc,'w',.88));
  const m=document.querySelector('meta[name=theme-color]');if(m)m.setAttribute('content',t.acc);
}
function renderColors(){
  const t=S.th;
  $('presets').innerHTML=THEMES.map(p=>`<button type="button" class="preset" data-th="${p.id}" aria-pressed="${p.acc===t.acc&&p.lk===t.lk&&p.cm===t.cm&&p.sh===t.sh}"><i style="background:${p.acc}"></i><i style="background:${p.lk}"></i><i style="background:${p.cm}"></i><i style="background:${p.sh}"></i>${esc(p.name)}</button>`).join('');
  for(const k of['acc','lk','cm','sh'])if(document.activeElement!==$('c-'+k))$('c-'+k).value=t[k];
  $('cprev').innerHTML=`<span class="pbtn">+ 추가</span><span class="ptrack"><span style="width:55%;background:var(--lk)"></span><span style="width:15%;background:var(--cm)"></span><span style="width:25%;background:var(--sh)"></span></span>`;
  const bg=getComputedStyle(document.body).backgroundColor.match(/\d+/g);
  const bgHex=bg&&!(bg.length>3&&+bg[3]===0)?'#'+bg.slice(0,3).map(v=>(+v).toString(16).padStart(2,'0')).join(''):'#F7F7F4';
  const warn=[];
  if(contrast(t.acc,bgHex)<3)warn.push('강조색이 바탕과 비슷해서 잘 안 보일 수 있어요.');
  const L=[t.lk,t.cm,t.sh].map(lum);
  if(Math.min(Math.abs(L[0]-L[1]),Math.abs(L[1]-L[2]),Math.abs(L[0]-L[2]))<.03)warn.push('좋아요·댓글·공유 색 중 밝기가 비슷한 색이 있어요. 색약인 사람은 구분하기 어려울 수 있어요.');
  $('cWarn').textContent=warn.join(' ');
}

function render(){
  applyTheme();
  const every=S.items.map(met),bad=every.filter(x=>x.eng>x.v),all=every.filter(x=>x.eng<=x.v);
  $('badNote').hidden=!bad.length;$('badNote').innerHTML=bad.length?`<b>참여율이 100%를 넘는 항목 ${bad.length}개는 순위에서 뺐어요.</b> 반응 수 합계가 조회수보다 많아요. 숫자를 고쳐 주세요.<span class="badl">${bad.map(x=>`<button class="btn" type="button" data-ed="${x.id}">${esc(x.name)} 고치기</button><button class="btn ghost" type="button" data-del="${x.id}">삭제</button>`).join('')}</span>`:'';
  for(const k of['ch','grp','fmt','camp'])if(S[k]&&!all.some(x=>x[k]===S[k]))S[k]='';
  const list=filtered(all),k=S.sort,J=judge(all);
  const own=list.filter(x=>!x.real),okOwn=list.filter(x=>judged(J,x));
  const holdL=own.filter(x=>J[x.id]&&J[x.id].lv==='hold'),refL=list.filter(x=>x.real);
  const r=ranked(okOwn,k);
  $('scope').textContent=scopeText()+' · '+own.length+'개';
  document.querySelectorAll('.view').forEach(v=>v.hidden=v.id!=='v-'+S.view);
  document.querySelectorAll('.tabs button').forEach(b=>{if(b.dataset.v===S.view)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});

  // 순위 화면
  const tv=own.reduce((a,x)=>a+x.v,0),te=own.reduce((a,x)=>a+x.eng,0);
  $('rankCap').textContent=scopeText()+(S.items.some(x=>x.ex&&!x.real)?' · 예시 데이터 (가상 그룹 GMG)':'');
  const top=r[0];
  if(top){const base=mdn(okOwn,k),ratio=base?top[k]/base:0;
    $('hl').innerHTML=`${KEYS[k]} 1위는 <em>‘${esc(top.name)}’</em>, 보통 콘텐츠의 ${ratio.toFixed(1)}배`;}
  else $('hl').textContent=own.length?'판정할 수 있는 콘텐츠가 아직 없어요':'콘텐츠를 추가하면 1위가 여기에 나타나요';
  const bc=agg(okOwn,'ch').filter(o=>o.n>=CH_MIN)[0];
  $('kpis').innerHTML=[['콘텐츠',own.length+'개',`판정 ${okOwn.length} · 보류 ${holdL.length}`],['보통 참여율',okOwn.length?pct(mdn(okOwn,'er')):'—',`판정한 ${okOwn.length}개의 중앙값`],['총 조회수',num(tv),'반응 '+num(te)+'회'],['최고 채널',bc?esc(bc.k):'—',bc?`참여율 ${pct(bc.er)} · ${bc.n}개`:`콘텐츠 ${CH_MIN}개 이상인 채널이 없어요`]].map(([a,b,c])=>`<div class="kpi"><span>${a}</span><strong class="num">${b}</strong><small>${c}</small></div>`).join('');
  $('sorts').innerHTML=Object.entries(KEYS).map(([key,lab])=>`<button type="button" class="chip" data-sort="${key}" aria-pressed="${key===k}">${lab}</button>`).join('');
  const vis=all.filter(x=>S.showRef||!x.real);
  opts($('fCamp'),'전체 캠페인',[...new Set(vis.map(x=>x.camp).filter(Boolean))].sort(),S.camp);
  $('fPer').value=S.per;$('fPer').classList.toggle('on',!!S.per);
  opts($('fCh'),'전체 채널',CH.filter(c=>vis.some(x=>x.ch===c)),S.ch);
  opts($('fGrp'),'전체 그룹',[...new Set(vis.map(x=>x.grp).filter(Boolean))].sort(),S.grp);
  opts($('fFmt'),'전체 형식',FMT.filter(f=>vis.some(x=>x.fmt===f)),S.fmt);
  $('showRef').checked=S.showRef;$('showRef').parentElement.classList.toggle('on',S.showRef);
  const act=['camp','per','ch','grp','fmt'].filter(q=>S[q]).length+(S.showRef?1:0);
  $('fSum').textContent=act?act+'개 적용':'없음';$('fSum').classList.toggle('on',!!act);$('fReset').hidden=!act;
  $('key').innerHTML=k==='er'?`<span><i class="l"></i>좋아요</span><span><i class="c"></i>댓글</span><span><i class="s"></i>공유</span><span>막대 = 참여율, 1위 = 100%</span>`:`<span>막대 = ${KEYS[k]}, 1위 = 100%</span>`;
  const max=Math.max(1e-9,...list.map(x=>x[k]));
  const row=(x,rk)=>{const o=S.open===x.id,j=J[x.id]||{lv:'mid'};
    const badge=x.real?'<span class="tag ref">참고</span>':j.lv==='hold'?`<span class="lv lv-hold">${esc(j.tag||'판단 보류')}</span>`:j.lv==='mid'?'':`<span class="lv lv-${j.lv}">${LV[j.lv]}</span>`+(j.few?'<span class="lv lv-few">비교 적음</span>':'');
    return `<li class="item"><button type="button" class="row" data-open="${x.id}" aria-expanded="${o}"><span class="rk">${rk}</span><span><span class="nm">${esc(x.name)}${badge}</span><br><span class="meta">${esc([x.grp,x.ch+' '+x.fmt,sd(x.date)].filter(Boolean).join(' · '))} ${ageTag(x)}</span></span><span class="val">${fmtKey(k,x[k])}</span><span></span><span class="track" role="img" aria-label="${esc(x.name)} ${KEYS[k]} ${fmtKey(k,x[k])}">${segs(x,k).map(([c,v])=>`<span class="${c}" style="width:${(v/max*100).toFixed(2)}%"></span>`).join('')}</span></button><div class="det"${o?'':' hidden'}><p class="jdg">${j.why?esc(j.why):`기준 ${pct(j.base)}의 <b>${j.ratio.toFixed(1)}배</b> · ${esc(j.src)}${j.few?' · 같은 채널 콘텐츠가 '+S.bm.min+'개보다 적어 임시 기준과 비교했어요':''}`}</p><div class="dgrid"><div><span class="mut">조회수</span><b>${num(x.v)}</b></div><div><span class="mut">참여율</span><b>${pct(x.er)}</b></div><div><span class="mut">좋아요 ${num(x.l)}</span><b>${pct(x.lr)}</b></div><div><span class="mut">댓글 ${num(x.c)}</span><b>${pct(x.cr)}</b></div><div><span class="mut">공유 ${x.real?'미공개':num(x.s)}</span><b>${x.real?'—':pct(x.sr)}</b></div><div><span class="mut">게시일 → 측정일</span><b>${esc(sd(x.date)||'—')} → ${esc(sd(x.mdate)||'—')}</b></div></div>${x.camp&&!x.real?`<p class="meta" style="margin-top:8px">캠페인 · ${esc(x.camp)}</p>`:''}${x.src?`<a class="src" href="${esc(x.src)}" target="_blank" rel="noopener">출처 보기 (${esc(md(x.mdate))} 기준)</a>`:''}<div class="dacts"><button class="btn" type="button" data-ed="${x.id}">수정</button><button class="btn ghost" type="button" data-del="${x.id}">삭제</button></div></div></li>`};
  $('list').innerHTML=r.length?r.map(x=>row(x,x.rank)).join(''):`<li class="empty">${!S.items.length?'아직 콘텐츠가 없어요. 아래 + 추가를 눌러 시작하세요.':own.length?'이 조건에서는 판정할 수 있는 콘텐츠가 없어요. 아래 판단 보류를 확인해 보세요.':'이 조건에 맞는 콘텐츠가 없어요. 필터를 바꿔 보세요.'}</li>`;
  $('holdBox').hidden=!holdL.length;
  $('holdSum').innerHTML=`판단 보류 <b>${holdL.length}개</b> <span class="mut">순위에서 뺐어요</span>`;
  $('holdCap').textContent=`게시 후 ${S.bm.std}일째가 아직 안 됐거나, 너무 오래 쌓였거나, 조회수가 너무 적은 콘텐츠예요. 눌러서 이유를 확인하고 ${S.bm.std}일째 숫자로 고쳐 주세요.`;
  $('holdList').innerHTML=ranked(holdL,k).map(x=>row(x,'–')).join('');
  $('refBox').hidden=!refL.length;
  $('refList').innerHTML=ranked(refL,k).map(x=>row(x,'–')).join('');
  $('sampleNote').textContent=`‘D+7 측정’은 게시 후 며칠째 숫자인지 보여줘요. 항목을 누르면 판정 이유와 수정·삭제가 열려요.`+(S.showRef?'':' 실제 유튜브 영상은 필터에서 ‘참고 데이터’를 켜면 따로 보여요.');

  // 리포트 화면
  const ins=insights(list,J);
  $('repCap').textContent=scopeText()+' · 우리 콘텐츠 '+own.length+'개';
  const rtop=ranked(okOwn,'er')[0];
  $('repHl').innerHTML=rtop?`참여율 1위 <em>‘${esc(rtop.name)}’</em> · 보통 ${pct(mdn(okOwn,'er'))}`:'판정할 수 있는 콘텐츠가 아직 없어요';
  const cnt={good:[],mid:[],low:[],hold:[]};own.forEach(x=>{const j=J[x.id];if(j&&cnt[j.lv])cnt[j.lv].push(x)});
  const goodSure=cnt.good.filter(x=>!J[x.id].few),goodFew=cnt.good.filter(x=>J[x.id].few);
  $('jsum').innerHTML=`<div class="jrow">${['good','mid','low','hold'].map(l=>`<span class="lv lv-${l}">${LV[l]} ${cnt[l].length}</span>`).join('')}</div>`+(goodSure.length?`<p><b>더 밀어줄 후보</b> ${goodSure.sort((a,b)=>J[b.id].ratio-J[a.id].ratio).slice(0,3).map(x=>esc(x.name)).join(', ')}</p>`:'')+(goodFew.length?`<p><b>잘됐지만 비교 적음</b> ${goodFew.map(x=>esc(x.name)).join(', ')} · 같은 채널 데이터가 더 쌓이면 다시 보세요</p>`:'')+(cnt.low.length?`<p><b>손볼 후보</b> ${cnt.low.sort((a,b)=>J[a.id].ratio-J[b.id].ratio).slice(0,3).map(x=>esc(x.name)).join(', ')}</p>`:'');
  $('insights').innerHTML=ins.map(o=>`<li><strong>${insHtml(o)}</strong><span class="mut">${esc(o.p)}</span></li>`).join('')||'<li class="mut">판정할 수 있는 콘텐츠가 2개 이상이면 인사이트가 나타나요.</li>';
  const bars=a=>{const m=a.length?a[0].er||1:1,bi=a.findIndex(o=>o.n>=2);return a.map((o,i)=>`<span class="${o.n<2?'few':''}">${esc(o.k)}<br><small class="mut">${o.n}개${o.n<2?' · 참고만':''}</small></span><div class="bar${i===bi?' best':''}${o.n<2?' few':''}" role="img" aria-label="${esc(o.k)} ${pct(o.er)}"><span style="width:${(o.er/m*100).toFixed(1)}%"></span></div><span class="n">${pct(o.er)}</span>`).join('')||'<span class="mut">데이터 없음</span>'};
  $('byCamp').innerHTML=bars(agg(okOwn,'camp'));$('byCh').innerHTML=bars(agg(okOwn,'ch'));$('byFmt').innerHTML=bars(agg(okOwn,'fmt'));

  // 설정 화면
  $('srcList').innerHTML=REAL.map(o=>`<li><a href="${esc(o.src)}" target="_blank" rel="noopener">${esc(o.grp)} · ${esc(o.name)}</a></li>`).join('');
  for(const q of['std','maxage','hi','lo','min','hold'])if(document.activeElement!==$('bm-'+q))$('bm-'+q).value=S.bm[q];
  if(!$('bmRef').contains(document.activeElement))$('bmRef').innerHTML=CH.map(c=>`<label>${esc(c)}<input type="number" min="0.1" max="100" step="0.1" data-ref="${esc(c)}" value="${S.bm.ref[c]??3}"></label>`).join('');
  $('stdTxt').textContent=`게시 후 ${S.bm.std}일째`;
  $('grpList').innerHTML=[...new Set(S.items.map(x=>x.grp).filter(Boolean))].map(g=>`<option value="${esc(g)}">`).join('');
  $('campList').innerHTML=[...new Set(S.items.filter(x=>!x.real).map(x=>x.camp).filter(Boolean))].map(g=>`<option value="${esc(g)}">`).join('');
  renderColors();
  preview();persist();
}

const FIELDS=['name','grp','camp','ch','fmt','date','mdate','v','l','c','s'];
function readForm(){const o={};for(const f of FIELDS)o[f]=($('f-'+f).value||'').trim();return o}
function fillForm(o){for(const f of FIELDS)$('f-'+f).value=o[f]??'';$('f-ch').value=o.ch||CH[0];$('f-fmt').value=o.fmt||FMT[0];$('f-mdate').value=o.mdate||today();if(!o.date){const d=new Date();d.setDate(d.getDate()-S.bm.std);$('f-date').value=ymd(d)}}
function setEditUI(){const e=!!S.edit;$('formTitle').textContent=e?'콘텐츠 수정':'콘텐츠 추가';$('save').textContent=e?'수정 저장':'추가하기';$('cancel').hidden=!e}
function preview(){
  const f=readForm(),v=n(f.v),eng=n(f.l)+n(f.c)+n(f.s);
  const age=isDate(f.date)&&isDate(f.mdate)?dayDiff(f.date,f.mdate):null;
  const h=$('ageHint');
  if(age===null){h.textContent='';h.classList.remove('warn')}
  else if(age<0){h.textContent='측정일이 게시일보다 빨라요. 날짜를 확인해 주세요.';h.classList.add('warn')}
  else if(age<S.bm.std){h.textContent=`게시 후 ${age}일째 숫자예요. ${S.bm.std}일째가 되기 전이라 판단 보류로 들어가요.`;h.classList.add('warn')}
  else if(age>S.bm.maxage){h.textContent=`게시 후 ${age}일째 숫자예요. 너무 오래 쌓여서 판단 보류로 들어가요.`;h.classList.add('warn')}
  else{h.textContent=`게시 후 ${age}일째 숫자예요.`;h.classList.remove('warn')}
  if(!v){$('prev').innerHTML='<span class="mut">조회수를 넣으면 참여율이 계산돼요.</span>';return}
  const uses=['v','l','c','s'].some(q=>/[^\d]/.test(String(f[q]||'').trim()));
  const readTxt=uses?`<small class="mut" style="display:block;margin-top:4px">읽은 숫자: 조회수 ${num(v)} · 좋아요 ${num(n(f.l))} · 댓글 ${num(n(f.c))} · 공유 ${num(n(f.s))}</small>`:'';
  const er=eng/v*100,others=S.items.filter(x=>x.id!==S.edit&&!x.real).map(met).filter(x=>x.eng<=x.v),rank=others.filter(x=>x.er>er).length+1;
  $('prev').innerHTML=`<span class="cap">저장하면 이렇게 계산돼요</span><div><span class="num">${pct(er)}</span> <span>참여율 · 우리 콘텐츠 ${others.length+1}개 중 ${rank}위 예상</span></div>`+readTxt+(er>100?`<p class="err" style="margin-top:6px">반응 수 합계가 조회수보다 많아요. 참여율은 100%를 넘을 수 없어서 이대로는 저장되지 않아요.</p>`:er>50?`<p class="err" style="margin-top:6px">참여율이 50%를 넘어요. 조회수나 반응 수를 잘못 넣지 않았는지 확인해 주세요.</p>`:'');
}
function save(){
  const f=readForm();
  if(!f.name){$('err').textContent='콘텐츠명을 입력해 주세요.';$('f-name').focus();return}
  for(const q of['v','l','c','s'])if(!okNum(f[q])){$('err').textContent='숫자 칸에는 숫자만 넣어 주세요. 12000, 1.2만, 3.4K처럼 쓸 수 있어요.';$('f-'+q).focus();return}
  if(!(n(f.v)>0)){$('err').textContent='조회수는 1 이상이어야 참여율을 계산할 수 있어요.';$('f-v').focus();return}
  if(n(f.l)+n(f.c)+n(f.s)>n(f.v)){$('err').textContent='좋아요·댓글·공유를 합친 수가 조회수보다 많아요. 참여율이 100%를 넘을 수 없으니 숫자를 확인해 주세요.';$('f-v').focus();return}
  if(isDate(f.date)&&isDate(f.mdate)&&dayDiff(f.date,f.mdate)<0){$('err').textContent='측정일이 게시일보다 빨라요. 날짜를 확인해 주세요.';$('f-mdate').focus();return}
  $('err').textContent='';
  let msg;
  if(S.edit){const i=S.items.findIndex(x=>x.id===S.edit);if(i>=0){const old=S.items[i];S.items[i]={...mk({...f,ex:old.ex,real:old.real,src:old.src}),id:old.id}}msg=`‘${f.name}’ 항목을 수정했어요.`;S.open=S.edit;S.edit=null}
  else{const it=mk(f);S.items.push(it);S.open=it.id;msg=`‘${f.name}’ 항목을 추가했어요.`}
  S.draft={};fillForm({});setEditUI();S.view='rank';render();scrollTo(0,0);toast(msg,false);
}
function toast(msg,undo){$('toastMsg').textContent=msg;$('undo').hidden=!undo;$('toast').hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>$('toast').hidden=true,undo?6000:2500)}

// 붙여넣기: 제목줄을 알아서 인식
const HEAD={name:/^(콘텐츠명?|제목|이름|name|title)$/i,grp:/^(그룹|아티스트|그룹·아티스트|artist|group)$/i,camp:/^(캠페인|campaign)$/i,ch:/^(채널|플랫폼|channel|platform)$/i,fmt:/^(형식|포맷|유형|format|type)$/i,date:/^(게시일|업로드일?|날짜|date|published)$/i,mdate:/^(측정일|확인일|measured)$/i,v:/^(조회수?|뷰|views?)$/i,l:/^(좋아요|likes?)$/i,c:/^(댓글|comments?)$/i,s:/^(공유|shares?)$/i};
const CH_ALIAS={'youtube':'유튜브','유튜브':'유튜브','instagram':'인스타그램','인스타':'인스타그램','인스타그램':'인스타그램','tiktok':'틱톡','틱톡':'틱톡','x':'X','트위터':'X','twitter':'X','블로그':'블로그','blog':'블로그'};
function splitLine(line){
  if(line.includes('\t'))return line.split('\t').map(x=>x.trim());
  const out=[];let cur='',q=false;
  for(const ch of line){if(ch==='"'){q=!q;continue}if(ch===','&&!q){out.push(cur.trim());cur='';continue}cur+=ch}
  out.push(cur.trim());return out;
}
function parse(t){
  const lines=t.split(/\r?\n/).filter(l=>l.trim());const rows=[];let bad=0,map=null;
  if(lines.length){const h=splitLine(lines[0]);const m={};h.forEach((cell,i)=>{for(const[k,re]of Object.entries(HEAD))if(re.test(cell.replace(/\s/g,''))&&m[k]===undefined)m[k]=i});if(m.name!==undefined&&m.v!==undefined){map=m;lines.shift()}}
  for(const line of lines){
    const p=splitLine(line);let o;
    if(map){o={};for(const[k,i]of Object.entries(map))o[k]=p[i]??''}
    else if(p.length>=9)o={name:p[0],grp:p[1],ch:p[2],fmt:p[3],date:p[4],v:p[5],l:p[6],c:p[7],s:p[8]};
    else if(p.length>=7)o={name:p[0],ch:p[1],date:p[2],v:p[3],l:p[4],c:p[5],s:p[6]};
    if(!o){bad++;continue}
    if(o.ch)o.ch=CH_ALIAS[String(o.ch).toLowerCase().replace(/\s/g,'')]||o.ch;
    if(o.fmt&&/^(mv|뮤직비디오|뮤비)$/i.test(o.fmt))o.fmt='MV';
    if(o.fmt&&/^(shorts?|쇼츠|릴스|reels?)$/i.test(o.fmt))o.fmt='숏폼';
    if(!o.mdate)o.mdate=today();
    if(!o.name||!(n(o.v)>0)||![o.v,o.l,o.c,o.s].every(okNum)||n(o.l)+n(o.c)+n(o.s)>n(o.v)){bad++;continue}
    rows.push(mk(o));
  }
  return{rows,bad,header:!!map};
}
const csvCell=s=>/[",\n]/.test(String(s))?'"'+String(s).replace(/"/g,'""')+'"':s;
function toCSV(){return['콘텐츠명,그룹,캠페인,채널,형식,게시일,측정일,조회수,좋아요,댓글,공유,참여율'].concat(S.items.map(met).map(x=>[csvCell(x.name),csvCell(x.grp),csvCell(x.camp),x.ch,x.fmt,x.date,x.mdate,x.v,x.l,x.c,x.s,x.er.toFixed(2)+'%'].join(','))).join('\n')}
function reportText(){
  const all=S.items.map(met).filter(x=>x.eng<=x.v),J=judge(all),list=filtered(all).filter(x=>!x.real),ok=list.filter(x=>judged(J,x)),r=ranked(ok,'er'),tv=list.reduce((a,x)=>a+x.v,0);
  const lines=[`[홍보 성과 리포트] ${scopeText()}`,`우리 콘텐츠 ${list.length}개 · 총 조회수 ${num(tv)} · 보통 참여율(중앙값) ${ok.length?pct(mdn(ok,'er')):'—'}`,`비교 기준: 게시 후 ${S.bm.std}일째 숫자, 같은 채널·형식 중앙값`,'','참여율 순위 (판단 보류 제외)'];
  r.slice(0,5).forEach(x=>lines.push(`${x.rank}. ${x.name} (${x.ch}·${x.fmt}) ${pct(x.er)} [${LV[J[x.id].lv]}${J[x.id].few?', 비교 적음':''}]`));
  const cnt={good:[],mid:[],low:[],hold:[]};list.forEach(x=>{const j=J[x.id];if(j&&cnt[j.lv])cnt[j.lv].push(x)});
  lines.push('',`판정: 잘됨 ${cnt.good.length} · 보통 ${cnt.mid.length} · 개선 필요 ${cnt.low.length} · 판단 보류 ${cnt.hold.length}`);
  const gs=cnt.good.filter(x=>!J[x.id].few);if(gs.length)lines.push('더 밀어줄 후보: '+gs.map(x=>x.name).join(', '));
  if(cnt.low.length)lines.push('손볼 후보: '+cnt.low.map(x=>x.name).join(', '));
  const ins=insights(filtered(all),J);if(ins.length){lines.push('','인사이트');ins.forEach(o=>lines.push(`- ${insTxt(o)}: ${o.p}`))}
  if(list.some(x=>x.ex))lines.push('','※ GMG는 가상 예시 데이터');
  return lines.join('\n');
}
async function copyText(t,msgEl,okMsg,fallback){
  try{await navigator.clipboard.writeText(t);$(msgEl).textContent=okMsg}
  catch(e){const ta=$(fallback);ta.hidden=false;ta.value=t;ta.focus();ta.select();$(msgEl).textContent='자동 복사가 막혀 있어 아래 칸에 넣어뒀어요. 길게 눌러 복사해 주세요.'}
}
function backupJSON(){return JSON.stringify({app:'pulseboard',savedAt:new Date().toISOString(),dv:S.dv,bm:S.bm,th:S.th,items:S.items},null,1)}
function saveBackup(){
  const t=backupJSON(),name=`펄스보드-백업-${today()}.json`;
  try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);$('setMsg').textContent=`‘${name}’ 파일로 저장했어요. 파일이 안 보이면 아래 칸의 내용을 메모장에 붙여넣어 .json으로 저장하세요.`;const ta=$('setText');ta.hidden=false;ta.value=t}
  catch(e){copyText(t,'setMsg','백업 내용을 복사했어요. 메모장에 붙여넣어 .json 파일로 저장하세요.','setText')}
}
function loadBackup(text){
  let j;try{j=JSON.parse(text)}catch(e){$('setMsg').textContent='백업 파일을 읽지 못했어요. 펄스보드에서 저장한 .json 파일인지 확인해 주세요.';return}
  if(!j||!Array.isArray(j.items)){$('setMsg').textContent='백업 파일에 콘텐츠 목록이 없어요.';return}
  lastDel=S.items.slice();
  S.items=j.items.map(x=>({...mk(x),id:typeof x.id==='string'?x.id:'i'+(uid++)}));
  if(j.bm)S.bm={...BM_DEF,...j.bm,ref:{...BM_DEF.ref,...(j.bm.ref||{})}};
  if(j.th&&validHex(j.th.acc))S.th={...TH_DEF,...j.th};
  if(j.dv)S.dv=j.dv;
  render();$('setMsg').textContent=`백업에서 콘텐츠 ${S.items.length}개를 불러왔어요.`;toast('백업을 불러왔어요.',true);
}

function start(d){
  if(d&&Array.isArray(d.items))S={...fresh(),...d};
  else{let j=null;try{j=JSON.parse(localStorage.getItem(LSK))}catch(e){}
    if(!j){try{const o=JSON.parse(localStorage.getItem(OLD));if(o&&Array.isArray(o.items))j={...o,items:o.items.map(x=>({...x,grp:x.grp||'',fmt:x.fmt||'기타'}))}}catch(e){}}
    S=j&&Array.isArray(j.items)?{...fresh(),...j,view:'rank',open:null,edit:null,draft:{}}:fresh()}
  S.bm={...JSON.parse(JSON.stringify(BM_DEF)),...(S.bm||{})};S.bm.ref={...BM_DEF.ref,...(S.bm.ref||{})};
  S.th={...TH_DEF,...(S.th||{})};
  if(!KEYS[S.sort])S.sort='er';
  // 예시 데이터 버전이 바뀌면 예시만 새 버전으로 교체 (직접 입력한 콘텐츠는 그대로)
  const DV=D.version||'';
  if(S.dv!==DV){const mine=S.items.filter(x=>!x.ex&&!SAMPLE.some(q=>q.name===x.name)&&!REAL.some(q=>q.name===x.name));S.items=mine.concat(sample());S.dv=DV;S.addedNote=SAMPLE.length+REAL.length}
  $('f-ch').innerHTML=CH.map(c=>`<option>${esc(c)}</option>`).join('');
  $('f-fmt').innerHTML=FMT.map(c=>`<option>${esc(c)}</option>`).join('');
  fillForm(S.draft||{});setEditUI();
  window.claude?.hot?.snapshot?.(()=>S);

  const go=v=>{S.view=v;render();scrollTo(0,0)};
  const edit=id=>{const it=S.items.find(x=>x.id===id);if(!it)return;S.edit=it.id;fillForm(it);S.draft=readForm();setEditUI();$('err').textContent='';go('add')};
  document.querySelector('.tabs').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b)go(b.dataset.v)});
  $('sorts').addEventListener('click',e=>{const b=e.target.closest('[data-sort]');if(b){S.sort=b.dataset.sort;render()}});
  for(const[id,k]of[['fCh','ch'],['fGrp','grp'],['fFmt','fmt'],['fCamp','camp'],['fPer','per']])$(id).onchange=e=>{S[k]=e.target.value;render()};
  $('showRef').onchange=e=>{S.showRef=e.target.checked;render()};
  const onList=e=>{
    const op=e.target.closest('[data-open]'),ed=e.target.closest('[data-ed]'),dl=e.target.closest('[data-del]');
    if(ed){edit(ed.dataset.ed);return}
    if(dl){const i=S.items.findIndex(x=>x.id===dl.dataset.del);if(i<0)return;lastDel=S.items.slice();const it=S.items.splice(i,1)[0];if(S.edit===it.id){S.edit=null;fillForm({});setEditUI()}render();toast(`‘${it.name}’ 항목을 삭제했어요.`,true);return}
    if(op){S.open=S.open===op.dataset.open?null:op.dataset.open;render()}
  };
  for(const id of['badNote','list','holdList','refList'])$(id).addEventListener('click',onList);
  $('fReset').onclick=()=>{for(const q of['camp','per','ch','grp','fmt'])S[q]='';S.showRef=false;render()};
  $('toast').addEventListener('click',e=>{if(!e.target.closest('#undo'))$('toast').hidden=true});
  $('undo').onclick=()=>{if(lastDel){S.items=lastDel;lastDel=null;render()}$('toast').hidden=true};
  $('form').addEventListener('submit',e=>{e.preventDefault();save()});
  $('form').addEventListener('input',()=>{S.draft=readForm();preview()});
  $('form').addEventListener('change',()=>{S.draft=readForm();preview()});
  $('form').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();save()}});
  $('save').onclick=save;
  $('cancel').onclick=()=>{S.edit=null;S.draft={};fillForm({});$('err').textContent='';setEditUI();go('rank')};
  $('imp').onclick=()=>{const{rows,bad,header}=parse($('csv').value);if(rows.length){S.items.push(...rows);$('csv').value='';render()}$('impMsg').textContent=rows.length?`${rows.length}개를 추가했어요${header?' (제목줄로 칸을 맞췄어요)':''}${bad?`. ${bad}줄은 형식이 맞지 않거나 반응 합계가 조회수보다 많아 건너뛰었어요`:''}.`:'추가할 수 있는 줄이 없어요. 콘텐츠명과 1 이상의 조회수가 필요하고, 반응 합계는 조회수보다 작아야 해요.'};
  $('copyRep').onclick=()=>copyText(reportText(),'copyMsg','리포트를 복사했어요. 메신저나 메일에 붙여넣으세요.','repText');
  $('exp').onclick=()=>copyText(toCSV(),'setMsg','전체 데이터를 복사했어요. 스프레드시트에 붙여넣으세요.','setText');
  $('bkSave').onclick=saveBackup;
  $('bkFile').onchange=e=>{const f=e.target.files&&e.target.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>loadBackup(String(rd.result||''));rd.readAsText(f);e.target.value=''};
  const bmLim={std:[1,60],maxage:[1,365],hi:[1,5],lo:[0.1,1],min:[2,20],hold:[0,1]};
  for(const q of Object.keys(bmLim))$('bm-'+q).addEventListener('input',e=>{const v=+e.target.value;if(e.target.value!==''&&v>=bmLim[q][0]&&v<=bmLim[q][1]){S.bm[q]=['min','std','maxage'].includes(q)?Math.round(v):v;render()}});
  $('bmRef').addEventListener('input',e=>{const c=e.target.dataset.ref,v=+e.target.value;if(c&&e.target.value!==''&&v>0&&v<=100){S.bm.ref[c]=v;render()}});
  $('bmReset').onclick=()=>{S.bm=JSON.parse(JSON.stringify(BM_DEF));$('bmRef').innerHTML='';render();toast('판정 기준을 기본값으로 되돌렸어요.',false)};
  $('presets').addEventListener('click',e=>{const b=e.target.closest('[data-th]');if(!b)return;const p=THEMES.find(t=>t.id===b.dataset.th);if(p){S.th={acc:p.acc,lk:p.lk,cm:p.cm,sh:p.sh};render()}});
  for(const k of['acc','lk','cm','sh'])$('c-'+k).addEventListener('input',e=>{if(validHex(e.target.value)){S.th[k]=e.target.value;applyTheme();renderColors();persist()}});
  $('cReset').onclick=()=>{S.th={...TH_DEF};render();toast('기본 색으로 되돌렸어요.',false)};
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>applyTheme());
  $('clrEx').onclick=()=>{lastDel=S.items.slice();S.items=S.items.filter(x=>!x.ex);render();toast('예시 데이터를 지웠어요.',true)};
  $('resetEx').onclick=()=>{S.items=S.items.filter(x=>!x.ex).concat(sample());render();toast('예시 데이터를 다시 넣었어요.',false)};
  let armed=false,armT;
  $('clrAll').onclick=()=>{if(!armed){armed=true;$('clrAll').textContent='한 번 더 누르면 전부 삭제';armT=setTimeout(()=>{armed=false;$('clrAll').textContent='전체 비우기'},4000);return}
    clearTimeout(armT);armed=false;$('clrAll').textContent='전체 비우기';lastDel=S.items.slice();S.items=[];render();toast('전체 데이터를 비웠어요.',true)};
  addEventListener('claude:export',e=>e.detail.setRows('#list',ranked(filtered(S.items.map(met)),S.sort).map(x=>({'순위':x.rank,'콘텐츠':x.name,'그룹':x.grp,'캠페인':x.camp,'채널':x.ch,'형식':x.fmt,'게시일':x.date,'측정일':x.mdate,'조회수':x.v,'좋아요':x.l,'댓글':x.c,'공유':x.s,'참여율':pct(x.er)}))));
  render();
  if(S.addedNote){toast(`예시 데이터를 새로 넣었어요. GMG ${SAMPLE.length}개 (실제 영상 ${REAL.length}개는 필터의 ‘참고 데이터’에)`,false);S.addedNote=0}
}
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
}
