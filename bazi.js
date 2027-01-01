// 八字怎么读：先算旺衰，再看月令取格、成败救应、喜忌、合冲，最后才说到大运流年。
// 规矩出自《子平真诠》《滴天髓》《穷通宝鉴》《渊海子平》，原文在 quotes.js。只算，不存任何人的资料。
const GRP=['比劫','食伤','财','官杀','印'],YANG=g=>GAN.indexOf(g)%2===0,gel=g=>GEL[GAN.indexOf(g)],zel=z=>ZEL[ZHI.indexOf(z)];
// 根的轻重照《子平真诠》第六篇：长生禄旺是重根，余气次之，墓库又次之，都强过天干一个比肩
const ROOT={木:{寅:3.2,卯:3.2,亥:2.4,辰:2,未:1.1},火:{巳:3.2,午:3.2,寅:2.4,未:2,戌:1.1},金:{申:3.2,酉:3.2,巳:1.4,戌:2,丑:1.3},水:{亥:3.2,子:3.2,申:2.4,丑:2,辰:1.1},土:{辰:2.9,戌:2.9,丑:2.9,未:2.9,午:1.6,巳:1.6,寅:.6,申:.6}};
const SANHE={水:'申子辰',木:'亥卯未',火:'寅午戌',金:'巳酉丑'},SANHUI={木:'寅卯辰',火:'巳午未',金:'申酉戌',水:'亥子丑'};
const WUHE=['甲己','乙庚','丙辛','丁壬','戊癸'],heOf=g=>{const p=WUHE.find(x=>x.includes(g));return p[0]===g?p[1]:p[0]};
const keOf=a=>WU[mod(WU.indexOf(a)+2,5)],shengOf=a=>WU[mod(WU.indexOf(a)+1,5)];

function power(ps){ // 各行的力量
  const dg=ps[2][0],P=Object.fromEntries(WU.map(w=>[w,0])),zs=ps.map(p=>p[1]),ju=[],tou=ps.map(p=>gel(p[0]));
  ps.forEach((p,i)=>{if(i!==2)P[gel(p[0])]+=1;const m=i===1?1.7:i===2?1.15:1;WU.forEach(w=>{const q=ROOT[w][p[1]]||0;P[w]+=q*m*(q<2.4&&!tou.includes(w)?.5:1)})});
  Object.entries(SANHE).forEach(([w,s])=>{if([...s].every(z=>zs.includes(z))){P[w]+=3;ju.push({w,s,t:'三合'})}else{const mid=s[1],h=[...s].filter(z=>zs.includes(z));if(h.length===2&&h.includes(mid)){P[w]+=.8;ju.push({w,s:h.join(''),t:'半合'})}}});
  Object.entries(SANHUI).forEach(([w,s])=>{if([...s].every(z=>zs.includes(z))){P[w]+=3;ju.push({w,s,t:'三会'})}});
  const me=gel(dg),by=GRP.map((_,k)=>P[WU[mod(WU.indexOf(me)+k,5)]]);
  return{P,by,ju,me};
}
function judge(ps){
  const {P,by,ju,me}=power(ps),dg=ps[2][0],zs=ps.map(p=>p[1]),rt=zs.reduce((q,z)=>q+(ROOT[me][z]||0),0),sup=by[0]*1.15+by[4]*(rt<1?.55:rt<2.5?.8:.95)+1.1,opp=by[1]*.85+by[2]*.85+by[3]*.95,r=sup/(sup+opp);
  const roots=zs.map((z,i)=>[z,ROOT[me][z]||0,i]).filter(x=>x[1]),root=roots.reduce((s,x)=>s+x[1],0),help=ps.filter((p,i)=>i!==2&&[me,WU[mod(WU.indexOf(me)+4,5)]].includes(gel(p[0]))).length;
  const mk=mod(WU.indexOf(zel(zs[1]))-WU.indexOf(me),5),ling=mk===0?'旺':mk===4?'相':mk===1?'休':mk===2?'囚':'死';
  // 从：日主没有像样的根，身边也没有印比
  const tot=by.reduce((a,b)=>a+b,0),topk=by.indexOf(Math.max(...by));
  let kind='常',cong=null;
  const t3=by[1]>by[2]&&by[1]>by[3]?1:by[2]>=by[3]?2:3;if(r<.27&&root<=1.4&&by[4]<2.6&&!(t3===3&&by[1]>2.4&&by[1]*2>by[3])){kind='从';cong=t3}
  else if(r>.7&&by[3]<2.3&&by[2]<3.6)kind='专旺';
  const lv=kind!=='常'?kind:r>.66?'很强':r>.545?'偏强':r>.455?'中和':r>.33?'偏弱':'很弱';
  return{P,by,ju,me,dg,r,roots,root,help,ling,mk,kind,cong,lv,w:kind==='常'?Math.max(-1,Math.min(1,(r-.5)*3.2)):0,tot,topk};
}
// 调候：《穷通宝鉴》每个日干在每个月要用的天干，先后按原文。寅月起，逗号前是主用，后是次用
const TIAO={
甲:'丙癸|庚戊丁|庚壬|癸丁庚|癸丁庚|丁庚癸|丁庚|丁丙庚|庚甲丁癸|庚丁丙|丁庚丙|庚丁丙',
乙:'丙癸|丙癸|癸丙|癸辛|癸丙|癸丙|丙己癸|癸丙丁|癸辛|丙戊|丙|丙',
丙:'壬庚|壬己|壬甲|壬庚|壬庚|壬庚|壬戊|壬癸|甲壬|甲戊庚壬|壬戊己|壬甲',
丁:'甲庚|庚甲|甲庚|甲庚|壬庚癸|甲壬庚|甲庚丙|甲庚丙|甲庚戊|甲庚|甲庚|甲庚',
戊:'丙甲癸|丙甲癸|甲丙癸|甲丙癸|壬甲丙|癸丙甲|丙癸甲|丙癸|甲癸丙|甲丙|丙甲|丙甲',
己:'丙庚甲|甲癸丙|丙癸甲|癸丙|癸丙|癸丙|癸丙辛|癸丙辛|甲癸丙|丙甲戊|丙甲|丙甲',
庚:'丙甲丁|丁甲庚|甲丁|壬戊丙|壬癸|丁甲|丁甲|丁甲丙|甲壬|丁丙甲|丁甲丙|丙丁甲',
辛:'己壬庚|壬甲|壬甲|壬甲癸|壬己癸|壬庚甲|壬甲戊|壬甲|壬甲|壬丙|丙壬甲|丙壬戊',
壬:'庚丙戊|戊辛庚|甲庚|壬辛庚|癸庚辛|辛甲癸|戊丁|甲庚|甲丙|戊丙庚|戊丙|丙丁甲',
癸:'辛丙|庚辛|丙辛甲|辛庚|庚辛壬|庚辛|丁甲|辛丙|辛甲|庚辛丁|丙辛|丙丁壬'};
const tiaoOf=(dg,mz)=>[...TIAO[dg].split('|')[mod(ZHI.indexOf(mz)-2,12)]];

// 取格：《子平真诠》第八、第十、十六篇，专看月令，透出来的先用，会成局的跟着局变
const TGN=['年干','月干','日干','时干'],ZN=['年支','月支','日支','时支'],SHORT={正官:'官',七杀:'杀',正财:'财',偏财:'财',正印:'印',偏印:'印',食神:'食',伤官:'伤',比肩:'比',劫财:'比'};
function geju(ps,J=judge(ps)){
  const dg=J.dg,zb=ps[1][1],hid=[...HIDE[zb]],me=J.me,T=ps.map((p,i)=>({g:p[0],i})).filter(x=>x.i!==2),zs=ps.map(p=>p[1]);
  const S={};['官','杀','财','印','食','伤','比'].forEach(k=>S[k]={tou:[],cang:[],an:[]});
  T.forEach(x=>S[SHORT[godOf(dg,x.g)]].tou.push({...x,god:godOf(dg,x.g)}));
  zs.forEach((z,i)=>[...HIDE[z]].forEach((g,k)=>S[SHORT[godOf(dg,g)]][k?'an':'cang'].push({g,z,i,god:godOf(dg,g)})));
  const has=k=>S[k].tou.length+S[k].cang.length>0,tou=k=>S[k].tou.length>0,pw=k=>J.by[k];
  // 被别的天干合走（日干自己去合不算）
  const hed=x=>T.find(y=>Math.abs(y.i-x.i)===1&&y.g===heOf(x.g)||(x.i===1&&y.i===3||x.i===3&&y.i===1)&&false);
  const touG=hid.filter(g=>T.some(x=>x.g===g)),ben=hid[0],ren={甲:'卯',丙:'午',戊:'午',庚:'酉',壬:'子'}[dg]===zb;
  let st=ben,how='藏',ju=J.ju.find(j=>j.t!=='半合'&&j.s.includes(zb)&&j.w!==me);
  const other=touG.filter(g=>gel(g)!==me);
  if(other.includes(ben)){how='本气透'}else if(other.length){st=other[0];how='余气透'}
  else if(ju){const c=GAN.split('').filter(g=>gel(g)===ju.w);st=T.map(x=>x.g).find(g=>c.includes(g))||HIDE[ju.s[1]][0];how='会局'}
  let key=gel(st)===me?(ren?'刃':'禄'):SHORT[godOf(dg,st)];if(dg==='戊'&&zb==='午'&&!other.length)key='刃';
  const name={官:'正官格',杀:'七杀格',财:'财格',印:'印格',食:'食神格',伤:'伤官格',刃:'阳刃格',禄:zb===({甲:'寅',乙:'卯',丁:'午',庚:'申',辛:'酉',壬:'亥',癸:'子'}[dg])?'建禄格':'月劫格'}[key];
  const ok=[],bad=[],gf=[0,0,0,0,0],w=J.w,at=x=>(x.z?ZN[x.i]+x.z+'里的':TGN[x.i])+x.g+gel(x.g),one=k=>S[k].tou[0]||S[k].cang[0]||S[k].an[0];
  const good=(id,...k)=>ok.push({id,k:k.map(one).filter(Boolean).map(at)}),an=[],ACT=k=>tou(k)||J.ju.some(j=>j.t!=='半合'&&S[k].cang.some(x=>gel(x.g)===j.w)),
    evil=(id,k,save)=>{const o={id,k:k.map(one).filter(Boolean).map(at),save:save||null,g:k.length?one(k[0])?.g:null};if(k.length&&!ACT(k[0])&&!['官冲','官合','杀无制','财官身弱','劫争财'].includes(id)){if(one(k[0])&&!one(k[0]).z||S[k[0]].cang.length)an.push(o)}else bad.push(o)};
  const near=(a,b)=>S[a].tou.some(x=>S[b].tou.some(y=>Math.abs(x.i-y.i)===1)),cut=(a,b,c)=>S[c].tou.some(z=>S[a].tou.some(x=>S[b].tou.some(y=>(z.i-x.i)*(z.i-y.i)<0)));
  const chong=zs.map((z,i)=>[z,i]).filter(([z,i])=>i!==1&&relZ(zb,z).includes('冲')),jie=zs.some((z,i)=>i!==1&&relZ(zb,z).some(r=>r==='合'||r==='半合'));
  const G=(a)=>a.forEach((v,i)=>gf[i]+=v);
  if(J.kind==='常'){
  if(key==='官'){
    if(has('财'))good('官财','财');if(has('印'))good('官印','印');
    if(has('伤'))evil('官伤',['伤'],tou('印')?{id:'印护',k:one('印')}:tou('财')&&tou('伤')?{id:'伤财官',k:one('财')}:null);
    if(has('杀')){const a=S.杀.tou.find(hed);evil('官杀混',['杀'],a?{id:'合杀',k:hed(a)}:tou('食')?{id:'食制',k:one('食')}:null)}
    const h=S.官.tou.find(hed);if(h)evil('官合',['官']);if(chong.length)evil('官冲',[],jie?{id:'合解',k:null}:null);
    if(!has('财')&&!has('印'))evil('孤官',[]);
    G(has('伤')&&has('印')?[.1,-.5,-.4,.4,.5]:w<0?[.3,-.5,0,0,.5]:[0,-.5,.5,.3,.2]);
  }else if(key==='杀'){
    const sh=has('食')||has('伤'),y=has('印');if(sh&&w>-.6)good('杀食',has('食')?'食':'伤');if(y&&!(sh&&w>.2))good('杀印','印');if(has('比')&&w<.2&&S.比.cang.length)good('杀刃','比');
    if(has('财')&&!sh&&!y)evil('杀财',['财']);if(sh&&tou('印')&&(near('食','印')||near('伤','印')))evil('杀枭',['印'],tou('财')?{id:'财去印',k:one('财')}:null);if(!sh&&!y)evil('杀无制',['杀']);if(has('官'))evil('杀混官',['官'],S.官.tou.some(hed)||sh?{id:'取清',k:null}:null);
    G(y&&(w<0||!sh)?[.3,.1,-.5,.1,.6]:w<0?[.5,.1,-.5,-.4,.4]:pw(3)>pw(1)*1.1?[.1,.6,-.3,-.3,-.2]:[0,-.1,.4,.4,-.3]);
  }else if(key==='财'){
    if(has('官')&&w>-.45&&!tou('伤'))good('财官','官');if((has('食')||has('伤'))&&w>-.3)good('财食',has('食')?'食':'伤');if(tou('印')&&!near('财','印'))good('财印','印');
    if(pw(0)>pw(2)*1.5)evil('财劫',['比'],tou('食')||tou('伤')?{id:'食化',k:one(tou('食')?'食':'伤')}:tou('官')||tou('杀')?{id:'官制劫',k:one(tou('官')?'官':'杀')}:null);
    if(tou('杀')){const a=S.杀.tou.find(hed);evil('财杀',['杀'],a?{id:'合杀',k:hed(a)}:tou('食')?{id:'食制',k:one('食')}:tou('印')?{id:'印化',k:one('印')}:null)}
    if(tou('印')&&near('财','印'))evil('财印碍',['印'],cut('财','印','官')?{id:'官隔',k:one('官')}:null);if(w<-.35&&has('官'))evil('财官身弱',['官'],has('印')?{id:'印扶',k:one('印')}:null);
    G(w<-.2?[.5,-.3,-.5,-.3,.4]:w>.2?(pw(0)>pw(2)*1.5?[-.5,.6,.2,.3,-.3]:[-.3,.3,.5,.3,-.2]):[.1,.2,.2,.1,.1]);
  }else if(key==='印'){
    const yz=pw(4)>=pw(0)+pw(1)*.5;if(has('官'))good('印官','官');if(has('杀')&&!(w>.3&&yz))good('印杀','杀');if((has('食')||has('伤'))&&w>.1)good('印食',has('食')?'食':'伤');if(has('财')&&w>.3&&yz)good('印财','财');
    if(has('财')&&!(w>.3&&yz))evil('印逢财',['财'],tou('比')?{id:'劫护印',k:one('比')}:S.财.tou.some(hed)?{id:'合财',k:hed(S.财.tou.find(hed))}:tou('官')?{id:'官隔',k:one('官')}:null);if(w>.3&&yz&&tou('杀'))evil('印重杀',['杀'],tou('食')?{id:'食制',k:one('食')}:null);
    G(w>.25?[-.3,.5,.5,0,-.4]:w<-.1?[.3,-.3,-.6,.3,.5]:[.1,.3,-.2,.2,.1]);
  }else if(key==='食'||key==='伤'){
    const js='庚辛'.includes(dg)&&gel(st)==='水',mh='甲乙'.includes(dg)&&gel(st)==='火';
    if(has('财'))good('食财','财');if(key==='食'){if(has('杀')&&!has('财'))good(has('印')?'食杀印':'食制杀','杀')}
    else{if(has('印')&&w<.15)good('伤印','印');if(has('杀')&&has('印')&&!has('财'))good('伤杀印','杀');if(js&&has('官'))good('金水官','官')}
    if(key==='食'&&S.印.tou.some(x=>x.god==='偏印'))evil('枭夺食',['印'],tou('财')?{id:'财护食',k:one('财')}:has('杀')?{id:'就杀',k:one('杀')}:null);
    if(key==='伤'&&has('官')&&!js)evil('伤见官',['官'],tou('财')?{id:'财解',k:one('财')}:tou('印')?{id:'印护',k:one('印')}:null);
    if(key==='伤'&&has('印')&&w>.35)evil('伤轻印重',['印']);if(has('财')&&tou('杀')){const a=S.杀.tou.find(hed);evil('食财杀',['杀'],a?{id:'合杀',k:hed(a)}:null)}
    if(!has('财')&&!has('印')&&!has('杀'))evil('食无财',[]);
    G(w<-.2?[.4,-.4,-.3,-.3,.6]:[-.1,.3,.5,js?.3:-.4,-.2]);
  }else if(key==='刃'){
    const gs=has('官')||has('杀'),ss=has('食')||has('伤');if(gs)good('刃官',has('杀')?'杀':'官');else if(ss)good('刃食',has('食')?'食':'伤');
    if(!gs)evil('刃无制',[],ss?{id:'泄秀',k:one(has('食')?'食':'伤')}:null);else if(tou('食')||tou('伤'))evil('刃带伤',[tou('食')?'食':'伤'],tou('印')?{id:'印护',k:one('印')}:null);
    G(gs?[-.4,-.1,.4,.5,0]:[-.4,.6,.4,0,-.3]);
  }else{
    const ss=has('食')||has('伤'),s1=has('食')?'食':'伤';
    if(tou('官')){if(has('财')||has('印'))good('禄官',has('财')?'财':'印');else evil('孤官',[]);if(tou('伤'))evil('官伤',['伤'],tou('印')?{id:'印护',k:one('印')}:S.伤.tou.some(hed)?{id:'合伤',k:hed(S.伤.tou.find(hed))}:null);G([-.2,-.4,.5,.4,.1])}
    else if(tou('杀')){if(ss)good('禄杀',s1);else evil('杀无制',['杀'],has('印')?{id:'印化',k:one('印')}:null);if(tou('财'))evil('财党杀',['财']);G(ss?[0,.4,-.2,.1,-.1]:[.1,.4,-.3,-.2,.3])}
    else if(has('财')){if(ss)good('禄财',s1);else evil('劫争财',['财']);G([-.4,.6,.4,.2,-.3])}
    else if(ss){good('禄食',s1);G([-.2,.5,.6,-.1,-.3])}else{evil('禄无依',[]);G([-.3,.6,.4,.3,-.4])}
  }}
  const open=bad.filter(b=>!b.save),state=J.kind!=='常'?J.kind:!bad.length?(ok.length?'成':'平'):open.length?(ok.length?'带忌':'破'):'救应';
  return{key,name,st,how,an,ju:how==='会局'?ju:null,zb,S,ok,bad,gf,state,god:godOf(dg,st),ren};
}

// 喜忌：扶抑定大方向，调候补一笔，从格和专旺反过来顺着走。得分大于零是喜
function favor(ps,J=judge(ps),Gj=geju(ps,J)){
  const me=WU.indexOf(J.me),E=k=>WU[mod(me+k,5)],f=Object.fromEntries(WU.map(w=>[w,0])),b=J.by,add=(k,v)=>f[E(k)]+=v,w=J.w;
  if(J.kind==='从'){const t=J.cong;add(0,-1);add(4,-1.1);add(1,.8);add(2,.9);add(3,t===1?-.5:.9);if(t!==1)add(1,-.3)}
  else if(J.kind==='专旺'){add(0,.7);add(4,.6);add(1,.9);add(2,-.3);add(3,-1)}
  else{
    if(w>=0){ // 身强：要泄、要耗、要管
      const yin=b[4]>b[0]*1.05;add(0,-1*w-.1);add(4,-.9*w-.1);add(1,yin?.5*w:.9*w);add(2,yin?1*w+.1:.75*w);add(3,yin?.35*w:.8*w);if(w>.35&&b[3]<1.6){add(3,-1.3*w);add(1,.2)} // 旺极不可激
    }else{ // 身弱：看是谁把它耗弱的
      const v=-w,t=[1,2,3].sort((x,y)=>b[y]-b[x])[0];add(4,(t===2?.7:1)*v+.1);add(0,(t===2?1.1:t===3?.6:.8)*v+.1);
      add(1,(t===3?.25:-.7)*v);add(2,(t===1?-.5:-.8)*v);add(3,(t===1?-.3:-.9)*v);
    }
  }
  const T=tiaoOf(J.dg,ps[1][1]),cold='亥子丑'.includes(ps[1][1]),hot='巳午未'.includes(ps[1][1]);
  const sea=cold||hot?TUNE.tc:TUNE.tn;if(J.kind==='常'){T.slice(0,2).forEach((g,i)=>f[gel(g)]+=sea*(i?.5:1));if(cold){f.火+=TUNE.cold;f.水-=TUNE.cold*.6}if(hot){f.水+=TUNE.hot;f.火-=TUNE.hot*.6}}
  Gj.gf.forEach((v,k)=>add(k,v*TUNE.ge));
  return f;
}
const TUNE={ge:.5,tc:.15,tn:.1,cold:.15,hot:.1,chong:.25,he:.3,ju:.5,zhi:1.3};
// 一步运（或一年）放进原局，打一个分并记下为什么
function luck(ps,gz,J=judge(ps),f=favor(ps,J)){
  const g=gz[0],z=gz[1],zs=ps.map(p=>p[1]),h=[...HIDE[z]],wt=h.length===1?[1]:h.length===2?[.75,.25]:[.68,.2,.12],why=[];
  let sg=f[gel(g)],sz=h.reduce((s,x,i)=>s+f[gel(x)]*wt[i],0);
  if(keOf(gel(g))===zel(z))sz*=.75;if(keOf(zel(z))===gel(g))sg*=.7;if(ROOT[gel(g)][z])sg*=1.1;
  ps.forEach((p,i)=>{if(i!==2&&heOf(p[0])===g){const v=f[gel(p[0])];sg-=v*TUNE.he;sg*=.7;why.push({t:'合干',i,g:p[0],v})}});
  zs.forEach((x,i)=>{if(relZ(x,z).includes('冲')){const v=f[zel(x)],sb=relZ(x,z);sz-=v*TUNE.chong*(i===1?1.3:i===2?1.1:.8);why.push({t:'冲',i,z:x,v})}});
  Object.entries(SANHE).forEach(([w,s])=>{if(!s.includes(z))return;const o=[...s].filter(x=>x!==z);if(o.every(x=>zs.includes(x))){sz+=f[w]*TUNE.ju;why.push({t:'会局',w,s})}});
  Object.entries(SANHUI).forEach(([w,s])=>{if(!s.includes(z))return;const o=[...s].filter(x=>x!==z);if(o.every(x=>zs.includes(x))){sz+=f[w]*TUNE.ju;why.push({t:'会方',w,s})}});
  return{g:sg,z:sz,v:sg+sz*TUNE.zhi,why};
}
