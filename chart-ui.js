// 八字页、紫微页和生辰表单。页面状态从 app.js 传进来：X = {S, app, $, $$, esc, name, ling, bg, saveMe, toast}
function chartPages(X){
  const {S,app,$,$$,esc,name,ling,bg,saveMe,toast}=X,late=()=>!!S.me.late;
  let shift=0,yi=null,yy=null,mode='本命',zp=null,di=null,zy=null;
  const tabs=k=>`<nav class="seg tabs" aria-label="命盘">${[['bazi','八字'],['ziwei','紫微'],['me','设置']].map(([h,t])=>`<a href="#${h}" ${h===k?'aria-current="page"':''}>${t}</a>`).join('')}</nav>`;
  const seg=(id,list,on)=>`<div class="seg" id="${id}">${list.map(t=>`<button aria-pressed="${t===on}" data-t="${t}">${t}</button>`).join('')}</div>`;
  const segOn=(id,f)=>$$(`#${id} button`).forEach(b=>b.onclick=()=>f(b.dataset.t));
  const nowY=()=>gzNo(Solar.fromDate(new Date()).getLunar().getYearInGanZhiExact()),clockNow=()=>{const y=new Date().getFullYear();return mod(y-4,60)===nowY()?y:y-1}; // 立春换年
  const lunY=()=>Solar.fromDate(new Date()).getLunar().getYear();
  const hm=ms=>{const q=U(ms);return`${q[3]}:${p2(q[4])}`};

  // 生辰表单
  const form=b=>`<form id="bf" class="birth"><div class="formrow"><label>生日<input class="field" type="date" id="bd" value="${esc(b.d||'')}" min="1901-01-01" max="${new Date().toISOString().slice(0,10)}"></label><label>时间<input class="field" type="time" id="bt" value="${esc(b.t||'')}"></label></div>
    <fieldset class="seg"><legend>大运和紫微要分</legend>${[['f','女命'],['m','男命']].map(([v,t])=>`<label class="pill"><input type="radio" name="sx" value="${v}" ${b.sex===v?'checked':''}><span>${t}</span></label>`).join('')}</fieldset>
    <div class="formrow"><label>出生城市<select class="field" id="bc"><option value="">先不选</option>${Object.keys(CITY).map(c=>`<option ${c===b.city?'selected':''}>${c}</option>`).join('')}</select></label><label>东经<input class="field" id="bl" inputmode="decimal" value="${Number.isFinite(b.lon)?b.lon:''}" placeholder="比如 116.4"></label></div>
    <p class="tip">选了城市就能算真太阳时。小地方选附近的大城市，再把经度改准。</p>
    <label class="chk"><input type="checkbox" id="bs" ${b.ts===false?'':'checked'}>有经度时按真太阳时排</label>
    <div class="acts"><button class="btn e s">存</button>${b.d?'<button class="lnk" type="button" id="bx">忘掉它</button>':''}</div></form>`;
  function bindForm(done){
    $('#bc').onchange=e=>{const c=CITY[e.target.value];$('#bl').value=c?c.lon:''};
    $('#bf').onsubmit=e=>{e.preventDefault();if(!$('#bd').value)return $('#bd').focus();
      const c=$('#bc').value,l=parseFloat($('#bl').value),b={d:$('#bd').value,t:$('#bt').value,sex:$('#bf [name=sx]:checked')?.value||'',ts:$('#bs').checked};
      if(Number.isFinite(l)&&Math.abs(l)<=180)b.lon=l;if(CITY[c]){b.city=c;b.tz=CITY[c].tz}
      S.me.birth=b;shift=0;yi=yy=zp=di=zy=null;saveMe();done()};
    if($('#bx'))$('#bx').onclick=()=>{const o=S.me.birth;delete S.me.birth;saveMe();done();toast('忘掉了','撤回',()=>{S.me.birth=o;saveMe();done()})};
  }
  const head=(k,t,mood,line,small)=>`<section class="cast chart-top"><div class="wrap">${tabs(k)}<h1>${t}</h1><div class="say"><div class="ava">${ling(mood,{face:true})}</div><div class="bubble">${line}${small?`<small>${small}</small>`:''}</div></div></div></section>`;
  function ask(k,t,v){bg(k==='bazi'?'土':'水');app.innerHTML=head(k,t,'wink','把生辰告诉我，我来排。','只存在你自己这里。')+`<section class="band" style="flex:1"><div class="wrap">${form(S.me.birth||{})}</div></section>`;bindForm(v)}
  const needSex=()=>`<div class="ask2"><p>大运和大限的方向，女命男命不一样。</p><div class="acts"><button class="btn s" data-sx="f">女命</button><button class="btn s" data-sx="m">男命</button></div></div>`;
  const bindSex=v=>$$('[data-sx]').forEach(b=>b.onclick=()=>{S.me.birth={...S.me.birth,sex:b.dataset.sx};saveMe();v()});
  // 时辰交界提醒，两张盘共用
  function edge(b){
    if(!b.t)return'';const T=birthTime(b),how=T.use?`按真太阳时你生在 ${hm(T.loc)}`:`你生在 ${hm(T.loc)}`,dst=T.dst?'那年夏天钟表拨快了一小时，已经扣掉。':'';
    if(shift)return`<p class="edge">现在看的是${ZHI[T.near.shi]}时的盘。<button class="lnk" id="alt">换回${ZHI[T.shi]}时</button></p>`;
    if(T.near.min>20)return dst||(T.use&&Math.abs(T.loc-T.ut)>0&&T.sun!==null)?`<p class="edge">${how}，${ZHI[T.shi]}时。${dst}</p>`:'';
    return`<p class="edge">${how}，离${ZHI[T.near.shi]}时只差 ${Math.max(1,T.near.min)} 分钟。${dst}${T.sun===null?'选了出生城市会更准。':''}时间记得不准的话，两张都看看。<button class="lnk" id="alt">看${ZHI[T.near.shi]}时的盘</button></p>`;
  }
  const bindEdge=(b,v)=>{if($('#alt'))$('#alt').onclick=()=>{const n=birthTime(b).near;shift=shift?0:n.dir*(n.min+1);zp=di=zy=yi=yy=null;v()}};

  // 一节文字：结论在最前，推理全部摊开，只有原文收起来
  const qs=(ids,extra)=>{const L=[...new Set(ids)].filter(k=>k&&QT[k]).map(k=>QT[k]);if(extra)L.push(extra);return L.length?`<details class="src"><summary>原文和出处</summary>${L.map(([b,t])=>`<blockquote>${t}<cite>${b}</cite></blockquote>`).join('')}</details>`:''};
  const sec=(id,h,say,ps,q,x='')=>`<section class="art" id="${id}"><h2>${h}</h2><p class="lead">${say}</p>${ps.map(t=>`<p>${t}</p>`).join('')}${x}${qs(q||[])}</section>`;
  const lvT=l=>`<i class="lv lv${l}">${l}</i>`;
  const jump=L=>`<nav class="jump" id="jump" aria-label="跳到">${L.map(([i,t])=>`<button data-j="${i}">${t}</button>`).join('')}</nav>`;
  const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth';
  const bindJump=()=>$$('[data-j]').forEach(b=>b.onclick=()=>$('#'+b.dataset.j)?.scrollIntoView({behavior:calm(),block:'start'}));
  const tops=L=>`<dl class="tops">${L.map(([n,lv,say,ps])=>`<div><dt>${n}${lv?lvT(lv):''}</dt><dd><b>${say}</b>${ps.map(p=>`<p>${p}</p>`).join('')}</dd></div>`).join('')}</dl>`;
  const agree=(a,b)=>{const d=Math.abs(LM[a]-LM[b]);return d<2?'两边差不多，可以多信一分':d===2?'两边有出入，取中间看':'两边相反，总分别当真，看下面具体是哪一件事'};
  const NOTE='<p class="quiet">命盘是传统解读，拿来想事情用。身体、法律和钱的大事，另外找专业的人。</p>';

  // ───── 八字
  function baziV(){
    const b=S.me.birth;if(!b)return ask('bazi','八字',baziV);bg('土');
    const c=fullBazi(b,late(),shift),R=readBazi(c),N='年月日时',has=!!c.yun;let run='';
    if(has){
      const Y=clockNow(),L=c.yun.list,runOf=y=>(L.find(x=>y>=x.y&&y<x.y+10)||{}).gz,now=L.findIndex(x=>Y>=x.y&&Y<x.y+10);if(yi===null){yi=now<0?(Y<L[0].y?0:L.length-1):now;yy=null}
      const D=L[yi],ys=[...Array(10).keys()].map(i=>D.y+i);if(yy===null||!ys.includes(yy))yy=ys.includes(Y)?Y:ys[0];
      const A=L.map(x=>readRun(c,R,x.gz,x.age)),q=A[yi],V=readYear(c,R,yy,runOf(yy)),P=pickYears(c,R,Y,10,runOf),act=A.map((x,i)=>[x,i]).filter(([,i])=>L[i].age<80),bst=act.reduce((m,x)=>x[0].v>m[0].v?x:m),wst=act.reduce((m,x)=>x[0].v<m[0].v?x:m);
      let cross='';if(b.t)try{const z=ziweiOf(b,late(),shift),k=readLn(z,yy,yy-z.by+1);cross=`<p class="cross">紫微那边单独算，${yy} 年是${lvT(k.lv)}，${agree(V.lv,k.lv)}。</p>`}catch{}
      const ysay=(l,t)=>`<li><b>${t}</b>${l.map(x=>`${x.y}（${x.gz}，${x.lv}）`).join('、')}</li>`;
      run=`<section class="art" id="yunS"><h2>大运</h2><p class="lead">最顺的是 ${L[bst[1]].y} 年起的${bst[0].gz}运，最吃力的是 ${L[wst[1]].y} 年起的${wst[0].gz}运。</p><p>${c.yun.start[0]} 年 ${c.yun.start[1]} 月起运，十年一换。${now<0&&Y<L[0].y?'现在还没起运。':''}点一段看那十年。</p>
        <div class="runs" id="yun">${L.map((x,i)=>`<button data-i="${i}" aria-pressed="${i===yi}"><b>${x.gz}</b><span>${x.y}<small>${x.age} 岁起${i===now?'，现在':''}</small></span>${lvT(A[i].lv)}</button>`).join('')}</div>
        <h3>${D.gz}，${D.y} 到 ${D.y+9} 年</h3><p class="lead">${q.say}</p>${q.txt.map(t=>`<p>${t}</p>`).join('')}<p>${q.why.join('')}</p>${tops(Object.entries(q.top).map(([k,t])=>[k,'',t,[]]))}${q.aw?`<p>${q.aw}</p>`:''}${qs(q.q)}</section>
        <section class="art" id="nianS"><h2>流年</h2><div class="yrs" id="yrs">${ys.map(y=>`<button data-y="${y}" aria-pressed="${y===yy}" class="${y===Y?'now':''}">${y}<small>${yearGz(y)}</small></button>`).join('')}</div>
        <h3>${yy} ${V.gz}${lvT(V.lv)}</h3><p class="lead">${V.o.整体.say}</p>${V.o.整体.ps.map(t=>`<p>${t}</p>`).join('')}${cross}${tops(['感情','事业','钱'].map(k=>[k,'',V.o[k].say,V.o[k].ps]))}${qs(V.q)}</section>
        <section class="art" id="shiS"><h2>往后十年</h2><p class="lead">最顺的是 ${P.best.y} 年，最要收着的是 ${P.worst.y} 年。</p><ul class="ten">${P.L.map(x=>`<li><b>${x.y}</b>${x.gz}${lvT(x.lv)}</li>`).join('')}</ul><ul class="pick">${ysay(P.love,'感情动得最多')}${ysay(P.work,'事业推力最大')}${ysay(P.cash,'钱的信号最强')}</ul><p>信号强不等于一定好。落在费劲或者难的年份，就是那件事会来，但是要你多出力。</p></section>`;
    }
    app.innerHTML=head('bazi','八字','calm',R.one,DAY[c.dg])+`<section class="band sheet" style="flex:1"><div class="wrap essay">
      <section><div class="p8" style="--n:${c.col.length}">${c.col.map((q,i)=>`<div class="${i===2?'me':''}"><small>${N[i]}柱</small><small>${q.god}</small><b style="${el(q.g,0)}">${q.g}</b><b style="${el(q.z,1)}">${q.z}</b><span>${q.hide.map(([g,s])=>`${g} ${s}`).join('<br>')}</span></div>`).join('')}</div>${edge(b)}${b.t?'':'<p class="edge">没填时间，先看三柱。</p>'}</section>
      ${jump([...R.secs.map(s=>['b'+s.id,s.id]),...(has?[['yunS','大运'],['nianS','流年'],['shiS','十年']]:[])])}
      ${R.secs.map(s=>sec('b'+s.id,s.h,s.say,s.ps,s.q)).join('')}
      ${run||`<section class="art"><h2>大运和流年</h2>${needSex()}</section>`}
      <section class="art">${NOTE}<details class="src"><summary>怎么算的</summary><p>立春换年，节气换月，按北京时间的节气时刻算。${late()?'23 点以后算第二天。':'23 点到零点日柱算当天，时干用第二天的。'}起运按三天折一年。</p><p>先照《滴天髓》一路的办法估旺衰：月令最重，再看地支的根、天干的帮手、会局，藏干按本气、中气、余气打折。再照《子平真诠》从月令取格，看成、败、救应。调候用《穷通宝鉴》的逐月用神，只加一点分。三样合起来定喜忌，大运流年就拿喜忌、格局、合冲一起算。</p><p>准不准，我拿清代任铁樵《滴天髓阐微》里写明了哪步运好、哪步运坏的老命例试过两百来步，这套算法说对的大约是五成七，只比瞎猜好一点。所以旺衰、格局这些结构可以认真看，哪一年好哪一年坏只当提醒。最好的验证是翻回去看你记得清楚的几年，对不上，就多半是强弱断反了。</p><p>流派：旺衰、格局、调候三派各有偏重，写到分歧的地方会当场说。感情两种星都看，不分男命女命。</p><p>引文对过至少两份电子本，没有对过刻本。书里的字两份不一样时，用讲得通的那个。</p></details></section></div></section>`;
    $$('#yun button').forEach(x=>x.onclick=()=>{yi=+x.dataset.i;yy=null;keep(baziV)});$$('#yrs button').forEach(x=>x.onclick=()=>{yy=+x.dataset.y;keep(baziV)});
    bindJump();bindEdge(b,()=>keep(baziV));bindSex(baziV);
  }
  const el=(ch,z)=>{const w=z?ZEL[ZHI.indexOf(ch)]:GEL[GAN.indexOf(ch)];return`background:${C[w]};${w==='水'?'color:'+P:''}`};
  function keep(v){const y=scrollY,id=document.activeElement?.closest('[id]')?.id,t=document.activeElement?.dataset;v();scrollTo(0,y);
    if(id&&t){const k=Object.keys(t)[0];if(k)$(`#${id} [data-${k}="${t[k]}"]`)?.focus({preventScroll:true})}}
  // ───── 紫微
  const POS=[5,6,7,8,4,9,3,10,2,1,0,11];
  function ziweiV(){
    const b=S.me.birth;if(!b)return ask('ziwei','紫微斗数',ziweiV);
    if(!b.t){bg('水');app.innerHTML=head('ziwei','紫微斗数','think','紫微一定要有出生时间。','哪怕只记得大概几点。')+`<section class="band" style="flex:1"><div class="wrap">${form(b)}</div></section>`;return bindForm(ziweiV)}
    bg('水');const z=ziweiOf(b,late(),shift),R=readZiwei(z),Q=z.pal,ny=lunY(),has=!!b.sex;if(!has)mode='本命';
    const O=has?Q.map((p,i)=>i).sort((a,c)=>Q[a].dx[0]-Q[c].dx[0]):[],at=y=>{const a=y-z.by+1,i=O.findIndex(p=>a<=Q[p].dx[1]);return i<0?11:a<Q[O[0]].dx[0]?0:i},now=has?at(ny):0;
    if(has){if(di===null)di=now;const[y0,y1]=Q[O[di]].dx.map(a=>z.by+a-1);if(zy===null||zy<y0||zy>y1)zy=ny>=y0&&ny<=y1?ny:y0}
    const fm=mode==='流年'?ZHI.indexOf(yearGz(zy)[1]):mode==='大限'?O[di]:null,fg=mode==='流年'?yearGz(zy)[0]:mode==='大限'?Q[O[di]].g:null,tag=mode==='流年'?'年':'限';
    const role=p=>fm===null?Q[p].name:PAL[mod(fm-p,12)],fh=fg?huaOf(fg):{},hp=zp??fm??z.ming,tri=sq(hp);
    const hu=s=>`${z.hua[s]?`<i class="h h${z.hua[s]}">${z.hua[s]}</i>`:''}${fh[s]?`<i class="h f h${fh[s]}">${fh[s]}</i>`:''}`;
    const cell=p=>{const q=Q[p];return`<button data-p="${p}" aria-pressed="${p===hp}" class="${tri.includes(p)?'tri':''}" style="grid-area:c${p}" aria-label="${q.name}${q.main.length?'，'+q.main.join('、'):'，没有主星'}"><span class="mj">${q.main.map(s=>`<b>${s}<sub>${q.light[s]}</sub>${hu(s)}</b>`).join('')}</span><span class="mn">${q.sub.map(s=>`<em>${s}${hu(s)}</em>`).join('')}</span><span class="ft">${fm!==null?`<u>${tag}${role(p)==='命宫'?'命':role(p)}</u>`:''}<strong>${q.name}${q.shen?'·身':''}</strong><small>${q.dx?`${q.dx[0]}-${q.dx[1]} `:''}${q.g}${q.z}</small></span></button>`};
    const k6=R.six.find(s=>s.p===hp),rs=R.rest.find(s=>s.p===hp),pick=k6?`<b>${k6.h}。</b>${k6.say}<button class="lnk" data-j="p${k6.i}">看这一宫</button>`:`<b>${rs.h}。</b>${rs.t}`;
    let fate='';
    if(has){
      const A=O.map(p=>readDx(z,p)),D=A[di],live=A.filter(x=>x.age[0]<80),bst=live.reduce((m,x)=>x.v>m.v?x:m),wst=live.reduce((m,x)=>x.v<m.v?x:m),y0=z.by+D.age[0]-1,ys=[...Array(10).keys()].map(i=>y0+i),L=readLn(z,zy,zy-z.by+1);
      let cross='';try{const c=fullBazi(b,late(),shift),B=readBazi(c),V=readYear(c,B,zy,(c.yun.list.find(x=>zy>=x.y&&zy<x.y+10)||{}).gz);cross=`<p class="cross">八字那边单独算，${zy} 年是${lvT(V.lv)}，${agree(L.lv,V.lv)}。</p>`}catch{}
      fate=`<section class="art" id="xianS"><h2>大限</h2><p class="lead">最顺的是虚岁 ${bst.age.join(' 到 ')}，最吃力的是 ${wst.age.join(' 到 ')}。</p>
        <div class="runs" id="yun">${A.filter(x=>x.age[0]<96).map((x,i)=>`<button data-i="${i}" aria-pressed="${i===di}"><b>${x.g}</b><span>${x.age.join('-')} 岁<small>${z.by+x.age[0]-1} 年起${i===now?'，现在':''}</small></span>${lvT(x.lv)}</button>`).join('')}</div>
        <h3>虚岁 ${D.age.join(' 到 ')}，走到${gn(D.i)}</h3><p class="lead">${D.say}</p>${D.ps.map(t=>`<p>${t}</p>`).join('')}${tops(D.tops.map(t=>[t.n,t.lv,t.say,t.ps]))}${qs(D.q)}</section>
        <section class="art" id="nianS"><h2>流年</h2><div class="yrs" id="yrs">${ys.map(y=>`<button data-y="${y}" aria-pressed="${y===zy}" class="${y===ny?'now':''}">${y}<small>${yearGz(y)}</small></button>`).join('')}</div>
        <h3>${zy} ${L.gz}，虚岁 ${zy-z.by+1}${lvT(L.lv)}</h3><p class="lead">${L.say}</p>${L.ps.map(t=>`<p>${t}</p>`).join('')}${cross}${tops(L.tops.map(t=>[t.n,t.lv,t.say,t.ps]))}${qs(L.q)}</section>`;
    }
    app.innerHTML=head('ziwei','紫微斗数','calm',R.one,`${z.ju}，${z.text}。`)+`<section class="band sheet" style="flex:1"><div class="wrap zwgrid essay">
      <section class="zwbox">${seg('zm',['本命',...(has?['大限','流年']:[])],mode)}<div class="zw">${POS.map(cell).join('')}<div class="mid" style="grid-area:mid"><div class="ava">${ling('calm',{face:true,still:true})}</div><b>${mode==='本命'?z.ju:mode==='大限'?`虚岁 ${Q[O[di]].dx.join('-')}`:`${zy} ${yearGz(zy)}`}</b></div></div>
      <p class="tip">${fm===null?'点一宫，亮起来的是它的三方四正。圆点是四化：禄权科忌。':`圆点是本命四化，方块是${mode}的。换${mode==='大限'?'哪一段':'哪一年'}在下面选。`}</p><p class="pk">${pick}</p>${has?'':needSex()}${edge(b)}</section>
      <div class="arts">${jump([['z总断','总断'],['z格局','格局'],['z四化','四化'],...R.six.map(s=>['p'+s.i,PAL[s.i]]),['restS','其余'],...(has?[['xianS','大限'],['nianS','流年']]:[])])}
      ${R.secs.map(s=>sec('z'+s.id,s.h,s.say,s.ps,s.q)).join('')}
      ${R.six.map(s=>`<section class="art" id="p${s.i}"><h2>${s.h}</h2><p class="lead">${s.say}</p>${s.ps.map(t=>`<p>${t}</p>`).join('')}${qs(s.q,s.zq)}</section>`).join('')}
      <section class="art" id="restS"><h2>其余六宫</h2><dl class="tops">${R.rest.map(x=>`<div><dt>${x.h}<small>${x.star==='空'?'没有主星':x.star}</small></dt><dd>${x.t}</dd></div>`).join('')}</dl></section>
      ${fate||`<section class="art"><h2>大限和流年</h2>${needSex()}</section>`}
      <section class="art how">${NOTE}<details class="src"><summary>怎么算的</summary><p>用通行的三合派排法，结果和开源项目 iztro 逐宫核对过，星的亮度也取自它。四化照这张表：甲廉破武阳、乙机梁紫阴、丙同机昌廉、丁阴同机巨、戊贪阴右机、己武贪梁曲、庚阳武阴同、辛巨阳曲昌、壬梁紫左武、癸破巨阴贪。庚、戊、壬、癸几个天干，各派有不同排法。</p><p>每一宫的强弱是这样来的：主星的亮度，加上同宫的吉星、煞星和四化，再加对宫和三合，对宫重一些。空宫借对面，打折。大限和流年是把那一层的四化叠上来再算一遍。好坏的界线按几千张随机盘划：大约一成半算顺，一成半算难。</p><p>格局的条件主要照《紫微斗数全书》，条件对得上才写出来。书里把很多格局说成大富大贵或者大凶，那是旧时代的说法，这里只取它指的方向。飞星派会看宫干互飞，钦天派看自化，这两种这里没有用，换他们来看，重点会不一样。</p><p>《全书》里断生死、断病、骂人的句子没有收。“诸星问答论”几句只找到一份电子本，没法互相对照。</p><p>闰月十五以前算本月，以后算下月。${late()?'23 点以后算第二天。':'23 点到零点算当天，设置里可以改。'}年龄是虚岁。紫微按正月初一换年，八字按立春换年，正月前后两边的年份可能不一样。</p></details></section></div></div></section>`;
    segOn('zm',t=>{mode=t;zp=null;keep(ziweiV)});$$('.zw [data-p]').forEach(x=>x.onclick=()=>{zp=+x.dataset.p;keep(ziweiV)});
    $$('#yun button').forEach(x=>x.onclick=()=>{di=+x.dataset.i;zy=zp=null;mode='大限';keep(ziweiV)});$$('#yrs button').forEach(x=>x.onclick=()=>{zy=+x.dataset.y;zp=null;mode='流年';keep(ziweiV)});
    bindJump();bindEdge(b,()=>keep(ziweiV));bindSex(ziweiV);
  }
  // 给四种占法用的一句话
  function aside(seed){
    const b=S.me.birth;if(!b?.sex)return'';
    try{if(seed%2||!b.t){const c=fullBazi(b,late()),Y=clockNow(),D=c.yun.list.find(x=>Y>=x.y&&Y<x.y+10);return D?`你正走${D.gz}大运，${D.gods[0]}当家。`:''}
      const z=ziweiOf(b,late()),n=z.pal[ZHI.indexOf(yearGz(lunY())[1])].name;return`今年紫微的流年命宫走到你的${n==='命宫'?n:n+'宫'}，${WHERE[n]}是今年的主场。`}catch{return''}
  }
  return{baziV,ziweiV,form,bindForm,tabs,aside};
}
// 从备份搬进来的生辰，只收认识的格式
function cleanBirth(b){
  if(!b||!/^\d{4}-\d\d-\d\d$/.test(b.d))return null;const o={d:b.d,t:/^\d\d:\d\d$/.test(b.t)?b.t:''};
  if(b.sex==='f'||b.sex==='m')o.sex=b.sex;if(Number.isFinite(b.lon)&&Math.abs(b.lon)<=180)o.lon=b.lon;if(CITY[b.city]){o.city=b.city;o.tz=CITY[b.city].tz}o.ts=b.ts!==false;return o;
}
