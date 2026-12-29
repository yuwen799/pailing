// 八字页、紫微页和生辰表单。页面状态从 app.js 传进来：X = {S, app, $, $$, esc, name, ling, bg, saveMe, toast}
function chartPages(X){
  const {S,app,$,$$,esc,name,ling,bg,saveMe,toast}=X,late=()=>!!S.me.late;
  let shift=0,topic='性子',yi=null,yy=null,yt='整体',mode='本命',zp=null,step=null;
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
      S.me.birth=b;shift=0;yi=yy=zp=step=null;saveMe();done()};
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
  const bindEdge=(b,v)=>{if($('#alt'))$('#alt').onclick=()=>{const n=birthTime(b).near;shift=shift?0:n.dir*(n.min+1);zp=null;v()}};

  // ───── 八字
  function baziV(){
    const b=S.me.birth;if(!b)return ask('bazi','八字',baziV);bg('土');
    const c=fullBazi(b,late(),shift),sea='冬冬春春春夏夏夏秋秋秋冬'[ZHI.indexOf(c.mz)],top=scrollY;
    const all=c.col.flatMap((q,i)=>[i===2?null:q.god,q.hide[0][1]]).filter(Boolean),has=re=>all.filter(g=>re.test(g)).length;
    const most=Object.entries(all.reduce((o,g)=>(o[g]=(o[g]||0)+1,o),{})).sort((a,b)=>b[1]-a[1])[0],mg=c.col[1].hide[0][1],dg=c.col[2].hide[0][1],N='年月日时';
    const rels=[0,1,3].filter(i=>c.col[i]).flatMap(i=>relZ(c.col[2].z,c.col[i].z).slice(0,1).map(k=>`日支${c.col[2].z}和${N[i]}支${c.col[i].z}${RELT[k]}。`));
    const TXT={性子:[`做事的底色是${mg}：${TG[mg].s}`,most[1]>all.filter(g=>g===mg).length?`盘里${most[0]}最多：${TG[most[0]].s}`:'',c.col[3]&&![mg,most[0]].includes(c.col[3].god)?`时间越往后，${c.col[3].god}的一面越明显：${TG[c.col[3].god].s}`:''],
      感情:[`看日支，也就是你坐着的那个位置，是${dg}：${TG[dg].love}`,...rels.slice(0,2)],
      事业:[`看月柱，外面是${c.col[1].god}：${TG[c.col[1].god].work}`,has(/杀|官/)?`盘里有 ${has(/杀|官/)} 处官杀，有目标、有截止日期的时候你反而做得出来。`:'盘面上没有官杀，不太吃被人管那一套，自己定节奏更顺。',has(/印/)>1?'印也不少，学位、证书、写作这类事对你有加分。':''],
      钱:[has(/[偏正]财/)?`盘里有 ${has(/[偏正]财/)} 处财，对钱有感觉。${TG[all.find(g=>/[偏正]财/.test(g))].money}`:'盘面上没有明着的财，钱多半跟着本事和机会来，不用天天盯着它。',has(/食|伤/)?`有${all.find(g=>/食|伤/.test(g))}帮着生财：${TG[all.find(g=>/食|伤/.test(g))].money}`:'',has(/劫|比/)>2?'同伴星多，合伙和借钱先写清楚。':'']};
    let run='';
    if(c.yun){
      const Y=clockNow(),L=c.yun.list;if(yi===null){yi=L.findIndex(x=>Y<x.y+10);if(yi<0)yi=L.length-1;yy=null}
      const D=L[yi],ys=[...Array(10).keys()].map(i=>D.y+i);if(yy===null||!ys.includes(yy))yy=ys.includes(Y)?Y:ys[0];
      const gz=yearGz(yy),g1=godOf(c.dg,gz[0]),g2=godOf(c.dg,HIDE[gz[1]][0]),r=i=>c.col[i]?relZ(gz[1],c.col[i].z)[0]:null,cai=[g1,g2].find(g=>/[偏正]财/.test(g))||[g1,g2].find(g=>/食|伤/.test(g))||g1;
      const YT={整体:[g1===g2?`天干地支都是${g1}，这股劲会很明显。${TG[g1].yr}`:`面上是${g1}：${TG[g1].yr}`,g1===g2?'':`底下还有一层${g2}：${TG[g2].yr}`,r(3)?`跟时柱${RELT[r(3)]}。`:''],
        感情:[r(2)?`流年${gz[1]}和你的日支${c.col[2].z}${RELT[r(2)]}。`:'流年没有碰到你的日支，感情看你们自己怎么过。',`相处里会多一点${g2}的味道：${TG[g2].love}`],
        事业:[`做事的味道偏${g1}：${TG[g1].work}`,r(1)?`和月柱${RELT[r(1)]}，工作环境里会感觉到。`:''],
        钱:[`钱上看${cai}：${TG[cai].money}`]};
      run=`<section><h2>大运</h2><p>${c.yun.start[0]} 年 ${c.yun.start[1]} 月起运，十年一换。${yi===0&&Y<L[0].y?'现在还没起运。':''}</p>
        <div class="yun" id="yun">${L.map((x,i)=>`<button data-i="${i}" aria-pressed="${i===yi}"><small>${x.age} 岁起</small><b>${x.gz}</b><small>${x.y}</small></button>`).join('')}</div>
        <p><b>${D.gz}，${D.gods[0]}的十年。</b>${TG[D.gods[0]].run}${D.gods[1]!==D.gods[0]?`后劲来自${D.gods[1]}：${TG[D.gods[1]].run}`:''}</p>
        <h2 style="margin-top:24px">流年</h2><div class="yrs" id="yrs">${ys.map(y=>`<button data-y="${y}" aria-pressed="${y===yy}" class="${y===Y?'now':''}">${y}<small>${yearGz(y)}</small></button>`).join('')}</div>
        ${seg('yt',Object.keys(YT),yt)}<div class="talk" id="ytxt">${YT[yt].filter(Boolean).map(t=>`<p>${t}</p>`).join('')}</div></section>`;
    }
    app.innerHTML=head('bazi','八字','calm',`你是${sea}天的${c.dg}${c.me}，${DAY[c.dg].replace(/。$/,'')}。`,SEASON[sea][c.me])+`<section class="band sheet" style="flex:1"><div class="wrap">
      <section><div class="p8" style="--n:${c.col.length}">${c.col.map((q,i)=>`<div class="${i===2?'me':''}"><small>${N[i]}柱</small><small>${q.god}</small><b style="${el(q.g,0)}">${q.g}</b><b style="${el(q.z,1)}">${q.z}</b><span>${q.hide.map(([g,s])=>`${g} ${s}`).join('<br>')}</span><small>${q.ny}</small></div>`).join('')}</div>${edge(b)}${b.t?'':'<p class="edge">没填时间，先看三柱。</p>'}</section>
      <section><h2>说说你</h2>${seg('tp',Object.keys(TXT),topic)}<div class="talk">${TXT[topic].filter(Boolean).map(t=>`<p>${t}</p>`).join('')}</div></section>
      <section><h2>五行</h2><div class="bars">${WU.map(w=>`<div><span>${w}</span><i>${`<u style="background:${C[w]}"></u>`.repeat(c.cnt[w])||'没有'}</i></div>`).join('')}</div><p style="margin-top:12px">粗看日主${c.power}。${POWER[c.power]}</p></section>
      ${run||`<section><h2>大运和流年</h2>${needSex()}</section>`}
      <section><details><summary>四根柱子各管什么</summary><p>${c.col.map((q,i)=>NAYOF[N[i]]).join('。')}。</p></details><details><summary>怎么排的</summary><p>立春换年，节气换月，按北京时间的节气时刻算。${late()?'23 点以后算第二天。':'23 点到零点日柱算当天，时干用第二天的。'}起运按三天折一年，精确到分钟。强弱是粗算：月支占三份，其他各占一份。各派算强弱和用神的办法不一样，结论会有出入，当参考就好。感情这里看日支，对方是谁都一样看，不套“女看官、男看财”的老说法。</p></details></section></div></section>`;
    segOn('tp',t=>{topic=t;keep(baziV)});segOn('yt',t=>{yt=t;keep(baziV)});
    $$('#yun button').forEach(x=>x.onclick=()=>{yi=+x.dataset.i;yy=null;keep(baziV)});$$('#yrs button').forEach(x=>x.onclick=()=>{yy=+x.dataset.y;keep(baziV)});
    center('#yun');bindEdge(b,()=>{yi=null;keep(baziV)});bindSex(baziV);
  }
  const el=(ch,z)=>{const w=z?ZEL[ZHI.indexOf(ch)]:GEL[GAN.indexOf(ch)];return`background:${C[w]};${w==='水'?'color:'+P:''}`};
  function keep(v){const y=scrollY,s=$('#yun')?.scrollLeft,id=document.activeElement?.closest('[id]')?.id,t=document.activeElement?.dataset;v();scrollTo(0,y);if(s!=null&&$('#yun'))$('#yun').scrollLeft=s;
    if(id&&t){const k=Object.keys(t)[0];if(k)$(`#${id} [data-${k}="${t[k]}"]`)?.focus({preventScroll:true})}}
  const center=q=>{const e=$(q),o=e&&$('[aria-pressed=true]',e);if(o)e.scrollLeft=o.offsetLeft-e.clientWidth/2+o.clientWidth/2};

  // ───── 紫微
  const POS=[5,6,7,8,4,9,3,10,2,1,0,11];
  function ziweiV(){
    const b=S.me.birth;if(!b)return ask('ziwei','紫微斗数',ziweiV);
    if(!b.t){bg('水');app.innerHTML=head('ziwei','紫微斗数','think','紫微一定要有出生时间。','哪怕只记得大概几点。')+`<section class="band" style="flex:1"><div class="wrap">${form(b)}</div></section>`;return bindForm(ziweiV)}
    bg('水');const z=ziweiOf(b,late(),shift),Q=z.pal,ny=lunY();if(mode==='大限'&&!b.sex)mode='本命';
    let fm=null,fg=null,tag='',cap='';
    if(mode==='流年'){if(step===null)step=ny;fm=ZHI.indexOf(yearGz(step)[1]);fg=yearGz(step)[0];tag='年';cap=`${step} ${yearGz(step)}<br>虚岁 ${step-z.by+1}`}
    if(mode==='大限'){const o=[...Q].sort((a,b)=>a.dx[0]-b.dx[0]);if(step===null){step=o.findIndex(p=>ny-z.by+1<=p.dx[1]);if(step<0)step=11}const p=o[step];fm=ZHI.indexOf(p.z);fg=p.g;tag='限';cap=`虚岁 ${p.dx[0]} 到 ${p.dx[1]}<br>${z.by+p.dx[0]-1} 年起`}
    const role=p=>fm===null?Q[p].name:PAL[mod(fm-p,12)],fh=fg?huaOf(fg):{};if(zp===null)zp=fm??z.ming;
    const tri=[zp,mod(zp+4,12),mod(zp+6,12),mod(zp+8,12)];
    const hu=s=>`${z.hua[s]?`<i class="h h${z.hua[s]}">${z.hua[s]}</i>`:''}${fh[s]?`<i class="h f h${fh[s]}">${fh[s]}</i>`:''}`;
    const cell=p=>{const q=Q[p];return`<button data-p="${p}" aria-pressed="${p===zp}" class="${tri.includes(p)?'tri':''}" style="grid-area:c${p}" aria-label="${q.name}${q.main.length?'，'+q.main.join('、'):'，没有主星'}"><span class="mj">${q.main.map(s=>`<b>${s}<sub>${q.light[s]}</sub>${hu(s)}</b>`).join('')}</span><span class="mn">${q.sub.map(s=>`<em>${s}${hu(s)}</em>`).join('')}</span><span class="ft">${fm!==null?`<u>${tag}${role(p)==='命宫'?'命':role(p)}</u>`:''}<strong>${q.name}${q.shen?'·身':''}</strong><small>${q.dx?`${q.dx[0]}-${q.dx[1]} `:''}${q.g}${q.z}</small></span></button>`};
    const wantRole={自己:'命宫',感情:'夫妻',事业:'官禄',钱:'财帛',心情:'福德',出门:'迁移'},onTopic=Object.keys(wantRole).find(k=>wantRole[k]===role(zp));
    app.innerHTML=head('ziwei','紫微斗数','calm',opening(z),z.fw===null?'':`${z.ju}，命宫在${ZHI[z.ming]}，身宫在${Q[z.shen].name}${Q[z.shen].name==='命宫'?'':'宫'}。`)+`<section class="band sheet" style="flex:1"><div class="wrap zwgrid">
      <section class="zwbox">${seg('zm',['本命',...(b.sex?['大限']:[]),'流年'],mode)}<div class="zw">${POS.map(cell).join('')}<div class="mid" style="grid-area:mid"><div class="ava">${ling('calm',{face:true,still:true})}</div>${mode==='本命'?`<b>${z.ju}</b><small>${z.text.replace(' 年','年<br>').replace(' ','<br>')}</small>`:`<div class="stp"><button id="prev" aria-label="往前">‹</button><b>${cap}</b><button id="next" aria-label="往后">›</button></div>`}</div></div>
      <p class="tip">${fm===null?'点一宫看解读。圆点是四化：禄权科忌。':`圆点是本命四化，方块是${mode}的。`}</p>${b.sex?'':needSex()}${edge(b)}</section>
      ${fm!==null?`<section><h2>${mode==='流年'?`${step} 年`:'这十年'}的重点</h2><dl class="four">${SIHUA[fg].split(' ').map((s,i)=>{const h='禄权科忌'[i],p=Q.findIndex(q=>[...q.main,...q.sub].includes(s)),w=WHERE[Q[p].name];return`<div><dt><i class="h f h${h}">${h}</i>${s}，在${Q[p].name}</dt><dd>${{禄:`${w}这块容易有好事，顺手接住。`,权:`${w}这块你说了算，抓得住，也别抓太紧。`,科:`${w}这块有口碑，做了就让人看见。`,忌:`${w}这块会多挂心，慢一点，一次解决一件。`}[h]}</dd></div>`}).join('')}</dl></section>`:''}
      <section id="read"><div class="seg" id="zt">${Object.keys(wantRole).map(t=>`<button aria-pressed="${t===onTopic}" data-t="${t}">${t}</button>`).join('')}</div>${palace(z,zp,role(zp),fh)}</section>
      <section class="how"><details><summary>怎么排的</summary><p>用的是通行的三合派排法。四化照这张表：甲廉破武阳、乙机梁紫阴、丙同机昌廉、丁阴同机巨、戊贪阴右机、己武贪梁曲、庚阳武阴同、辛巨阳曲昌、壬梁紫左武、癸破巨阴贪。庚、戊、壬、癸几个天干，各派有不同排法。</p><p>闰月十五以前算本月，以后算下月。${late()?'23 点以后算第二天。':'23 点到零点算当天，有的派别算第二天，设置里可以改。'}年龄是虚岁。亮度各家也有出入。</p><p>紫微按正月初一换年，八字按立春换年，所以正月前后出生的人，两张盘的年份可能不一样，两边都没错。</p></details></section></div></section>`;
    segOn('zm',t=>{mode=t;step=null;zp=null;keep(ziweiV)});segOn('zt',t=>{zp=[...Array(12).keys()].find(p=>role(p)===wantRole[t]);keep(ziweiV)});
    $$('.zw [data-p]').forEach(x=>x.onclick=()=>{zp=+x.dataset.p;keep(ziweiV);const r=$('#read');if(r.getBoundingClientRect().top>innerHeight*.72)r.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'center'})});
    const go=d=>{step=mode==='流年'?Math.min(z.by+100,Math.max(z.by,step+d)):Math.min(11,Math.max(0,step+d));zp=null;keep(ziweiV)};if($('#prev')){$('#prev').onclick=()=>go(-1);$('#next').onclick=()=>go(1)}
    bindEdge(b,()=>keep(ziweiV));bindSex(ziweiV);
  }
  const opening=z=>{const m=z.pal[z.ming],o=z.pal[mod(z.ming+6,12)];return m.main.length?`命宫坐着${m.main.join('、')}。`:`命宫空着，借对面的${o.main.join('、')}来看。`};
  function palace(z,p,role,fh){
    const Q=z.pal,q=Q[p],[what,face,lead]=PT[role],opp=Q[mod(p+6,12)],own=q.main.length>0,src=own?q:opp,o=[];
    const nm=n=>n==='命宫'?n:n+'宫';
    src.main.forEach(s=>o.push(`<div><dt>${s}<em>${own?'':'借自对宫'}</em></dt><dd>${lead}：${ZX[s][face]}${own?`${LT[src.light[s]]}`:''}</dd></div>`));
    const hs=[...q.main,...q.sub].filter(s=>z.hua[s]).map(s=>`<div><dt><i class="h h${z.hua[s]}">${z.hua[s]}</i>${s}化${z.hua[s]}：${HT[z.hua[s]][0]}</dt><dd>${HT[z.hua[s]][1]}</dd></div>`);
    const fl=[...q.main,...q.sub].filter(s=>fh[s]).map(s=>`<div><dt><i class="h f h${fh[s]}">${fh[s]}</i>${mode}${s}化${fh[s]}</dt><dd>${HT[fh[s]][1]}</dd></div>`);
    return`<h2 style="margin-top:20px">${role===q.name?nm(role):`${mode}${nm(role)}，落在本命${nm(q.name)}`}</h2><p>${what}${q.shen&&role===q.name?'身宫也在这里，越往后，这一宫对你越重要。':''}</p>${own?'':`<p>这一宫没有主星，借对面${nm(opp.name)}的来看，味道会淡一点，也更灵活。</p>`}<dl style="margin-top:14px">${o.join('')}${fl.join('')}${hs.join('')}</dl>${q.sub.length?`<details><summary>还有 ${q.sub.length} 颗小星</summary><p>${q.sub.map(s=>SUBT[s]).join('<br>')}</p></details>`:''}`;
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
