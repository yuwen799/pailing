// 紫微的解读：每个宫都连同三方四正一起看，再叠生年、大限、流年三层四化。
const LW6={庙:3,旺:2.3,得:1.5,利:1,平:0,不:-1,陷:-2},GOODS=['左辅','右弼','文昌','文曲','天魁','天钺','禄存'],BADS=['擎羊','陀罗','火星','铃星','地空','地劫'],HV={禄:2,权:1,科:1,忌:-2.2};
const LIGHTN={庙:'最亮',旺:'很亮',得:'够亮',利:'还算亮',平:'不明不暗',不:'偏暗',陷:'落陷'};
const sq=p=>[p,mod(p+6,12),mod(p+4,12),mod(p+8,12)],ro=c=>c.hua,key2=m=>CELL[m.join('')]?m.join(''):m.length>1?[m[1],m[0]].join(''):m[0];
const LV6=v=>v>=5.1?0:v>=2.9?1:v>=.5?2:3;
const huaAt=(c,h,p)=>[...c.pal[p].main,...c.pal[p].sub].filter(s=>h[s]).map(s=>[s,h[s]]);
const findS=(c,s)=>c.pal.findIndex(x=>x.main.includes(s)||x.sub.includes(s));
// 一个宫自己的分：主星亮度、辅煞、四化。hs 是要叠的四化层 [[四化表, 权重]]
function own(c,p,hs){
  const x=c.pal[p],b=x.main.length?x.main.reduce((s,m)=>s+LW6[x.light[m]],0)/x.main.length:0;let v=b;
  x.sub.forEach(s=>{if(GOODS.includes(s))v+=s==='禄存'?1.3:.9;else if(BADS.includes(s)){let w=-1.1;if(['擎羊','陀罗'].includes(s)&&'辰戌丑未'.includes(x.z))w=-.35;if(['火星','铃星'].includes(s))w=x.main.includes('贪狼')?1.4:'寅午戌'.includes(x.z)?-.4:-1;v+=w}});
  hs.forEach(([h,w])=>huaAt(c,h,p).forEach(([,k])=>v+=HV[k]*w));return v;
}
function score(c,p,hs){const[a,b,d,e]=sq(p),emp=!c.pal[a].main.length;return own(c,a,hs)+(emp?.55:.35)*own(c,b,hs)+.3*(own(c,d,hs)+own(c,e,hs))-(emp?.5:0)}
const LN={得:'得地',不:'不得地'},nm=(c,p)=>{const x=c.pal[p];return x.main.length?x.main.map(m=>`${m}（${LN[x.light[m]]||x.light[m]}）`).join('、'):'没有主星'},gn=i=>PAL[i]==='命宫'?'命宫':PAL[i]+'宫';

// 命宫真正符合的格局。[名字, 条件是否成立, 话, 引文, 好坏, 补充]
function zwGe(c){
  const M=c.ming,x=c.pal[M],T=sq(M),[,O,A,B]=T,at=(p,s)=>c.pal[p].main.includes(s)||c.pal[p].sub.includes(s),inM=s=>at(M,s),inT=s=>T.some(p=>at(p,s)),in3=s=>[O,A,B].some(p=>at(p,s)),inS=s=>[A,B].some(p=>at(p,s)),z=x.z,L=mod(M-1,12),R=mod(M+1,12),jia=(a,b)=>at(L,a)&&at(R,b)||at(L,b)&&at(R,a);
  const H=Object.fromEntries(Object.entries(c.hua).map(([s,k])=>[k,findS(c,s)])),hT=k=>T.includes(H[k]),sun=findS(c,'太阳'),moon=findS(c,'太阴'),dim=s=>['不','陷'].includes(c.pal[findS(c,s)].light[s]),lu=findS(c,'禄存'),ma=findS(c,'天马'),sha=BADS.slice(0,4).filter(s=>inM(s)),shT=BADS.slice(0,4).filter(inT),kj=['地空','地劫'].filter(inT),ji=hT('忌'),only=s=>x.main.length===1&&x.main[0]===s,o=[];
  const add=(n,ok,t,q,g=1)=>{if(ok)o.push({n,t,q,g})};
  add('紫府同宫',inM('紫微')&&inM('天府'),'两颗帝星挤在一个宫里，既想开疆又想守成。底子厚，晚年尤其稳。可是两边都是主，容易自己跟自己商量太久。','G紫府同宫');
  add('紫府朝垣',!inM('紫微')&&!inM('天府')&&in3('紫微')&&in3('天府'),'紫微和天府都从三方照过来，你自己不一定是主角，身边却总有现成的大平台和大人物可以借力。','G紫府朝垣');
  add('府相朝垣',inS('天府')&&inS('天相'),'财帛和官禄两边，一边是天府，一边是天相，衣食和位置都有人供。适合待在有章法的地方，一步一步往上。','G府相朝垣');
  add('君臣庆会',inM('紫微')&&inT('左辅')&&inT('右弼'),'紫微坐命，左右两个帮手都在三方，做主的人有人可用，这是紫微最想要的配合。','G君臣庆会');
  add('孤君',inM('紫微')&&!inT('左辅')&&!inT('右弼'),'紫微坐命，三方却没有左辅右弼，有主见，缺可靠的帮手。什么都亲自来，就会累垮在小事上。先找人，再做大。','G孤君',-1);
  add('七杀朝斗',only('七杀')&&'寅申子午'.includes(z),'七杀坐命，对面正对着天府一系，冲劲有大局托着，能独当一面。','G七杀朝斗');
  add('杀破狼',!'寅申子午'.includes(z)&&inM('七杀')||inM('破军')||inM('贪狼'),'七杀、破军、贪狼三颗动星在你的三方里轮流坐镇，一生起伏比别人大，每十年像换一种活法。离开原来的地方，往往才打得开。','G杀破狼',0);
  add('机月同梁',['天机','太阴','天同','天梁'].every(inT),'天机、太阴、天同、天梁聚齐了，长处是细致、规划和服务人。古书说适合在公家或者大机构里做事，放到今天，就是专业岗、策划、行政、教研这类靠脑子和耐心的工作，单打独斗做买卖反而吃力。','G机月同梁');
  add('日照雷门',inM('太阳')&&z==='卯','太阳在卯坐命，是刚升起来的太阳，越早立志越好，名声走得比钱快。','G日照雷门');
  add('月朗天门',inM('太阴')&&z==='亥','太阴在亥坐命，是最亮的月亮，才气和财气都足，夜里和幕后反而是你的主场。','G月朗天门');
  add('日丽中天',inM('太阳')&&z==='午','太阳在正午坐命，光亮到顶，有威望，也晒人。记得给别人留点阴凉。','G日丽中天');
  add('水澄桂萼',inM('太阴')&&z==='子','太阴在子坐命，水清月明，适合清贵、要头脑的位置。','G水澄桂萼');
  add('日月照命',!inM('太阳')&&at(O,'太阳')&&at(O,'太阴'),'太阳和太阴一起在对宫照过来，古书认为比坐在命里更好，机会从外面来。','G日月同临');
  add('日月同守',inM('太阳')&&inM('太阴'),'太阳和太阴一起坐命，冷热两面都在你身上。古书说，这样坐着不如从对面照过来亮，所以要学会分时间：什么时候出面，什么时候收起来。','G日月守',0);
  add('明珠出海',z==='未'&&c.pal[sun].z==='卯'&&c.pal[moon].z==='亥','命宫空着，太阳在卯、太阴在亥，两颗都最亮，从三合照进来，像海上升起的珠子。起点安静，后劲很足。','G明珠出海');
  add('日月并明',z==='丑'&&c.pal[sun].z==='巳'&&c.pal[moon].z==='酉','太阳在巳、太阴在酉，都在亮处，从三合照命，名和利能一起来。','G日月并明');
  add('日月反背',(inM('太阳')||inM('太阴'))&&dim('太阳')&&dim('太阴'),'太阳和太阴都不在亮的位置，付出多，被看见得少，早年尤其觉得不公平。离乡、自立、晚一点成，是这种盘的常态。','G日月反背',-1);
  add('巨日同宫',inM('巨门')&&inM('太阳'),`太阳照开巨门的暗，靠讲话、传播、跟外地打交道立身。${z==='寅'?'在寅，太阳刚出来，力量足。':'在申，太阳偏西，先勤后懒，要防虎头蛇尾。'}`,'G巨日同宫');
  add('石中隐玉',only('巨门')&&'子午'.includes(z),`巨门在${z}，像石头里包着玉，要磨才看得见。${hT('禄')||hT('权')||hT('科')?'三方又见到化禄、化权或者化科，石头有人来凿，能成。':'可惜三方没见到禄权科，开凿要靠自己，时间会长。'}有才别急着露，露早了招人。`,'G石中隐玉');
  add('巨机同临',inM('巨门')&&inM('天机'),`脑子和嘴都快，靠钻研出头。${z==='卯'?'在卯是最好的位置。':'在酉力道差一截，容易半途改主意。'}`,'G巨机同临');
  add(inM('火星')?'火贪':'铃贪',inM('贪狼')&&(inM('火星')||inM('铃星')),'贪狼碰上火星或者铃星，是少数煞星反而帮忙的组合，容易突然爆发。来得快，去得也快，爆发的时候要先存一半。','辰戌丑未'.includes(z)?'G火贪墓':'G火贪');
  add('武贪',inM('武曲')&&inM('贪狼')||inM('武曲')&&at(O,'贪狼')||inM('贪狼')&&at(O,'武曲'),'武曲和贪狼同宫或者对照，早年磨，三十以后才发力。别拿二十几岁的成绩给自己下结论。','G武贪');
  add('阳梁昌禄',['太阳','天梁','文昌'].every(inT)&&(inT('禄存')||hT('禄')),'太阳、天梁、文昌和禄在三方会齐，是最有名的读书考试格。考试、申请、评审、资格，都值得去争。','G阳梁昌禄');
  add('禄马交驰',T.includes(ma)&&(inT('禄存')||hT('禄'))&&!['地空','地劫'].some(s=>at(ma,s)),'天马和禄在三方碰上，钱在路上，越动越有。出差、搬家、跨地方做事，都是你的财路。','G禄马交驰');
  add('马遇空亡',T.includes(ma)&&['地空','地劫'].some(s=>at(ma,s)),'天马跟地空或者地劫坐在一起，跑得多，落袋的少。动身之前先想清楚图什么。','G马空',-1);
  add('双禄会命',inT('禄存')&&hT('禄'),'禄存和化禄都在三方，是很实在的财气，一辈子不太会真的缺。','G双禄');
  add('明禄暗禄',(M===lu&&H.禄===mod(1-M,12))||(M===H.禄&&lu===mod(1-M,12)),'一个禄在命里，另一个禄在暗合的宫里，明面一份，暗地里还有人送一份。','G明禄暗禄');
  add('科权禄会命',hT('禄')&&hT('权')&&hT('科'),'化禄、化权、化科三样都照到命宫，机会、能力、名声是一套的，差的只是出手。','G科权禄拱');
  add('坐贵向贵',inM('天魁')&&at(O,'天钺')||inM('天钺')&&at(O,'天魁'),'天魁天钺一个坐命一个对照，关键时刻总有人点你的名。古书尤其看重它对考试的帮助。','G坐贵向贵');
  add('左右夹命',jia('左辅','右弼'),'左辅右弼一左一右夹着命宫，身边的人会自动帮你，不用多开口。','G左右夹命');
  add('昌曲夹命',jia('文昌','文曲'),'文昌文曲夹着命宫，耳濡目染，靠文字和审美加分。','G昌曲夹命');
  add('魁钺夹命',jia('天魁','天钺'),'天魁天钺夹着命宫，两边都有贵人。','G魁钺夹命');
  add('日月夹命',jia('太阳','太阴'),'太阳太阴夹着命宫，左右都有光，靠身边的人成事。','G日月夹命');
  add('紫府夹命',jia('紫微','天府'),'紫微天府夹着命宫，借得到大人物的势。','G紫府夹命');
  add('羊陀夹忌',M===lu&&H.忌===M,'禄存两边永远是擎羊和陀罗，偏偏化忌也落在命里，被夹在中间。做事容易卡在两头，越急越紧，只能一个结一个结地解。','G羊陀夹忌',-1);
  add('火铃夹命',jia('火星','铃星'),'火星铃星夹着命宫，周围的人和事总在催你，心里不容易静。','G火铃夹命',-1);
  add('空劫夹命',jia('地空','地劫'),'地空地劫夹着命宫，手边的东西容易流走，大额的钱和重要的承诺都要落成字。','G空劫夹命',-1);
  add('极居卯酉',inM('紫微')&&inM('贪狼')&&kj.length>0,'紫微贪狼坐卯酉，又见到空劫，热闹过后会想往安静里走，对玄学、艺术、修行有真兴趣。','G极居卯酉',0);
  add('英星入庙',inM('破军')&&'子午'.includes(z),sha.length?'破军在子午是最亮的位置，可惜命里带着煞星，这个格只成一半：能破旧，也容易连自己的一起破掉。':'破军在子午是最亮的位置，命里又没有煞星，改革和开创是你的正路。','G子午破军',sha.length?0:1);
  add('梁居午位',inM('天梁')&&z==='午','天梁在午坐命，正派，有威信，适合专业、监督、评审这类要公正的位置。','G梁居午位');
  add('机梁同宫',inM('天机')&&inM('天梁'),'天机天梁同宫，会谋划也会讲道理，别人遇到难事会来问你。','G机梁',0);
  add('梁马飘荡',inM('天梁')&&(inM('天马')||at(O,'天马')),'天梁遇上天马，心野，住不惯一个地方，见识多，落脚晚。','G梁马',0);
  add('泛水桃花',inM('贪狼')&&'亥子'.includes(z)&&(inM('擎羊')||inM('陀罗')),'贪狼在水位又碰上擎羊或者陀罗，情感和玩乐上容易失了分寸，界线要先画好。','G泛水桃花',-1);
  add('巨门入陷',inM('巨门')&&'辰戌'.includes(z),`巨门在${z}，话出口容易被听歪，吃亏常在嘴上。${hT('禄')||inM('文昌')?'好在见到禄或者文昌，能把话变成专业。':'写下来比说出来稳。'}`,'G巨门辰戌',-1);
  add('文星拱命',inT('文昌')&&inT('文曲')&&!jia('文昌','文曲'),'文昌文曲都在三方，文字、考试、审美都是你的本钱。','G文星拱命');
  add('左右朝垣',inT('左辅')&&inT('右弼')&&!inM('紫微')&&!jia('左辅','右弼'),'左辅右弼都在三方，做事有人搭手，适合带人或者合作，不适合闷头单干。','G左右朝垣');
  add('廉杀积富',inM('廉贞')&&inM('七杀'),'廉贞七杀同宫，听着凶，古书反倒说是积富的人：能忍，能熬，钱是一点一点拼出来的。','G廉杀');
  add('雄宿朝元',only('廉贞')&&'寅申'.includes(z)&&!sha.length,'廉贞独坐在最亮的位置，又没有煞星，锋芒用得正，名声传得远。','G雄宿朝元');
  add('将星得地',only('武曲')&&'辰戌'.includes(z),'武曲独坐在最亮的位置，决断力和管钱的本事都是真的。','G武曲庙垣');
  add('擎羊入庙',inM('擎羊')&&'辰戌丑未'.includes(z),'擎羊在四墓的位置反而好用，是一把趁手的刀，适合要下决断、要动手的专业。','G擎羊入庙');
  add('煞星聚三方',shT.length>=3,`${shT.join('、')}都照着命宫，路上的磕碰比别人多。这类盘靠磨出来，不靠等出来。`,'G四杀',-1);
  const soil=[ji?`化忌（${Object.keys(c.hua).find(s=>c.hua[s]==='忌')}，在${gn(c.pal[H.忌].i)}）`:'',(s=>s.length?`命里的${s.join('、')}`:'')(sha.filter(s=>!(inM('贪狼')&&['火星','铃星'].includes(s)))),kj.length===2?'地空地劫':''].filter(Boolean);
  return{L:o.sort((a,b)=>Math.abs(b.g)-Math.abs(a.g)).slice(0,7),soil};
}

const SAY6={命宫:['命宫很强，主动权在你手里。','命宫底子不错，多数事情扛得住。','命宫中等，环境对你的影响很大，跟对人、选对地方，比使劲重要。','命宫偏弱，单打独斗吃亏，要借平台、借人、借时间。'],夫妻:['感情宫很好，伴侣是你的助力。','感情宫不错，关系能长，别自己吓自己。','感情宫一般，好坏都看相处，没有注定。','感情宫有磨损，容易吃苦或者反复，宁可慢，不要将就。'],财帛:['财帛宫很强，会赚，也留得住。','财帛宫不错，收入有稳定的来路。','财帛宫中等，钱够用，大富要看运。','财帛宫偏弱，来得辛苦又存不住，要靠制度存钱，不能靠自觉。'],官禄:['事业宫很强，做得大，也做得久。','事业宫不错，肯深耕就有位置。','事业宫中等，方向对不对比努力多少更要紧。','事业宫有阻力，换来换去或者怀才不遇的感觉会比较重，先求专，再求高。'],福德:['福德宫很好，心里有余地，懂得享受。','福德宫不错，累了能自己缓过来。','福德宫一般，心情跟着事情走。','福德宫偏弱，想得多，睡不踏实，快乐要刻意安排。'],迁移:['迁移宫很强，离开原地，运气明显变好。','迁移宫不错，出门有人照应。','迁移宫一般，走或者留都可以，看时机。','迁移宫偏弱，在外面辛苦，出发之前多备一手。']};
const TIP6={命宫:'',夫妻:'',财帛:'',官禄:'',福德:'财帛的对面就是福德，你怎么花钱，其实是看你心里缺什么。',迁移:'迁移宫是命宫的对面，别人第一眼看到的你，多半是这里的样子。'};
const WH={命宫:'你自己',兄弟:'同辈和现钱',夫妻:'感情',子女:'作品和后辈',财帛:'钱',疾厄:'作息',迁移:'外面环境',仆役:'朋友和团队',官禄:'工作',田宅:'家里',福德:'心情',父母:'长辈和上级'};
function zwPal(c,i,hs){
  const p=mod(c.ming-i,12),x=c.pal[p],r=PAL[i],k6=CP6.indexOf(r),O=mod(p+6,12),y=c.pal[O],emp=!x.main.length,src=emp?y:x,lv=LV6(score(c,p,hs)),T=sq(p),dimm=src.main.filter(m=>['不','陷'].includes(src.light[m])),bri=src.main.filter(m=>['庙','旺'].includes(src.light[m]));
  const hz=huaAt(c,c.hua,p),sub=x.sub.filter(s=>SHA6[s]||JI6[s]),side=[[O,'对宫'],[T[2],'三合'],[T[3],'三合']].map(([q,n])=>{const z=c.pal[q],g=z.sub.filter(s=>GOODS.includes(s)),b=z.sub.filter(s=>BADS.includes(s)),h=huaAt(c,c.hua,q);return{n,i:z.i,g,b,h,main:z.main}});
  const gs=side.flatMap(s=>s.g),bs=side.flatMap(s=>s.b),hh=side.flatMap(s=>s.h.map(([a,k])=>[a,k,s.i,s.n]));
  const SOUL={禄:'给它送好处',权:'给它加力，也加压',科:'帮它圆场、添名声'};
  const lit=dimm.length?`${dimm.join('、')}在这里${dimm.length>1?'都':''}偏暗，长处要费劲才用得出来，短处先露头${x.main.length>1&&dimm.length===1&&bri.length===1?`，平时靠${bri[0]}撑着`:''}。`:bri.length===src.main.length?`${src.main.length>1?'两颗都':src.main[0]}在亮处，这些长处是真用得上的。`:'';
  const ps=[
    `${gn(i)}在${x.z}，${emp?`没有主星，古人的办法是借对宫的星来看，借来的是${nm(c,O)}。借来的力道要打折，所以这一宫变动多，容易受外面影响。`:`坐着${nm(c,p)}。`}${CELL[key2(src.main)][k6]}${lit}`,
    (sub.length?`同宫的${sub.map(s=>`${s}：${(SHA6[s]||JI6[s])[k6]}`).join('；')}。${(sub.includes('火星')||sub.includes('铃星'))&&x.main.includes('贪狼')?'贪狼不怕火铃，这里反而是爆发力。':''}`:'')+hz.map(([s,h])=>`生年${s}化${h}也在这里：${HUA12[r]['禄权科忌'.indexOf(h)]}。`).join(''),
    `三方四正里，对宫${gn(side[0].i)}${side[0].main.length?`坐${side[0].main.join('、')}`:'空着'}，三合是${gn(side[1].i)}（${side[1].main.join('、')||'空'}）和${gn(side[2].i)}（${side[2].main.join('、')||'空'}）。${hh.map(([a,k,ii,n])=>k==='忌'?`${WH[PAL[ii]]}那边的${a}化忌${n==='对宫'?'正对着冲过来，这一宫的压力主要从那里来':'从侧面拖它后腿，是绕着弯的麻烦'}`:`${WH[PAL[ii]]}那边的${a}化${k}${SOUL[k]}`).join('；')}${hh.length?'。':''}${gs.length?`吉星照过来${uniq(gs).length>1?'的有':'的是'}${uniq(gs).join('、')}`:'没有吉星照过来'}，${bs.length?`煞星有${uniq(bs).join('、')}`:'煞星一颗都没有'}，${gs.length>=bs.length+2?'帮手明显多过阻力。':bs.length>=gs.length+2?'阻力明显多过帮手，这一宫要主动经营。':gs.length+bs.length<2?'外力不多，主要看这一宫自己。':'帮的和拦的差不多。'}`,
    TIP6[r]];
  return{i,p,h:gn(i),lv,say:SAY6[r][lv],ps:ps.filter(Boolean),zq:zqOf(r,src.main),q:[...(r==='命宫'?['w'+src.main[0]]:[]),...(emp&&r==='命宫'?['空宫']:[]),...(r==='福德'?['福德财']:[]),...(r==='命宫'?['三四']:[])]};
}

function readZiwei(c){
  const hs=[[c.hua,1]],M=c.pal[c.ming],emp=!M.main.length,src=emp?c.pal[mod(c.ming+6,12)]:M,ge=zwGe(c),O=[],six=CP6.map(r=>zwPal(c,PAL.indexOf(r),hs)),rank=[...six].sort((a,b)=>a.lv-b.lv||score(c,b.p,hs)-score(c,a.p,hs));
  const sh=c.pal[c.shen],ht=Object.entries(c.hua).sort((a,b)=>'禄权科忌'.indexOf(a[1])-'禄权科忌'.indexOf(b[1])).map(([s,k])=>({s,k,p:findS(c,s)})),ji=ht[3],lu=ht[0],jp=c.pal[ji.p],jo=c.pal[mod(ji.p+6,12)];
  const SHT={命宫:'身宫和命宫同一个位置，性子前后一致，一辈子按自己的样子活。',夫妻:'身宫落在夫妻宫，中年以后，感情和伴侣的分量会很重。',财帛:'身宫落在财帛宫，越往后越看重钱和实在的成果。',迁移:'身宫落在迁移宫，越往后越是要出去，环境一换，人也跟着换。',官禄:'身宫落在官禄宫，越往后越是靠做的事来定义自己。',福德:'身宫落在福德宫，越往后越看重自己过得舒不舒服，精神世界比头衔要紧。'};
  O.push({id:'总断',h:'整张盘',say:`${emp?`命宫没有主星，借对面的${src.main.join('、')}来看`:`${src.main.join('、')}坐命`}，${['整体很强','整体偏强','强弱中等','整体偏弱，要靠后天'][six[0].lv]}。`,ps:[
    `六个要紧的宫比一比，最好的是${rank[0].h}，${rank[5].lv<2?'相对弱一点的':'最费心的'}是${rank[5].h}。力气往${rank[0].h}${({命宫:'上放，多信自己的判断',夫妻宫:'上放，遇到对的人会改变很多事',财帛宫:'上放，敢谈钱、敢接单',官禄宫:'上放，把专业做深',福德宫:'上放，照着喜欢的去选',迁移宫:'上放，多出门、多换环境'})[rank[0].h]}${rank[5].lv<2?'。六个宫都不弱，是少见的匀称':`；${rank[5].h}那一块别要求太高，提前留余地`}。`,
    SHT[PAL[sh.i]]||''].filter(Boolean),q:['先格','分对',emp?'空宫':'']});
  O.push({id:'格局',h:'格局',say:ge.L.length?`你的盘真正够得上的，有${ge.L.map(g=>g.n).join('、')}。`:'没有凑成有名字的格局。',ps:[...ge.L.map(g=>`${g.n}。${g.t}`),
    ge.L.some(g=>g.g>0)&&ge.soil.length?`不过要打个折：${ge.soil.join('、')}掺在里头。古书里好格局最怕煞和忌，所以这些好处要先付一点代价才拿得到。`:ge.L.some(g=>g.g>0)?'三方没有化忌，也没有别的东西来搅，格局算干净。':'',
    ge.L.length?'':'没有格局不等于不好。古书也说吉无纯吉、凶不皆凶。没有名字的盘，要看各宫的实际强弱和大限怎么走。'].filter(Boolean),q:uniq(ge.L.length?ge.L.map(g=>g.q):['吉凶','先格'])});
  O.push({id:'四化',h:'生年四化',say:`甜头在${gn(c.pal[lu.p].i)}，功课在${gn(jp.i)}。`,ps:[...ht.map(({s,k,p})=>`${s}化${k}，在${gn(c.pal[p].i)}：${HUA12[PAL[c.pal[p].i]]['禄权科忌'.indexOf(k)]}。${k==='忌'&&['庙','旺'].includes(c.pal[p].light[s])?`${s}在亮处，忌的伤害会轻一些，更像执着，不是破坏。`:k==='禄'&&['不','陷'].includes(c.pal[p].light[s])?`可惜${s}偏暗，禄给得慢，要自己去拿。`:''}`),
    `化忌会冲对面，所以${gn(jo.i)}也会受牵连。${lu.p===ji.p?'禄和忌坐在同一宫，甜头和麻烦是一起来的，拿之前先看清条件。':[mod(ji.p+6,12)].includes(lu.p)?'禄正好在被冲的那一宫，到手的好处容易被牵扯掉一部分。':''}四化怎么来的：你生在${c.yg}年，${c.yg}干固定让这四颗星变化。${c.yg==='庚'?'庚干的科和忌各家不同，这里用太阴科、天同忌，跟《全书》的歌诀一样。':c.yg==='壬'?'壬干的科，这里按通行的用左辅，《全书》的歌诀写的是天府。':c.yg==='戊'?'戊干的科，这里用右弼，有的流派用太阳。':''}`],q:['四化禄','四化权','四化科','四化忌']});
  const rest=['兄弟','子女','疾厄','仆役','田宅','父母'].map(r=>{const i=PAL.indexOf(r),p=mod(c.ming-i,12),lv=LV6(score(c,p,hs)),h=huaAt(c,c.hua,p);return{h:gn(i),p,star:c.pal[p].main.join('、')||'空',t:REST[r][lv<2?0:lv-1]+(h.length?h.map(([s,k])=>`${s}化${k}在这里，${HUA12[r]['禄权科忌'.indexOf(k)]}。`).join(''):'')}});
  return{secs:O,six,rest,ge,rank,one:`${emp?`命宫空，借${src.main.join('、')}`:src.main.join('、')+'坐命'}，${ge.L.filter(g=>g.g>=0).slice(0,2).map(g=>g.n).join('、')||'没有特别的格局'}。最好的是${rank[0].h}，${rank[5].lv<2?'相对弱一点的':'最费心的'}是${rank[5].h}。`};
}

// 大限和流年：b 是这一层的命宫位置，g 是这一层的天干
// 界线按几千张随机盘的分布定：大约 15% 顺、25% 小顺、25% 平、20% 费劲、15% 难
const LX=v=>v>=5.8?'顺':v>=3.8?'小顺':v>=1.95?'平':v>=.1?'费劲':'难',LM={顺:2,小顺:1,平:0,费劲:-1,难:-2};
const layS=(c,b,hs)=>score(c,b,hs)*.62+score(c,mod(b+4,12),hs)*.19+score(c,mod(b-4,12),hs)*.19;
const TOPS=[['感情',2,'夫妻'],['事业',8,'官禄'],['钱',4,'财帛']];
const TSAY={感情:{顺:'感情上顺，适合往前走一步。',小顺:'感情上有好事，主动一点就有回应。',平:'感情上平平，没有大浪。',费劲:'感情上费心，误会和距离都要花力气补。',难:'感情上不好走，容易冷、容易散，别硬撑也别赌气。'},事业:{顺:'事业上顺，该争的位置去争。',小顺:'事业上有进展，按部就班会有结果。',平:'事业上持平，守好手里的事。',费劲:'事业上吃力，付出和回报对不上，先保住最要紧的那一件。',难:'事业上阻力很大，换轨道或者被迫调整都有可能，先别裸辞。'},钱:{顺:'钱上顺，进得来也留得住。',小顺:'钱上有进账，别一下子花掉。',平:'钱上进出相抵。',费劲:'钱上紧，支出比想的多。',难:'钱上要当心破耗，投机、担保、借出去都别碰。'}};
function topic(c,b,hs,lay,base){ // lay=[[层名,四化表]]，从外到内
  return TOPS.map(([n,i,r])=>{const p=mod(b-i,12),x=c.pal[p],o=mod(p+6,12),v=score(c,p,hs),lv=LX(v),src=x.main.length?x:c.pal[o],ps=[`${base}的${r}宫走到本命的${gn(x.i)}，${x.main.length?`坐${nm(c,p)}`:`没有主星，借对宫的${src.main.join('、')}`}。`];
    const hit={};lay.forEach(([ln,h])=>[[p,1],[o,0]].forEach(([q,inn])=>huaAt(c,h,q).forEach(([s,k])=>{if(inn||k==='忌'||k==='禄')(hit[`${k}|${inn}`]??=[]).push([ln,s])})));
    Object.entries(hit).sort((x,y)=>y[0].slice(-1)-x[0].slice(-1)).forEach(([key,ls])=>{const[k,inn]=key.split('|'),by={};ls.forEach(([l,s])=>(by[s]??=[]).push(l));const w=Object.entries(by).map(([s,l])=>`${l.join('、').replace(/、([^、]*)$/,'和$1')}的${s}化${k}`).join('，加上'),dbl=ls.length>1?`${ls.length>2?'三':'两'}层叠在一起，分量更重。`:'';
      ps.push(inn==='1'?`${w}落进来：${HUA12[r]['禄权科忌'.indexOf(k)]}。${dbl}`:k==='忌'?`${w}在对面冲过来，${({感情:'外面的事会挤压两个人',事业:'计划容易被外力打断',钱:'钱会被对面的事拖出去'})[n]}。${dbl}`:`${w}在对面照着，${({感情:'外面带来缘分和好消息',事业:'机会从外面来',钱:'外面有进账的路子'})[n]}。${dbl}`)});
    const b2=x.sub.filter(s=>BADS.includes(s)),g2=x.sub.filter(s=>JI6[s]),sm=[...g2.slice(0,2),...b2.slice(0,2)];if(sm.length)ps.push(`这一宫本来就有${sm.map(s=>`${s}（${(JI6[s]||SHA6[s])[CP6.indexOf(r)]}）`).join('、')}。`);
    if(ps.length<2)ps.push(`四化和吉煞都没有碰到它，这件事${v>=3.8?'按底子走就不差':v>=1.95?'平平地过':'底子偏弱，别指望自己变好，要动手'}。`);
    return{n,lv,v,say:TSAY[n][lv],ps}});
}
const starQ=(c,b,good)=>{const m=(c.pal[b].main.length?c.pal[b]:c.pal[mod(b+6,12)]).main[0];return good?'x'+m:QT['x'+m+'弱']?'x'+m+'弱':'x'+m};
const runStar=(c,b)=>{const x=c.pal[b],s=x.main.length?x:c.pal[mod(b+6,12)];return s.main.map(m=>`${m}${['不','陷'].includes(s.light[m])?'偏暗':'得力'}：${RUNS[m][['不','陷'].includes(s.light[m])?1:0]}`).join('；')};
function layText(c,h,ln,b){ // 这一层的禄和忌落在哪
  const H=Object.fromEntries(Object.entries(h).map(([s,k])=>[k,[s,findS(c,s)]])),T=sq(b),f=k=>{const[s,p]=H[k];return`${ln}${s}化${k}，落在本命的${gn(c.pal[p].i)}：${HUA12[PAL[c.pal[p].i]]['禄权科忌'.indexOf(k)]}。`};
  const nj=findS(c,Object.keys(c.hua).find(s=>c.hua[s]==='忌')),nl=findS(c,Object.keys(c.hua).find(s=>c.hua[s]==='禄'));
  return{a:f('禄'),b:f('忌')+(H.忌[1]===H.禄[1]?'禄和忌落在同一宫，好处和麻烦是一起来的。':'')+(H.忌[1]===nj?`这里本来就有生年的化忌，两个忌叠在一起，是这段时间最要小心的地方。`:H.忌[1]===mod(nj+6,12)?'它和生年的化忌正面对冲，两头都不松。':H.忌[1]===nl?'它压在生年的化禄上，本来的甜头这段时间会打折。':''),dbl:H.忌[1]===nj||H.忌[1]===mod(nj+6,12),luIn:T.includes(H.禄[1]),jiIn:T.includes(H.忌[1]),H};
}
function readDx(c,b){
  const x=c.pal[b],h=huaOf(x.g),hs=[[c.hua,.6],[h,1.4]],v=layS(c,b,hs),lv=LX(v),r=PAL[x.i],L=layText(c,h,'大限',b),bad=uniq(sq(b).flatMap(p=>c.pal[p].sub.filter(s=>BADS.includes(s)))),good=uniq(sq(b).flatMap(p=>c.pal[p].sub.filter(s=>GOODS.includes(s))));
  const SAY={顺:'顺风的十年，值得往大处做。',小顺:'有助力的十年，肯做就有结果。',平:'平稳的十年，好坏看自己怎么用。',费劲:'费劲的十年，付出多，先打底子。',难:'难走的十年，变动和损耗都比较集中。'};
  return{p:b,i:x.i,g:x.g+x.z,age:x.dx,lv,v,say:SAY[lv],ps:[`这十年的命宫走到本命的${gn(x.i)}，主题是${THEME[r]}。`,`${x.main.length?'当家的是':'这一宫没有主星，借对面的'}${runStar(c,b)}。`,L.a+(L.luIn?'而且照得到这个大限的命宫，是用得上的好处。':''),L.b+(L.jiIn?'它也照着这个大限的命宫，躲不开，要正面处理。':''),
    `三方里${good.length?`吉星有${good.join('、')}`:'没有吉星'}，${bad.length?`煞星有${bad.join('、')}`:'没有煞星'}。${bad.length>=good.length+2?'煞多吉少，凡事多留一手。':good.length>=bad.length+2?'吉多煞少，遇事有人接。':bad.length+good.length<2?'外力不多，主要看主星自己。':'一边帮一边拦，成败都有。'}`],
    tops:topic(c,b,hs,[['大限',h],['生年',c.hua]],'大限'),q:[starQ(c,b,v>=1.95),v>=3.8?'限好':bad.length>=3?'限杂':'限弱',L.dbl?'化忌限':'',L.luIn&&v>=1.95?'化禄限':''].filter(Boolean)};
}
function readLn(c,y,age){
  const gz=yearGz(y),b=ZHI.indexOf(gz[1]),x=c.pal[b],h=huaOf(gz[0]),di=c.pal.findIndex(q=>q.dx&&age>=q.dx[0]&&age<=q.dx[1]),dh=di>=0?huaOf(c.pal[di].g):null,hs=[[c.hua,.5],[h,1.5],...(dh?[[dh,.7]]:[])],T=sq(b);
  const lu=ZHI.indexOf({甲:'寅',乙:'卯',丙:'巳',丁:'午',戊:'巳',己:'午',庚:'申',辛:'酉',壬:'亥',癸:'子'}[gz[0]]),fy=[mod(lu+1,12),mod(lu-1,12)],ny=[findS(c,'擎羊'),findS(c,'陀罗')],die=[b,c.ming].some(p=>[p,mod(p+6,12)].some(q=>fy.includes(q))&&[p,mod(p+6,12)].some(q=>ny.includes(q))),hl=mod(3-b,12),tx=mod(9-b,12),qf=mod(b-2,12);
  const v=layS(c,b,hs)+(di>=0?layS(c,di,[[c.hua,.6],[dh,1.4]])*.2:0)-.5-(die?1.5:0),lv=LX(v),L=layText(c,h,'流年',b),r=PAL[x.i];
  const SAY={顺:'这一年顺，机会多，可以放手做。',小顺:'这一年有助力，按计划走会有结果。',平:'这一年平，没有大起大落。',费劲:'这一年费劲，事情多，回报慢。',难:'这一年难，阻力集中，收缩比扩张好。'};
  const ps=[`流年命宫在${x.z}，踩在本命的${gn(x.i)}上，这一年的主题是${THEME[r]}。`,`${x.main.length?'当家的是':'这一宫没有主星，借对面的'}${runStar(c,b)}。`,L.a,L.b,
    dh?(()=>{const dj=findS(c,Object.keys(dh).find(s=>dh[s]==='忌')),dl=findS(c,Object.keys(dh).find(s=>dh[s]==='禄'));return dj===L.H.忌[1]?`大限的化忌也在${gn(c.pal[dj].i)}，两层忌压在同一个地方，这是这一年最重的压力，凡是跟它有关的大决定都要慢。`:dl===L.H.禄[1]?`大限的化禄也在${gn(c.pal[dl].i)}，两层禄叠在一起，这一块是这一年最值得使劲的地方。`:dj===b||dj===mod(b+6,12)?`大限的化忌${dj===b?'正好坐在':'正对着'}流年命宫，十年里的难题这一年会摆到面前。`:di===b?'流年命宫和大限命宫重叠，十年的主题在这一年最明显。':''})():'',
    die?'流年的擎羊陀罗又碰上本命的擎羊陀罗，古书叫羊陀迭并，是要放慢的年份：急事、争执、出行和合同都多留一手。':'',
    [b,qf].includes(hl)||[b,qf].includes(tx)?`流年的${[b,qf].includes(hl)?'红鸾':'天喜'}落在${[b].includes(hl)||b===tx?'命宫':'夫妻宫'}，有喜气，人缘和桃花都比平常旺。`:''];
  return{y,gz,p:b,di,lv,v,say:SAY[lv],ps:ps.filter(Boolean),tops:topic(c,b,hs,[['流年',h],...(dh?[['大限',dh]]:[]),['生年',c.hua]],'流年'),q:['太岁',starQ(c,b,v>=1.95),die?'迭并':'',L.dbl||v<1.95&&T.includes(L.H.忌[1])?'化忌限':''].filter(Boolean),hua:h};
}
