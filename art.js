// 全部图案都是手写的 SVG，没有用任何现成牌面。
const INK='#14110f',C={木:'#12a886',火:'#ff4f2e',土:'#ffc62e',金:'#fffaf0',水:'#436bc2'};
const W=C.木,F=C.火,E=C.土,P=C.金,A=C.水,L='#c4ec5a',K='#ffb8a6';
const flip=s=>`<g transform="translate(100 0) scale(-1 1)">${s}</g>`;
const c=(x,y,r,f,x2='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${x2}/>`;
const p=(d,f='none',x='')=>`<path d="${d}" fill="${f}" ${x}/>`;
const dot=(x,y,r=3)=>c(x,y,r,INK,'stroke="none"');
const star=(x,y,r,f=E,k=.45,n=5)=>{let d='';for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,q=i%2?r*k:r;d+=(i?'L':'M')+(x+q*Math.cos(a)).toFixed(1)+' '+(y+q*Math.sin(a)).toFixed(1)}return p(d+'Z',f)};
const heart=(x,y,s,f=F)=>p(`M${x} ${y+s*.9}C${x-s*1.5} ${y-s*.1} ${x-s*.9} ${y-s} ${x} ${y-s*.3}C${x+s*.9} ${y-s} ${x+s*1.5} ${y-s*.1} ${x} ${y+s*.9}Z`,f);
const rays=(x,y,a,b,n,f=E)=>{let s='';for(let i=0;i<n;i++){const t=i*2*Math.PI/n,h=Math.PI/n*.55;s+=p(`M${(x+a*Math.cos(t-h)).toFixed(1)} ${(y+a*Math.sin(t-h)).toFixed(1)}L${(x+b*Math.cos(t)).toFixed(1)} ${(y+b*Math.sin(t)).toFixed(1)}L${(x+a*Math.cos(t+h)).toFixed(1)} ${(y+a*Math.sin(t+h)).toFixed(1)}Z`,i%2?f:F)}return s};
const face=(x,y,s=1)=>dot(x-8*s,y,2.6*s)+dot(x+8*s,y,2.6*s)+p(`M${x-5*s} ${y+7*s}q${5*s} ${5*s} ${10*s} 0`);
const flower=(x,y,r,f=F)=>{let s='';for(let i=0;i<5;i++){const t=-Math.PI/2+i*2*Math.PI/5;s+=c((x+r*.62*Math.cos(t)).toFixed(1),(y+r*.62*Math.sin(t)).toFixed(1),(r*.44).toFixed(1),f)}return s+c(x,y,(r*.3).toFixed(1),E)};
const leaf=(x,y,r,a=0,f=L)=>`<g transform="translate(${x} ${y}) rotate(${a})">${p(`M0 0C${r*.3} ${-r*.6} ${r} ${-r*.5} ${r*1.3} 0C${r} ${r*.5} ${r*.3} ${r*.6} 0 0Z`,f)}</g>`;
const crown=(x,y,w,f=E)=>p(`M${x-w} ${y}L${x-w*1.1} ${y-w*.95}L${x-w*.5} ${y-w*.45}L${x} ${y-w*1.15}L${x+w*.5} ${y-w*.45}L${x+w*1.1} ${y-w*.95}L${x+w} ${y}Z`,f);
const cloud=(x,y,s,f=P)=>p(`M${x-24*s} ${y+10*s}a${10*s} ${10*s} 0 0 1 ${3*s} ${-19*s}a${15*s} ${15*s} 0 0 1 ${28*s} ${-5*s}a${12*s} ${12*s} 0 0 1 ${15*s} ${24*s}Z`,f);

const SUIT={
 权杖:(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s}) rotate(18)">${p('M-5 26L-4 -22Q0 -29 5 -22L5 26Z',F)}${leaf(4,-8,9,-35)}${leaf(-4,6,9,205)}</g>`,
 圣杯:(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${p('M-18 -20H18Q18 6 4 9V18H12V25H-12V18H-4V9Q-18 6 -18 -20Z',A)}${p('M-13 -13Q0 -5 13 -13','none','stroke="#fffaf0"')}</g>`,
 宝剑:(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s}) rotate(18)">${p('M-5 10V-20L0 -29L5 -20V10Z',P)}${p('M-13 10H13V16H-13Z',E)}${p('M-3 16H3V27H-3Z',INK)}</g>`,
 星币:(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${c(0,0,22,E)}${star(0,1,14,P)}</g>`};
const SUITBG={权杖:'#ffe2d9',圣杯:'#dbe4ff',宝剑:'#e9e4d8',星币:'#fff0bf'};

const MAJOR=[
 p('M8 88L8 70L52 70L60 88Z',W)+p('M24 66L74 22')+c(76,24,13,F)+p('M66 32q10 8 20 -2')+flower(30,54,9)+c(22,20,9,E),
 p('M50 22C40 8 24 12 26 22S42 34 50 22S72 10 74 22S60 34 50 22Z',E)+p('M14 66H86V74H14Z',W)+p('M22 74V92M78 74V92')+SUIT.权杖(28,52,.5)+SUIT.圣杯(46,52,.5)+SUIT.宝剑(64,51,.5)+SUIT.星币(79,55,.42),
 p('M12 22H28V88H12Z',INK)+p('M72 22H88V88H72Z',P)+p('M8 14H32V22H8ZM68 14H92V22H68Z',E)+p('M58 20A19 19 0 1 0 62 52A15 15 0 0 1 58 20Z',A)+p('M34 66H66V80H34Z',P)+p('M40 73H60'),
 p('M50 92V48M50 80L34 66M50 80L66 66')+[0,1,2,3].map(i=>leaf(50,72-i*12,13,-40,E)+leaf(50,72-i*12,13,220,E)).join('')+leaf(50,34,14,-90,E)+heart(22,76,10)+heart(78,76,10),
 p('M24 90V40H76V90Z',F)+p('M24 60H76')+p('M24 40C4 38 6 12 22 16C32 20 26 32 18 28M76 40C96 38 94 12 78 16C68 20 74 32 82 28','none','stroke-width="6"')+crown(50,38,15)+c(50,74,6,E),
 `<g transform="rotate(38 50 54)">${c(50,26,12,E)}${c(50,26,4,P)}${p('M46 38H54V88H46ZM54 72H66V82H54Z',E)}</g><g transform="rotate(-38 50 54)">${c(50,26,12,P)}${c(50,26,4,E)}${p('M46 38H54V88H46ZM46 72H34V82H46Z',P)}</g>`+crown(50,20,9,F),
 rays(50,18,8,15,10)+c(50,18,8,E)+c(34,62,22,F)+c(66,62,22,P,'fill-opacity=".92"')+heart(50,62,9,E)+dot(28,58)+dot(72,58),
 p('M18 30Q50 4 82 30V44H18Z',A)+star(50,28,9)+c(28,72,17,E)+c(72,72,17,E)+c(28,72,5,F)+c(72,72,5,F)+p('M28 55V89M11 72H45M72 55V89M55 72H89')+p('M18 44H82V54H18Z',P),
 rays(50,52,24,42,14)+c(50,52,25,E)+dot(41,48)+dot(59,48)+p('M45 57H55L50 63Z',INK)+p('M50 63V68M50 68q-7 5 -11 0M50 68q7 5 11 0')+flower(74,26,10),
 p('M4 92L34 46L58 92Z',A)+p('M62 14V30')+p('M44 32H80L76 72H48Z',P)+p('M50 24H74V32H50ZM48 72H76V80H48Z',INK)+star(62,53,15,F),
 c(50,50,38,E)+c(50,50,26,P)+p('M50 12V88M12 50H88M23 23L77 77M77 23L23 77')+c(50,50,9,F),
 p('M50 14V84M30 90H70V84H30Z',E)+p('M14 28Q50 16 86 28')+p('M20 28L8 58H32ZM80 28L68 58H92Z')+p('M6 58H34Q30 72 20 72T6 58Z',F)+p('M66 58H94Q90 72 80 72T66 58Z',A)+c(50,16,6,E),
 p('M10 14H90V24H10Z',W)+leaf(20,14,10,-60)+leaf(74,14,10,-120)+p('M50 24V44M50 44L36 36L50 30')+p('M42 44H58V68H42Z',F)+c(50,77,11,P)+rays(50,77,14,20,10,E)+c(50,77,10,P)+dot(46,78,1.8)+dot(54,78,1.8),
 p('M24 92V10')+p('M24 14H82L72 36L82 58H24Z',INK)+flower(50,36,17,P)+p('M36 92Q60 68 92 92Z',W)+p('M64 80V66')+leaf(64,70,10,-40)+leaf(64,72,10,220),
 `<g transform="rotate(-28 28 30)">${SUIT.圣杯(28,30,.85)}</g><g transform="rotate(12 72 74)">${SUIT.圣杯(72,74,.85)}</g>`+p('M42 26C62 24 72 38 70 56','none',`stroke="${A}" stroke-width="7"`)+c(20,78,8,F)+c(80,20,8,E),
 p('M24 38C8 28 12 8 20 8C22 22 34 24 40 30M76 38C92 28 88 8 80 8C78 22 66 24 60 30',E)+c(50,50,27,F)+p('M36 44L46 49M64 44L54 49')+dot(42,53)+dot(58,53)+p('M40 62Q50 70 60 62L56 66L52 63L48 63L44 66Z',P)+c(36,88,7,'none')+c(50,88,7,'none')+c(64,88,7,'none'),
 p('M34 92L38 40H66L70 92Z',P)+p('M34 40H70V28H62V34H56V28H48V34H42V28H34Z',P)+p('M48 92V76Q52 68 58 76V92Z',INK)+p('M92 2L62 20L72 28L54 44L84 30L76 22Z',E)+c(20,40,5,F)+c(82,62,5,F),
 star(50,40,32,E)+star(16,20,7,P)+star(86,24,7,P)+star(18,60,6,P)+star(84,60,6,P)+p('M8 84Q22 76 36 84T64 84T92 84V94H8Z',A),
 p('M64 10A32 32 0 1 0 70 70A27 27 0 0 1 64 10Z',E)+dot(38,38)+p('M36 52q6 4 10 -2')+p('M76 78V92H92V78M8 78V92H24V78',P)+[[82,30],[88,46],[78,56]].map(([x,y])=>p(`M${x} ${y}q-5 8 0 10q5 -2 0 -10Z`,A)).join('')+p('M34 92Q50 74 66 92'),
 rays(50,50,27,46,16)+c(50,50,28,E)+face(50,47,1.3)+c(32,56,4,F,'stroke="none" opacity=".6"')+c(68,56,4,F,'stroke="none" opacity=".6"'),
 `<g transform="rotate(-24 50 50)">${p('M10 46H62L88 30V70L62 54H10Z',E)}${p('M30 54H56V78L43 70L30 78Z',F)}</g>`+p('M80 12l6 -6M88 24l9 -2M68 10l0 -8')+cloud(28,84,.7),
 `<ellipse cx="50" cy="50" rx="34" ry="42" fill="none" stroke-width="13"/><ellipse cx="50" cy="50" rx="34" ry="42" fill="none" stroke="${W}" stroke-width="7"/>`+star(50,50,20,E)+p('M42 6H58V14H42ZM42 86H58V94H42Z',F)+c(12,14,5,F)+c(88,14,5,A)+c(12,86,5,E)+c(88,86,5,P)];

const LENO=[
 p('M30 92C28 66 34 56 26 50L12 56L8 46L30 22L32 8L42 18C66 18 76 40 74 92Z',P)+p('M42 18C58 24 62 60 58 92L74 92C76 40 66 18 42 18Z',F)+dot(34,34),
 p('M50 54C52 70 48 82 42 92','none','stroke-width="6"')+[[32,32],[68,32],[32,64],[68,64]].map(([x,y],i)=>`<g transform="rotate(${[-45,45,-135,135][i]} ${x} ${y})">${heart(x,y,16,W)}</g>`).join(''),
 p('M10 64H90L78 84H24Z',F)+p('M48 64V10')+p('M44 14V56H16Z',P)+p('M54 18V56H84Q78 28 54 18Z',E)+p('M4 90q10 -8 20 0t20 0t20 0t20 0t12 -4','none',`stroke="${A}" stroke-width="5"`),
 p('M20 46H80V90H20Z',P)+p('M8 50L50 12L92 50Z',F)+p('M42 90V66H58V90Z',W)+p('M64 14H74V28L64 20Z',E)+c(50,40,6,E),
 p('M44 92V58H56V92Z',E)+c(50,34,26,W)+c(28,46,16,W)+c(72,46,16,W)+p('M30 44Q50 66 70 44',W,'stroke="none"')+c(42,28,4,F)+c(60,38,4,F)+c(34,48,4,F),
 cloud(38,36,1.2,P)+cloud(60,70,1.3,A),
 p('M22 88H70C92 88 92 62 70 62H36C14 62 14 36 36 36H62','none','stroke-width="20"')+p('M22 88H70C92 88 92 62 70 62H36C14 62 14 36 36 36H62','none',`stroke="${W}" stroke-width="13"`)+p('M56 22H74Q90 24 88 36Q86 48 72 48H56Z',W)+dot(74,33)+p('M88 38L98 42M98 42l4 -4M98 42l3 5','none',`stroke="${F}"`),
 p('M34 8H66L80 34L66 92H34L20 34Z',E)+p('M38 16H62L72 35L61 84H39L28 35Z',P)+flower(50,46,12,F),
 p('M34 56H66L58 92H42Z',A)+flower(34,40,16,F)+flower(66,40,16,E)+flower(50,24,16,P)+leaf(20,54,10,160)+leaf(80,54,10,20)+p('M36 62H64','none',`stroke="${P}"`),
 p('M22 94L66 22','none','stroke-width="11"')+p('M22 94L66 22','none',`stroke="${E}" stroke-width="5"`)+p('M70 12C40 4 14 18 6 44C22 28 44 26 62 32Z',P),
 p('M26 92L44 48','none','stroke-width="12"')+p('M26 92L44 48','none',`stroke="${F}" stroke-width="6"`)+p('M44 48C50 14 90 16 80 40C72 56 54 38 70 30C84 24 96 46 88 66','none','stroke-width="5"')+c(42,52,6,E),
 p('M6 76H94','none','stroke-width="6"')+[[30,F],[68,E]].map(([x,f],i)=>`<g ${i?`transform="translate(${2*x} 0) scale(-1 1)"`:''}>${p(`M${x-20} 74C${x-22} 46 ${x-8} 34 ${x+2} 36C${x+16} 38 ${x+16} 62 ${x+6} 74Z`,f)}${p(`M${x+12} 46L${x+22} 50L${x+12} 54Z`,P)}${dot(x+5,46,2.6)}${p(`M${x-12} 56q8 8 12 -2`)}</g>`).join('')+p('M50 26q-6 -8 0 -12q6 4 0 12M42 20l-6 -4M58 20l6 -4'),
 c(50,34,20,P)+p('M30 32Q34 10 54 14Q70 16 70 34Q58 22 30 32Z',INK)+dot(43,38,2.6)+dot(57,38,2.6)+p('M46 45q4 4 8 0')+p('M34 54H66L76 92H24Z',E)+heart(50,72,8),
 p('M18 14L36 34H64L82 14L84 50L50 90L16 50Z',F)+p('M16 50L42 56L50 90ZM84 50L58 56L50 90Z',P)+dot(37,49)+dot(63,49)+c(50,84,5,INK),
 c(24,26,13,E)+c(76,26,13,E)+c(50,52,36,E)+`<ellipse cx="50" cy="66" rx="17" ry="14" fill="${P}"/>`+dot(36,46)+dot(64,46)+`<ellipse cx="50" cy="60" rx="6" ry="4" fill="${INK}"/>`+p('M50 64V69M44 72q6 4 12 0'),
 star(50,48,26,E)+star(18,22,10,P)+star(82,20,10,F)+star(20,78,10,F)+star(80,78,10,P),
 p('M44 52C64 40 90 50 92 62C80 76 54 78 46 66Z',P)+p('M74 52L96 56L90 68Z',INK)+p('M46 62C34 48 46 34 36 24')+c(34,20,9,P)+p('M26 18L2 26L27 25Z',F)+dot(33,18,2)+p('M58 74V94H50M70 74V94H62','none',`stroke="${F}"`),
 p('M22 34C6 30 8 62 20 66M78 34C94 30 92 62 80 66',INK)+p('M22 34Q50 6 78 34V62Q72 86 50 86T22 62Z',P)+p('M52 20Q78 24 78 50Q58 54 52 36Z',E)+dot(38,46)+dot(62,46)+`<ellipse cx="50" cy="60" rx="7" ry="5" fill="${INK}"/>`+p('M46 70H54V80Q50 86 46 80Z',F),
 p('M30 92L34 34H66L70 92Z',P)+p('M28 34V14H36V22H46V14H54V22H64V14H72V34Z',A)+p('M44 92V74Q50 66 56 74V92Z',INK)+p('M44 46H56V58H44Z',E),
 p('M20 78H80L74 92H26Z',P)+p('M44 78V52H56V78Z',P)+p('M28 44H72Q68 56 50 56T28 44Z',P)+p('M50 42V24M50 24C40 10 28 20 30 36M50 24C60 10 72 20 70 36','none',`stroke="${A}" stroke-width="5"`)+c(12,66,11,W)+c(88,66,11,W)+p('M12 77V92M88 77V92'),
 p('M2 90L38 22L60 60L70 44L98 90Z',W)+p('M38 22L50 44L42 40L36 48L28 40Z',P)+p('M70 44L78 58L70 55L63 57Z',P),
 p('M40 92C40 66 34 60 8 44L20 28C44 40 48 48 50 56C52 48 56 40 80 28L92 44C66 60 60 66 60 92Z',E)+p('M50 88V76M50 68V62')+p('M24 40L30 44M76 40L70 44')+p('M44 6H56V26H44Z',F),
 p('M22 80C8 50 36 34 60 44C80 50 92 66 94 78Z',P)+c(62,38,11,K)+dot(76,62)+c(94,76,4,F)+p('M22 78C4 82 4 60 12 58','none')+p('M10 88H90')+[20,34,48].map(x=>c(x,92,3,E)).join(''),
 heart(50,48,34,F)+p('M28 38Q30 28 40 28','none',`stroke="${P}" stroke-width="5"`),
 c(50,62,29,E)+c(50,62,18,P)+p('M38 12H62L70 24L50 42L30 24Z',A)+p('M30 24H70M42 24L50 42L58 24'),
 p('M10 20Q30 12 50 22Q70 12 90 20V84Q70 76 50 86Q30 76 10 84Z',P)+p('M50 22V86')+p('M18 34Q30 30 42 35M18 48Q30 44 42 49M18 62Q30 58 42 63')+p('M64 14V48L71 41L78 48V15Z',F),
 p('M8 24H92V80H8Z',P)+p('M8 24L50 58L92 24')+p('M8 80L38 48M92 80L62 48')+c(50,56,10,F)+heart(50,56,5,P),
 c(50,34,19,P)+p('M26 24H74V30H26ZM34 24V6H66V24Z',INK)+dot(43,38,2.6)+dot(57,38,2.6)+p('M40 46Q50 40 60 46Q50 52 40 46Z',INK)+p('M22 92Q24 56 50 56T78 92Z',A)+p('M42 58L50 74L58 58Z',P)+p('M50 64L46 82L50 88L54 82Z',F),
 p('M26 60C16 8 84 8 74 60Z',INK)+c(50,36,18,P)+p('M32 32Q50 30 60 18Q68 26 68 36','none')+dot(43,38,2.6)+dot(57,38,2.6)+p('M46 46q4 4 8 0','none',`stroke="${F}"`)+p('M22 92Q24 56 50 56T78 92Z',F)+flower(68,18,9,E),
 p('M50 92V54M50 82C36 80 30 70 28 62M50 82C64 80 70 70 72 62','none',`stroke="${W}" stroke-width="5"`)+p('M50 58C24 56 20 26 26 12C34 18 38 22 40 28C42 18 46 10 50 6C54 10 58 18 60 28C62 22 66 18 74 12C80 26 76 56 50 58Z',P)+p('M50 50V34M44 50L40 38M56 50L60 38')+c(50,32,3,E)+c(39,36,3,E)+c(61,36,3,E),
 rays(50,50,25,45,12)+c(50,50,26,E)+c(50,50,16,F),
 p('M62 8A38 38 0 1 0 84 74A33 33 0 0 1 62 8Z',P)+star(78,30,9)+star(88,50,6)+dot(36,46)+p('M32 60q6 5 12 0'),
 c(50,24,18,E)+c(50,24,7,P)+p('M45 42H55V92H45Z',E)+p('M55 64H70V74H55ZM55 80H74V90H55Z',E),
 p('M8 50C24 22 58 24 72 46L94 28V74L72 56C58 78 24 78 8 50Z',A)+p('M38 32Q46 50 38 68')+c(24,46,5,P)+dot(24,46,2)+p('M50 42q6 8 0 16M60 46q4 4 0 8','none',`stroke="${P}"`),
 c(50,14,9,P)+p('M50 23V88M32 34H68','none','stroke-width="11"')+p('M50 23V88M32 34H68','none',`stroke="${A}" stroke-width="5"`)+p('M12 58C14 82 34 90 50 90C66 90 86 82 88 58L78 66C74 76 62 80 50 80S26 76 22 66Z',A),
 p('M42 8H58V32H80V48H58V92H42V48H20V32H42Z',P)+c(50,40,6,F)];

const g=(s,x='')=>`<g stroke="${INK}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round" ${x}>${s}</g>`;
const PIPS={1:[[60,82]],2:[[60,52],[60,116]],3:[[60,42],[60,84],[60,126]],4:[[38,54],[82,54],[38,112],[82,112]],5:[[36,48],[84,48],[60,83],[36,118],[84,118]],6:[[38,42],[82,42],[38,84],[82,84],[38,126],[82,126]],7:[[38,42],[82,42],[60,63],[38,84],[82,84],[38,126],[82,126]],8:[[38,38],[82,38],[38,68],[82,68],[38,98],[82,98],[38,128],[82,128]],9:[[34,42],[60,42],[86,42],[34,84],[60,84],[86,84],[34,126],[60,126],[86,126]],10:[[34,40],[60,32],[86,40],[34,80],[60,66],[86,80],[34,120],[60,100],[86,120],[60,134]]};
function court(suit,r){ // 11侍从 12骑士 13王后 14国王：花色自己戴上帽子长出脸
  const bg={权杖:F,圣杯:A,宝剑:P,星币:E}[suit],lt=suit==='圣杯';
  let s=p('M22 148Q24 104 60 104T98 148Z',bg)+c(60,74,29,P)+dot(50,74,3.4)+dot(70,74,3.4)+p('M54 84q6 5 12 0')+c(43,82,4,F,'stroke="none" opacity=".45"')+c(77,82,4,F,'stroke="none" opacity=".45"');
  if(r===11)s+=p('M28 62Q34 34 66 38Q92 42 92 62Z',W)+p('M84 44Q102 30 94 14Q80 22 78 40Z',E);
  if(r===12)s+=p('M30 74V56Q32 36 60 36T90 56V74H78V60H42V74Z',P)+p('M60 36C50 14 74 6 88 20C76 20 70 26 68 38Z',F);
  if(r===13)s+=p('M33 86Q26 46 60 44T87 86L95 94Q100 34 60 36T25 94Z',INK)+crown(60,46,18,E);
  if(r===14)s+=p('M36 84Q40 114 60 114T84 84Q72 94 60 94T36 84Z',INK)+p('M54 90q6 4 12 0','none',`stroke="${P}"`)+p('M34 54H86V32L74 42L60 24L46 42L34 32Z',E);
  return s+`<g transform="translate(60 128)">${SUIT[suit](0,0,.52)}</g>`;
}
const T=(x,y,s,t,f=INK,a='middle')=>`<text x="${x}" y="${y}" font-size="${s}" text-anchor="${a}" fill="${f}" class="ct">${t}</text>`;
const frame=(bg,inner,foot,top='')=>`<svg class="card" viewBox="0 0 120 190" role="img" aria-label="${foot}"><rect x="2" y="2" width="116" height="186" rx="11" fill="${bg}" stroke="${INK}" stroke-width="4"/>${g(inner)}<path d="M2 158H118" stroke="${INK}" stroke-width="3.6"/><path d="M4 160H116V176Q116 186 106 186H14Q4 186 4 176Z" fill="${P}"/>${T(60,179,foot.length>4?16:19,foot)}${top}</svg>`;
const MBG=['#c4ec5a',F,A,W,'#ffc9bb',W,E,F,'#ffc9bb',A,F,W,A,E,'#ffc9bb',INK,A,W,'#8fa6f5',W,A,'#ffc9bb'].map((x,i)=>['#d9f28d','#ffb39f','#9fb3f7','#8fdcc6','#ffe08a','#8fdcc6','#ffc9bb','#9fb3f7','#8fdcc6','#ffe08a','#ffb39f','#d9f28d','#ffe08a','#ffb39f','#d9f28d','#9fb3f7','#ffb39f','#9fb3f7','#8fa6f5','#8fdcc6','#9fb3f7','#ffc9bb'][i]);
function tarotCard(i,name){
  if(i<22)return frame(MBG[i],`<g transform="translate(10 32)">${MAJOR[i]}</g>`,name,T(60,24,15,i));
  const s=['权杖','圣杯','宝剑','星币'][(i-22)/14|0],r=(i-22)%14+1;
  if(r>10)return frame(SUITBG[s],court(s,r),name);
  const k={1:1.9,2:1.05,3:.72,4:.86,5:.72,6:.66,7:.6,8:.5,9:.56,10:.48}[r];
  return frame(SUITBG[s],PIPS[r].map(([x,y])=>SUIT[s](x,y,k)).join(''),name);
}
const SUITC={'♥':F,'♦':F,'♠':INK,'♣':INK};
function lenoCard(i,name,pc){return frame(['#d9f28d','#ffe08a','#ffc9bb','#c5d1fb'][i%4],`<g transform="translate(10 44)">${LENO[i]}</g>`,name,T(12,26,17,i+1,INK,'start')+T(108,26,15,pc,SUITC[pc[0]],'end'))}

// 牌背：小猪的脸，外面一圈圈年轮。用得越久，外圈的珍珠越多。
function cardBack(n=0){
  const lv=Math.min(12,Math.floor(n/3));let v='';
  for(let i=0;i<lv;i++){const t=(i*30+15)*Math.PI/180;v+=c((60+49*Math.cos(t)).toFixed(1),(95+49*Math.sin(t)).toFixed(1),4.6,P)}
  return `<svg xmlns="http://www.w3.org/2000/svg" class="card back" viewBox="0 0 120 190" aria-hidden="true"><defs><clipPath id="cbk"><rect x="4" y="4" width="112" height="182" rx="9"/></clipPath></defs><rect x="2" y="2" width="116" height="186" rx="11" fill="${A}" stroke="${INK}" stroke-width="4"/>${g(
   [100,86,72,58].map(r=>`<circle cx="60" cy="95" r="${r}" fill="none" stroke-width="2.4" opacity=".4"/>`).join('')+v
   +c(60,95,40,E)+[[17,19],[103,19],[17,171],[103,171]].map(([x,y])=>star(x,y,9,E,.5)).join(''),'clip-path="url(#cbk)"')}<g transform="translate(60 95) scale(.158)">${pigFace()}</g><rect x="2" y="2" width="116" height="186" rx="11" fill="none" stroke="${INK}" stroke-width="4"/></svg>`;
}

// 掐诀的左手：食指、中指、无名指，各用上下两节
const NODES=[[94,226],[94,104],[168,72],[242,100],[242,226],[168,214]];
function hand(){
  const f=(x,y,h,w=62)=>`<rect x="${x-w/2}" y="${y}" width="${w}" height="${h}" rx="${w/2}" fill="${P}"/>`;
  return `<svg class="hand" viewBox="0 0 370 452" role="img" aria-label="掐指的左手">${g(
   f(312,132,190,54)+f(242,60,230)+f(168,32,250)+f(94,64,230)
   +p('M92 262C40 250 28 210 12 214C-4 226 14 282 40 316C64 350 76 372 92 446H296C300 400 340 360 339 280V262Z',P)
   +`<rect x="66" y="240" width="55" height="44" fill="${P}" stroke="none"/><rect x="140" y="240" width="56" height="44" fill="${P}" stroke="none"/><rect x="214" y="240" width="56" height="44" fill="${P}" stroke="none"/><rect x="288" y="240" width="48" height="44" fill="${P}" stroke="none"/>`
   +p('M66 164H122M140 142H196M214 162H270M288 216H336','none','stroke-width="3" opacity=".4"')
   +p('M66 330C110 300 180 296 330 330M96 420C84 360 120 330 170 322','none','stroke-width="3.5" opacity=".45"'),'style="stroke-width:6"')}<g id="nodes"></g><g id="palm"></g></svg>`;
}
// 一卦：自下而上六爻
function guaSvg(b,mv=0,cl=''){
  let s='';for(let i=0;i<6;i++){const y=150-i*26,on=b[i]==='1',m=mv===i+1,f=m?F:INK;
   s+=`<g class="yao" style="--i:${i}">${on?`<rect x="8" y="${y}" width="124" height="16" rx="3" fill="${f}"/>`:`<rect x="8" y="${y}" width="54" height="16" rx="3" fill="${f}"/><rect x="78" y="${y}" width="54" height="16" rx="3" fill="${f}"/>`}</g>`}
  return `<svg class="gua ${cl}" viewBox="0 0 140 176" aria-hidden="true">${s}</svg>`;
}
const blossom=()=>flower(50,50,40,F)+[0,72,144,216,288].map(a=>`<g transform="rotate(${a} 50 50)">${p('M50 40V30')}${dot(50,28,2.4)}</g>`).join('');
const miniHand=()=>`<g transform="translate(4 2) scale(.25)" stroke-width="13">${hand().replace(/<\/?svg[^>]*>/g,'').replace(/<g stroke[^>]*>/,'<g>').replace(/<g id="(nodes|palm)"><\/g>/g,'')}</g>`;
