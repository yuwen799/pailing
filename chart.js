// 八字和紫微斗数排盘。只算，不碰页面；生辰从页面传进来，这里不存任何人的资料。
// 紫微的安星按通行口诀写（四化：甲廉破武阳、乙机梁紫阴、丙同机昌廉、丁阴同机巨、戊贪阴右机、己武贪梁曲、庚阳武阴同、辛巨阳曲昌、壬梁紫左武、癸破巨阴贪），
// 结果和 iztro 2.7.1（MIT，github.com/SylarLong/iztro）逐宫核对过；星曜亮度表取自 iztro。
const HIDE={子:'癸',丑:'己癸辛',寅:'甲丙戊',卯:'乙',辰:'戊乙癸',巳:'丙庚戊',午:'丁己',未:'己丁乙',申:'庚壬戊',酉:'辛',戌:'戊辛丁',亥:'壬甲'};
const godOf=(me,g)=>{const a=GAN.indexOf(me),b=GAN.indexOf(g),k=mod((b>>1)-(a>>1),5),same=a%2===b%2;return[['比肩','劫财'],['食神','伤官'],['偏财','正财'],['七杀','正官'],['偏印','正印']][k][same?0:1]};
const gzOf=i=>GAN[mod(i,10)]+ZHI[mod(i,12)],gzNo=s=>{for(let i=0;i<60;i++)if(gzOf(i)===s)return i};
const yearGz=y=>gzOf(y-4);

// 某时区在某一刻比 UTC 快多少分钟（浏览器自带时区库，含 1986 到 1991 年中国夏令时）
function tzOff(tz,ut){const p={};new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'}).formatToParts(new Date(ut)).forEach(x=>p[x.type]=+x.value);return Math.round((Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second)-ut)/6e4)}
// 均时差，分钟
function eot(ut){const d=new Date(ut),n=(ut-Date.UTC(d.getUTCFullYear(),0,1))/864e5,g=2*Math.PI/365*(n-.5);return 229.18*(75e-6+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g))}
const U=ms=>{const d=new Date(ms);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate(),d.getUTCHours(),d.getUTCMinutes()]};
const p2=n=>String(n).padStart(2,'0');

// 出生时间换成三样：真实时刻 ut，排日柱时柱用的当地时间 loc，和它离时辰交界还有几分钟
function birthTime(b){
  const [y,m,d]=b.d.split('-').map(Number),[h,mi]=(b.t||'12:00').split(':').map(Number),tz=b.tz||'Asia/Shanghai',wall=Date.UTC(y,m-1,d,h,mi);
  let ut=wall-tzOff(tz,wall)*6e4;ut=wall-tzOff(tz,ut)*6e4;
  const off=tzOff(tz,ut),std=Math.min(tzOff(tz,Date.UTC(y,0,1)),tzOff(tz,Date.UTC(y,6,1))),dst=off-std>0&&off-std<=120?off-std:0;
  const lon=Number.isFinite(b.lon)?b.lon:null,sun=lon===null?null:ut+(lon*4+eot(ut))*6e4,use=sun!==null&&b.ts!==false;
  const loc=use?sun:wall-dst*6e4,q=U(loc),mm=q[3]*60+q[4],to=mod(mm-60,120);// 距上一个单数整点几分
  const near=to<=60?{min:to,dir:-1}:{min:120-to,dir:1},shi=Math.floor((q[3]+1)/2)%12;
  return{ut,loc,sun,use,dst,shi,near:{...near,shi:mod(shi+near.dir,12)}};
}
function fourPillars(b,late,shift=0){
  const T=birthTime(b),loc=T.loc+shift*6e4,L=Solar.fromYmdHms(...U(loc),0).getLunar(),C8=Solar.fromYmdHms(...U(T.ut+288e5),0).getLunar(); // 年月看节气真实时刻（东八区）
  const e=L.getEightChar();e.setSect(late?1:2);
  const ps=[C8.getYearInGanZhiExact(),C8.getMonthInGanZhiExact(),e.getDay()];if(b.t)ps.push(e.getTime());
  return{T,L,C8,ps,loc};
}
// 整张八字：四柱、十神、藏干、五行、大运
function fullBazi(b,late,shift=0){
  const {T,C8,ps,loc}=fourPillars(b,late,shift),me=ps[2][0],cnt=Object.fromEntries(WU.map(w=>[w,0]));
  ps.forEach(x=>{cnt[GEL[GAN.indexOf(x[0])]]++;cnt[ZEL[ZHI.indexOf(x[1])]]++});
  const col=ps.map((x,i)=>({g:x[0],z:x[1],god:i===2?'日主':godOf(me,x[0]),hide:[...HIDE[x[1]]].map(g=>[g,godOf(me,g)]),ny:LunarUtil.NAYIN[x]}));
  // 粗看强弱：月支算三份，其余地支各一份（按藏干分），天干各一份
  let sup=0,all=0;const add=(g,w)=>{all+=w;const k=godOf(me,g);if(/比|劫|印/.test(k))sup+=w};
  col.forEach((c,i)=>{if(i!==2)add(c.g,1);const h=c.hide,w=h.length===1?[1]:h.length===2?[.7,.3]:[.6,.25,.15],m=i===1?3:1.2;h.forEach(([g],k)=>add(g,w[k]*m))});
  const r=sup/all,power=r>.56?'偏强':r<.44?'偏弱':'差不多';
  let yun=null;
  if(b.sex){
    const fw=(GAN.indexOf(ps[0][0])%2===0)===(b.sex==='m'),j=(fw?C8.getNextJie():C8.getPrevJie()).getSolar();
    const jt=Date.UTC(j.getYear(),j.getMonth()-1,j.getDay(),j.getHour(),j.getMinute(),j.getSecond())-288e5,min=Math.abs(jt-T.ut)/6e4;
    const Y=Math.floor(min/4320),M=Math.floor(min%4320/360),D=Math.floor(min%360/12),[y,m,d]=U(T.ut+288e5),st=new Date(Date.UTC(y+Y,m-1+M,d+D)),y0=st.getUTCFullYear(),mz=gzNo(ps[1]);
    yun={fw,Y,M,D,start:[y0,st.getUTCMonth()+1],jie:(fw?C8.getNextJie():C8.getPrevJie()).getName(),list:[...Array(9).keys()].map(i=>{const gz=gzOf(mz+(fw?i+1:-i-1));return{gz,y:y0+i*10,age:y0+i*10-y+1,gods:[godOf(me,gz[0]),godOf(me,HIDE[gz[1]][0])]}})};
  }
  return{ps,col,cnt,me:GEL[GAN.indexOf(me)],dg:me,mz:ps[1][1],power,yun,T,loc};
}
// 地支之间的关系
const PAIRS={合:['子丑','寅亥','卯戌','辰酉','巳申','午未'],冲:['子午','丑未','寅申','卯酉','辰戌','巳亥'],害:['子未','丑午','寅巳','卯辰','申亥','酉戌'],刑:['子卯','寅巳','巳申','寅申','丑戌','戌未','丑未'],半合:['申子','子辰','亥卯','卯未','寅午','午戌','巳酉','酉丑']};
const relZ=(a,b)=>Object.keys(PAIRS).filter(k=>PAIRS[k].some(p=>p===a+b||p===b+a));

// ───── 紫微斗数
const PAL=['命宫','兄弟','夫妻','子女','财帛','疾厄','迁移','仆役','官禄','田宅','福德','父母'];
const SIHUA={甲:'廉贞 破军 武曲 太阳',乙:'天机 天梁 紫微 太阴',丙:'天同 天机 文昌 廉贞',丁:'太阴 天同 天机 巨门',戊:'贪狼 太阴 右弼 天机',己:'武曲 贪狼 天梁 文曲',庚:'太阳 武曲 太阴 天同',辛:'巨门 太阳 文曲 文昌',壬:'天梁 紫微 左辅 武曲',癸:'破军 巨门 太阴 贪狼'};
const LIGHT={紫微:'旺旺得旺庙庙旺旺得旺平庙',天机:'得旺利平庙陷得旺利平庙陷',太阳:'旺庙旺旺旺得得平不陷陷不',武曲:'得利庙平旺庙得利庙平旺庙',天同:'利平平庙陷不旺平平庙旺不',廉贞:'庙平利陷平利庙平利陷平利',天府:'庙得庙得旺庙得旺庙得庙庙',太阴:'旺陷陷陷不不利旺旺庙庙庙',贪狼:'平利庙陷旺庙平利庙陷旺庙',巨门:'庙庙陷旺旺不庙庙陷旺旺不',天相:'庙陷得得庙得庙陷得得庙庙',天梁:'庙庙庙陷庙旺陷得庙陷庙旺',七杀:'庙旺庙平旺庙庙旺庙平旺庙',破军:'得陷旺平庙旺得陷旺平庙旺'}; // 从寅起
const JUNO=['金四局','火六局','木三局','土五局','金四局','火六局','水二局','土五局','金四局','木三局','水二局','土五局','火六局','木三局','水二局','金四局','火六局','木三局','土五局','金四局','火六局','水二局','土五局','金四局','木三局','水二局','土五局','火六局','木三局','水二局'];
const huaOf=g=>Object.fromEntries(SIHUA[g].split(' ').map((s,i)=>[s,'禄权科忌'[i]]));
function ziweiAt(y,m,d,shi,sex){ // 公历日期已经处理过子时换日；shi 子0
  const l=Solar.fromYmd(y,m,d).getLunar(),yg=l.getYearGan(),yz=ZHI.indexOf(l.getYearZhi()),day=l.getDay(),leap=l.getMonth()<0;
  const mo=Math.abs(l.getMonth())+(leap&&day>15?1:0),at=[...Array(12)].map(()=>({main:[],sub:[]}));
  const put=(k,n,p)=>at[mod(p,12)][k].push(n),ming=mod(1+mo-shi,12),shen=mod(1+mo+shi,12);
  const g0=[2,4,6,8,0][GAN.indexOf(yg)%5],gan=p=>GAN[(g0+mod(p-2,12))%10],ju=JUNO[gzNo(gan(ming)+ZHI[ming])>>1],J='零一二三四五六'.indexOf(ju[1]);
  const q=Math.ceil(day/J),r=q*J-day,zw=mod(1+q+(r%2?-r:r),12),tf=mod(4-zw,12);
  Object.entries({紫微:0,天机:-1,太阳:-3,武曲:-4,天同:-5,廉贞:-8}).forEach(([n,o])=>put('main',n,zw+o));
  Object.entries({天府:0,太阴:1,贪狼:2,巨门:3,天相:4,天梁:5,七杀:6,破军:10}).forEach(([n,o])=>put('main',n,tf+o));
  put('sub','左辅',3+mo);put('sub','右弼',11-mo);put('sub','文昌',10-shi);put('sub','文曲',4+shi);
  const lu=ZHI.indexOf({甲:'寅',乙:'卯',丙:'巳',丁:'午',戊:'巳',己:'午',庚:'申',辛:'酉',壬:'亥',癸:'子'}[yg]),ky={甲:'丑未',戊:'丑未',庚:'丑未',乙:'子申',己:'子申',丙:'亥酉',丁:'亥酉',壬:'卯巳',癸:'卯巳',辛:'午寅'}[yg],tri=yz%4;
  put('sub','天魁',ZHI.indexOf(ky[0]));put('sub','天钺',ZHI.indexOf(ky[1]));put('sub','禄存',lu);put('sub','天马',[2,11,8,5][tri]);
  put('sub','红鸾',3-yz);put('sub','天喜',9-yz);put('sub','擎羊',lu+1);put('sub','陀罗',lu-1);
  put('sub','火星',[2,3,1,9][tri]+shi);put('sub','铃星',[10,10,3,10][tri]+shi);put('sub','地空',11-shi);put('sub','地劫',11+shi);
  const fw=sex?(GAN.indexOf(yg)%2===0)===(sex==='m'):null,hua=huaOf(yg);
  const pal=at.map((a,p)=>{const i=mod(ming-p,12),n=fw?mod(p-ming,12):mod(ming-p,12);return{z:ZHI[p],g:gan(p),i,name:PAL[i],shen:p===shen,...a,light:Object.fromEntries(a.main.map(s=>[s,LIGHT[s][mod(p-2,12)]])),dx:fw===null?null:[J+n*10,J+n*10+9]}});
  return{pal,ming,shen,ju,yg,yz:ZHI[yz],hua,fw,sex,by:l.getYear(),text:`${l.getYear()} 年${l.getMonthInChinese()}月${l.getDayInChinese()} ${ZHI[shi]}时`,leap};
}
function ziweiOf(b,late,shift=0){
  if(!b.t)return null;const T=birthTime(b),q=U(T.loc+shift*6e4),shi=Math.floor((q[3]+1)/2)%12,n=late&&q[3]===23?1:0,e=U(Date.UTC(q[0],q[1]-1,q[2]+n));
  return{...ziweiAt(e[0],e[1],e[2],shi,b.sex),T};
}
