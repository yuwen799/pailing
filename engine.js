// 起卦、抽牌、历法。这里只算，不碰页面。
const GAN='甲乙丙丁戊己庚辛壬癸',ZHI='子丑寅卯辰巳午未申酉戌亥';
const GEL=['木','木','火','火','土','土','金','金','水','水'],ZEL=['水','土','木','木','土','火','火','土','金','金','土','水'];
const WU=['木','火','土','金','水'];
const mod=(a,n)=>((a%n)+n)%n;

// 真随机：浏览器的加密随机数，丢掉会造成偏差的余数
function rnd(n){const max=Math.floor(2**32/n)*n,u=new Uint32Array(1);do crypto.getRandomValues(u);while(u[0]>=max);return u[0]%n}
function shuffled(n){const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}

// 某一刻的农历数。闰月按同名月算；23 点后默认仍算当天，late 为真时算第二天。
function lunarOf(t,late=false){
  const d=new Date(t),h=d.getHours(),shi=Math.floor((h+1)/2)%12+1;
  const e=new Date(d.getFullYear(),d.getMonth(),d.getDate()+(late&&h===23?1:0));
  const l=Solar.fromYmd(e.getFullYear(),e.getMonth()+1,e.getDate()).getLunar();
  const now=Solar.fromYmdHms(d.getFullYear(),d.getMonth()+1,d.getDate(),h,d.getMinutes(),0).getLunar();
  const day=l.getDayInGanZhi();
  return{y:ZHI.indexOf(l.getYearZhi())+1,m:Math.abs(l.getMonth()),leap:l.getMonth()<0,d:l.getDay(),h:shi,
    text:`${l.getMonthInChinese()}月${l.getDayInChinese()} ${ZHI[shi-1]}时`,day,mz:now.getMonthZhiExact(),jie:l.getJieQi()||''};
}
// 小六壬：每一步都从落点起，落点本身算一
function liuren(a,b,c){const i=mod(a-1,6),j=mod(i+b-1,6),k=mod(j+c-1,6);return[i,j,k]}
// 梅花：给上卦数、下卦数、动爻数，除尽算最后一个
const rem=(n,k)=>mod(n-1,k)+1;
const guaNo=b=>GUA.findIndex(x=>x&&x.b===b);
const hexBits=(u,l)=>GUA[l].b+GUA[u].b; // 自下而上
const hexOf=b=>({u:guaNo(b.slice(3)),l:guaNo(b.slice(0,3)),b});
function meihua(un,ln,mn){
  const u=rem(un,8),l=rem(ln,8),mv=rem(mn,6),b=hexBits(u,l);
  const f=[...b];f[mv-1]=f[mv-1]==='1'?'0':'1';const bb=f.join('');
  const src=(b==='111111'||b==='000000')?bb:b; // 乾坤无互，互其变卦
  const hu=src.slice(1,4)+src.slice(2,5),low=mv<=3;
  const ben=hexOf(b),bian=hexOf(bb);
  const ti=low?u:l,yong=low?l:u,yongB=low?bian.l:bian.u;
  return{ben,hu:hexOf(hu),bian,mv,ti,yong,yongB,rel:relate(GUA[ti].el,GUA[yong].el),relB:relate(GUA[ti].el,GUA[yongB].el)};
}
const meihuaTime=L0=>{const s=L0.y+L0.m+L0.d;return[s,s+L0.h,s+L0.h]};
const hexName=h=>HEX[''+h.u+h.l];
function relate(ti,yong){const k=mod(WU.indexOf(yong)-WU.indexOf(ti),5);return['比和','体生用','体克用','用克体','用生体'][k]}
// 以日主看某一行
function tenOf(me,el){return['同','我生','我克','克我','生我'][mod(WU.indexOf(el)-WU.indexOf(me),5)]}
// 旺相休囚死
function season(mz,el){const s=ZEL[ZHI.indexOf(mz)];return['旺','相','死','囚','休'][mod(WU.indexOf(el)-WU.indexOf(s),5)]}

function bazi(date,time,late=false){
  const [y,m,d]=date.split('-').map(Number),[h,mi]=(time||'12:00').split(':').map(Number);
  const e=Solar.fromYmdHms(y,m,d,h,mi,0).getLunar().getEightChar();e.setSect(late?1:2);
  const ps=[e.getYear(),e.getMonth(),e.getDay()];if(time)ps.push(e.getTime());
  const cnt=Object.fromEntries(WU.map(w=>[w,0]));
  ps.forEach(x=>{cnt[GEL[GAN.indexOf(x[0])]]++;cnt[ZEL[ZHI.indexOf(x[1])]]++});
  return{ps,cnt,me:GEL[GAN.indexOf(ps[2][0])],dg:ps[2][0],mz:ps[1][1]};
}
