/* Tile artwork (SVG strings) */
(function(root){
const FIELD='<rect width="100" height="100" fill="url(#grass)"/>';
const rotg=(g,d)=>`<g transform="rotate(${d} 50 50)">${g}</g>`;
const road=d=>`<path d="${d}" fill="none" stroke="#85703f" stroke-width="11.5"/><path d="${d}" fill="none" stroke="#f1e5c2" stroke-width="8.5"/>`;
const shield=(x,y)=>`<g transform="translate(${x},${y}) scale(1.15)"><path d="M-7,-8 H7 V2 C7,7 0,11 0,11 C0,11 -7,7 -7,2 Z" fill="#fff" stroke="#1c3a78" stroke-width="1.2"/><path d="M-7,-8 H0 V1.5 H-7 Z" fill="#2f5fb3"/><path d="M0,1.5 H7 V2 C7,7 0,11 0,11 Z" fill="#2f5fb3"/></g>`;
const tower=(x,y)=>`<g transform="translate(${x},${y})"><rect x="-4.5" y="-4" width="9" height="11" fill="#d5d7df" stroke="#7d808c" stroke-width="1"/><path d="M-6.5,-4 L0,-13 L6.5,-4 Z" fill="#3f66b5" stroke="#27437d" stroke-width=".8"/><rect x="-1.2" y="1" width="2.4" height="4" fill="#5d6070"/></g>`;
const cityFill=d=>`<path d="${d}" fill="url(#roofs)" stroke="#6f4824" stroke-width="1"/>`;
const wall=d=>`<path d="${d}" fill="none" stroke="#666a77" stroke-width="5.8" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#cbced8" stroke-width="3.2" stroke-linecap="round"/>`;
const capD=(a,b)=>{const m=(a+b)/2;return `M${a},0 H${b} C${b-6},26 ${b-28},37 ${m},37 C${a+28},37 ${a+6},26 ${a},0 Z`};
const capW=(a,b)=>{const m=(a+b)/2;return `M${b},0 C${b-6},26 ${b-28},37 ${m},37 C${a+28},37 ${a+6},26 ${a},0`};
const cap=(a=0,b=100)=>cityFill(capD(a,b))+wall(capW(a,b))+tower(a+8,14)+tower(b-8,14)+tower((a+b)/2,32);
const corner=()=>cityFill('M0,0 H100 C70,35 35,70 0,100 Z')+wall('M100,0 C70,35 35,70 0,100')+tower(88,14)+tower(52,52)+tower(14,88);
const tri=()=>cityFill('M0,0 H100 V100 C80,62 20,62 0,100 Z')+wall('M100,100 C80,62 20,62 0,100')+tower(90,88)+tower(50,69)+tower(10,88);
const hour=()=>cityFill('M0,0 C30,32 70,32 100,0 V100 C70,68 30,68 0,100 Z')+wall('M0,0 C30,32 70,32 100,0')+wall('M100,100 C70,68 30,68 0,100')+tower(50,26)+tower(50,73);
const full=()=>cityFill('M0,0H100V100H0Z')+tower(10,16)+tower(90,16)+tower(10,92)+tower(90,92)+`<g transform="translate(50,66)"><rect x="-14" y="-8" width="28" height="18" fill="#e7d3a6" stroke="#7a5a2c"/><path d="M-17,-8 L0,-22 L17,-8Z" fill="#3f66b5" stroke="#27437d" stroke-width=".8"/><path d="M-4,10 V1 a4,4 0 0 1 8,0 V10Z" fill="#5f3d1f"/></g>`+shield(50,34);
const church=()=>`<g transform="translate(50,52)"><ellipse cx="0" cy="16" rx="27" ry="5" fill="rgba(0,0,0,.22)"/><rect x="-8" y="-6" width="30" height="22" fill="#ead9b4" stroke="#8c7747"/><path d="M-11,-6 L7,-21 L25,-6 Z" fill="#c4452a" stroke="#7d2a17"/><rect x="-24" y="-14" width="14" height="30" fill="#ead9b4" stroke="#8c7747"/><path d="M-27,-14 L-17,-31 L-7,-14 Z" fill="#c4452a" stroke="#7d2a17"/><path d="M-3,16 V7 a5,5 0 0 1 10,0 V16 Z" fill="#6b4a2a"/><rect x="12" y="-1" width="5" height="8" rx="2.5" fill="#5b7fb8"/><rect x="-20" y="-6" width="5" height="7" rx="2.5" fill="#5b7fb8"/><path d="M-17,-31 V-37 M-19.5,-34.5 H-14.5" stroke="#7d2a17" stroke-width="1.4"/></g>`;

const JRD='M100,50 C70,50 50,70 50,100', KRD='M0,50 C30,50 50,70 50,100';
const ART={
 A:FIELD+road('M50,100 V64')+church(),
 B:FIELD+church(),
 C:full(),
 D:FIELD+road('M0,50 H100')+cap(),
 E:FIELD+cap(),
 F:FIELD+hour()+shield(30,50),
 G:FIELD+rotg(hour(),90),
 H:FIELD+cap()+rotg(cap(),180),
 I:FIELD+cap(0,86)+rotg(cap(14,100),90),
 J:FIELD+road(JRD)+cap(),
 K:FIELD+road(KRD)+cap(),
 L:FIELD+road('M0,50 H100 M50,50 V100')+cap(),
 M:FIELD+corner()+shield(22,22),
 N:FIELD+corner(),
 O:FIELD+road(JRD)+corner()+shield(22,22),
 P:FIELD+road(JRD)+corner(),
 Q:FIELD+tri()+shield(50,22),
 R:FIELD+tri(),
 S:FIELD+road('M50,100 V70')+tri()+shield(50,22),
 T:FIELD+road('M50,100 V70')+tri(),
 U:FIELD+road('M50,0 V100'),
 V:FIELD+road('M50,100 C50,70 30,50 0,50'),
 W:FIELD+road('M0,50 H100 M50,50 V100'),
 X:FIELD+road('M0,50 H100 M50,0 V100')
};
root.ART=ART;
})(self);
