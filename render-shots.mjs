// Own stdlib renderer: 1280x720 PNG screenshots, no dependencies.
import { deflateSync } from "node:zlib";
import { writeFileSync, mkdirSync } from "node:fs";
const W = 1280, H = 720;
const CRC = Array.from({length:256},(_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
function chunk(type,data){const len=Buffer.alloc(4);len.writeUInt32BE(data.length);const body=Buffer.concat([Buffer.from(type),data]);let crc=0xffffffff;for(const b of body)crc=CRC[(crc^b)&255]^(crc>>>8);const tail=Buffer.alloc(4);tail.writeUInt32BE((crc^0xffffffff)>>>0);return Buffer.concat([len,body,tail]);}
function png(px){const raw=Buffer.alloc(H*(1+W*3));for(let y=0;y<H;y++){raw[y*(1+W*3)]=0;px.copy(raw,y*(1+W*3)+1,y*W*3,(y+1)*W*3);}const ihdr=Buffer.alloc(13);ihdr.writeUInt32BE(W,0);ihdr.writeUInt32BE(H,4);ihdr[8]=8;ihdr[9]=2;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk("IHDR",ihdr),chunk("IDAT",deflateSync(raw,{level:9})),chunk("IEND",Buffer.alloc(0))]);}
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
class Cv{
  constructor(bg){this.px=Buffer.alloc(W*H*3);const c=hex(bg);for(let i=0;i<W*H;i++)this.px.set(c,i*3);}
  set(x,y,col){x|=0;y|=0;if(x<0||y<0||x>=W||y>=H)return;const c=typeof col==="string"?hex(col):col;this.px.set(c,(y*W+x)*3);}
  rect(x,y,w,h,col){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)this.set(i,j,col);}
  frame(x,y,w,h,col,t=4){this.rect(x,y,w,t,col);this.rect(x,y+h-t,w,t,col);this.rect(x,y,t,h,col);this.rect(x+w-t,y,t,h,col);}
  circ(cx,cy,r,col){for(let j=cy-r;j<=cy+r;j++)for(let i=cx-r;i<=cx+r;i++)if((i-cx)**2+(j-cy)**2<=r*r)this.set(i,j,col);}
  ring(cx,cy,r,col,t=7){for(let j=cy-r-t;j<=cy+r+t;j++)for(let i=cx-r-t;i<=cx+r+t;i++){const d=Math.hypot(i-cx,j-cy);if(d>=r-t/2&&d<=r+t/2)this.set(i,j,col);}}
  ell(cx,cy,rx,ry,col){for(let j=cy-ry;j<=cy+ry;j++)for(let i=cx-rx;i<=cx+rx;i++)if(((i-cx)/rx)**2+((j-cy)/ry)**2<=1)this.set(i,j,col);}
  tri(x1,y1,x2,y2,x3,y3,col){const minx=Math.min(x1,x2,x3),maxx=Math.max(x1,x2,x3),miny=Math.min(y1,y2,y3),maxy=Math.max(y1,y2,y3);const s=(ax,ay,bx,by,cx,cy)=>(ax-cx)*(by-cy)-(bx-cx)*(ay-cy);for(let j=miny;j<=maxy;j++)for(let i=minx;i<=maxx;i++){const d1=s(i,j,x1,y1,x2,y2),d2=s(i,j,x2,y2,x3,y3),d3=s(i,j,x3,y3,x1,y1);if(!((d1<0||d2<0||d3<0)&&(d1>0||d2>0||d3>0)))this.set(i,j,col);}}
  line(x1,y1,x2,y2,col,t=4){const n=Math.max(Math.abs(x2-x1),Math.abs(y2-y1),1);for(let i=0;i<=n;i++)this.circ(x1+(x2-x1)*i/n,y1+(y2-y1)*i/n,t/2,col);}
  text(str,x,y,col,s=3){let cx=x;for(const ch of str.toUpperCase()){const g=FONT[ch]||FONT[" "];for(let r=0;r<5;r++)for(let c=0;c<3;c++)if(g[r][c]==="#")this.rect(cx+c*s,y+r*s,s,s,col);cx+=4*s;}return cx;}
  textW(str,s=3){return str.length*4*s-s;}
  textC(str,cx,y,col,s=3){this.text(str,cx-this.textW(str,s)/2,y,col,s);}
}
// 3x5 bitmap font
const F=(a,b,c,d,e)=>[a,b,c,d,e];
const FONT={
A:F(".#.","#.#","###","#.#","#.#"),B:F("##.","#.#","##.","#.#","##."),C:F(".##","#..","#..","#..",".##"),
D:F("##.","#.#","#.#","#.#","##."),E:F("###","#..","##.","#..","###"),F:F("###","#..","##.","#..","#.."),
G:F(".##","#..","#. #".replace(" ",""),"#.#",".##"),H:F("#.#","#.#","###","#.#","#.#"),I:F("###",".#.",".#.",".#.","###"),
J:F("..#","..#","..#","#.#",".#."),K:F("#.#","#.#","##.","#.#","#.#"),L:F("#..","#..","#..","#..","###"),
M:F("#.#","###","###","#.#","#.#"),N:F("#.#","###","###","###","#.#"),O:F(".#.","#.#","#.#","#.#",".#."),
P:F("##.","#.#","##.","#..","#.."),Q:F(".#.","#.#","#.#","##.",".##"),R:F("##.","#.#","##.","#.#","#.#"),
S:F(".##","#..",".#.","..#","##."),T:F("###",".#.",".#.",".#.",".#."),U:F("#.#","#.#","#.#","#.#","###"),
V:F("#.#","#.#","#.#","#.#",".#."),W:F("#.#","#.#","###","###","#.#"),X:F("#.#","#.#",".#.","#.#","#.#"),
Y:F("#.#","#.#",".#.",".#.",".#."),Z:F("###","..#",".#.","#..","###"),
"0":F("###","#.#","#.#","#.#","###"),"1":F(".#.","##.",".#.",".#.","###"),"2":F("##.","..#",".#.","#..","###"),
"3":F("##.","..#",".#.","..#","##."),"4":F("#.#","#.#","###","..#","..#"),"5":F("###","#..","##.","..#","##."),
"6":F(".##","#..","##.","#.#",".#."),"7":F("###","..#",".#.",".#.",".#."),"8":F(".#.","#.#",".#.","#.#",".#."),
"9":F(".#.","#.#",".##","..#","##.")," ":F("...","...","...","...","..."),":":F("...",".#.","...",".#.","..."),
"/":F("..#","..#",".#.","#..","#.."),"-":F("...","...","###","...","..."),".":F("...","...","...","...",".#."),
"'":F(".#.",".#.","...","...","..."),"!":F(".#.",".#.",".#.","...",".#."),"+":F("...",".#.","###",".#.","..."),
};
const PAL=["#e23b3b","#f28c28","#f4c20d","#2e9e5b","#2477b3","#7b4fa6","#d94f8e","#17a2a2","#e2547a","#5da33a","#c93a2e","#3a6fd8"];
const SKIN=["#ffd9b3","#f2b98a","#c68642","#8d5524","#ffcf9f"];
function paw(cv,x,y,col,s=1){cv.ell(x,y,9*s,7*s,col);for(const[dx,dy]of[[-11,-8],[-4,-12],[4,-12],[11,-8]])cv.circ(x+dx*s,y+dy*s,4*s,col);}
function cat(cv,x,y,col="#f28c28"){cv.circ(x,y,17,col);cv.tri(x-15,y-8,x-13,y-24,x-2,y-13,col);cv.tri(x+15,y-8,x+13,y-24,x+2,y-13,col);cv.circ(x-6,y-2,2.5,"#222222");cv.circ(x+6,y-2,2.5,"#222222");cv.circ(x,y+4,3,"#d94f8e");cv.line(x-16,y+5,x-6,y+5,"#8a5a2b",2);cv.line(x+6,y+5,x+16,y+5,"#8a5a2b",2);}
function dish(cv,x,y,col,top){cv.ell(x,y,50,16,"#ffffff");cv.ell(x,y-2,44,13,col);for(let i=-2;i<=2;i++)cv.circ(x+i*13,y-7-Math.abs(i)*-2,7,top);cv.line(x+18,y-22,x+30,y-4,"#2477b3",4);}
function passenger(cv,x,y,i,hatCol){const skin=SKIN[i%SKIN.length];cv.rect(x-32,y+32,64,42,PAL[(i*3)%12]);cv.rect(x-32,y+32,64,10,"#ffffff");cv.circ(x,y,30,skin);cv.circ(x-10,y-2,3,"#222222");cv.circ(x+10,y-2,3,"#222222");cv.circ(x-17,y+9,6,"#ffb3c1");cv.circ(x+17,y+9,6,"#ffb3c1");cv.line(x-8,y+13,x+8,y+13,"#a33b3b",3);
  const hat=i%6;
  if(hat===0){cv.ell(x,y-26,34,12,hatCol);cv.rect(x+8,y-30,34,7,hatCol);}
  else if(hat===1){cv.tri(x,y-28,x-30,y-48,x-28,y-18,hatCol);cv.tri(x,y-28,x+30,y-48,x+28,y-18,hatCol);cv.circ(x,y-28,7,"#f4c20d");}
  else if(hat===2){cv.ell(x,y-30,30,20,"#ffffff");cv.rect(x-30,y-34,60,12,hatCol);}
  else if(hat===3){cv.rect(x-24,y-66,48,42,"#2b3a55");cv.rect(x-34,y-28,68,8,"#2b3a55");cv.rect(x-24,y-40,48,9,"#f4c20d");}
  else if(hat===4){cv.rect(x-28,y-48,56,24,hatCol);cv.rect(x-28,y-30,56,7,"#f4c20d");cv.circ(x,y-38,5,"#ffffff");}
  else{cv.ell(x-6,y-28,32,15,hatCol);cv.circ(x+22,y-40,7,hatCol);}}
function jar(cv,x,y,col,label){cv.rect(x,y,34,46,col);cv.rect(x+3,y-7,28,8,"#8a5a2b");cv.rect(x+7,y+10,20,24,"#fff8e6");cv.circ(x+17,y+22,7,label);cv.rect(x+4,y+4,5,38,"#ffffff");}
function picture(cv,x,y,w,h,kind){cv.rect(x,y,w,h,"#8a5a2b");cv.rect(x+5,y+5,w-10,h-10,"#dff3ff");
  if(kind===0){cv.tri(x+8,y+h-8,x+w/2,y+12,x+w-8,y+h-8,"#2e9e5b");cv.circ(x+w-22,y+20,9,"#f4c20d");}
  else if(kind===1){cv.circ(x+w/2-14,y+h/2,15,"#d94f8e");cv.circ(x+w/2+14,y+h/2,15,"#7b4fa6");cv.line(x+w/2,y+h-8,x+w/2,y+h/2,"#2e9e5b",4);}
  else if(kind===2){cv.rect(x+14,y+h-28,w-28,16,"#e23b3b");cv.rect(x+22,y+h-42,26,15,"#2477b3");cv.circ(x+26,y+h-9,8,"#222222");cv.circ(x+w-26,y+h-9,8,"#222222");}
  else{cv.circ(x+w/2,y+h/2-4,17,"#f28c28");cv.rect(x+10,y+h-18,w-20,8,"#2477b3");}}
function plant(cv,x,y){cv.tri(x-18,y+26,x+18,y+26,x+12,y+52,"#c95d2e");cv.rect(x-18,y+20,36,9,"#a34a24");for(let i=0;i<7;i++){const a=-Math.PI/2+(i-3)*0.42;cv.line(x,y+22,x+Math.cos(a)*34,y+22+Math.sin(a)*38,i%2?"#2e9e5b":"#57b96a",7);cv.circ(x+Math.cos(a)*36,y+22+Math.sin(a)*40,8,i%2?"#57b96a":"#2e9e5b");}}

function panel(cv,x0,right){
  const y0=72,w=620,h=636;
  cv.rect(x0,y0,w,h,"#fff3d6");for(let i=0;i<16;i++)cv.rect(x0+i*40,y0,20,h,i%2?"#ffe3ae":"#ffd9ec");cv.rect(x0,y0+392,w,150,"#ffe9c9");for(let i=0;i<16;i++)cv.rect(x0+i*40,y0+392,20,150,i%2?"#ffd9ec":"#d9f2ff");cv.frame(x0,y0,w,h,"#1d4e6e",6);
  for(let i=0;i<90;i++){const x=x0+14+(i*67)%(w-28),y=y0+14+(i*113)%(h-120);cv.circ(x,y,3,PAL[i%12]);}
  // windows with curtains, mountains, sun/moon
  for(let i=0;i<4;i++){const x=x0+18+i*152,y=y0+16;
    for(let j=0;j<104;j++)cv.rect(x,y+j,140,1,j<52?"#bfe8ff":"#dff6e8");
    cv.tri(x+8,y+104,x+70,y+34,x+132,y+104,i%2?"#57b96a":"#2e9e5b");
    cv.tri(x+44,y+104,x+104,y+48,x+140,y+104,"#8fd0a0");
    if(i===3&&!right){cv.circ(x+104,y+34,22,"#f4c20d");for(let k=0;k<8;k++){const a=k*Math.PI/4;cv.line(x+104+Math.cos(a)*26,y+34+Math.sin(a)*26,x+104+Math.cos(a)*36,y+34+Math.sin(a)*36,"#f28c28",5);}}
    if(i===3&&right){cv.circ(x+104,y+34,20,"#fff3b0");cv.circ(x+114,y+28,17,"#bfe8ff");}
    cv.circ(x+34,y+26,10,"#ffffff");cv.circ(x+52,y+22,13,"#ffffff");
    cv.tri(x,y,x+34,y,x,y+62,"#e23b3b");cv.tri(x+140,y,x+106,y,x+140,y+62,"#e23b3b");
    cv.frame(x,y,140,104,"#8a5a2b",6);cv.line(x+70,y,x+70,y+104,"#8a5a2b",4);}
  // bunting
  for(let i=0;i<14;i++){const x=x0+16+i*44;cv.tri(x,y0+130,x+40,y0+130,x+20,y0+162,PAL[i%12]);}
  // menu board
  cv.rect(x0+20,y0+176,150,104,"#173f5f");cv.frame(x0+20,y0+176,150,104,"#f4c20d",5);
  cv.textC("MENU",x0+95,y0+188,"#f4c20d",4);
  for(let i=0;i<4;i++){cv.circ(x0+42,y0+228+i*14,5,PAL[i*2]);cv.rect(x0+58,y0+225+i*14,72-i*9,6,"#ffffff");cv.text(String(right&&i===1?9:3+i),x0+140,y0+220+i*14,"#ffffff",2);}
  // jar shelves (2 rows x 8)
  for(let r=0;r<2;r++){const y=y0+186+r*66;
    for(let i=0;i<8;i++){let col=PAL[(i+r*5)%12];if(right&&r===0&&i===5)col="#17a2a2";jar(cv,x0+196+i*52,y,col,PAL[(i+4)%12]);}
    cv.rect(x0+188,y+48,424,9,"#8a5a2b");}
  // lamps, pictures, clock, plants
  for(const lx of[x0+262,x0+360]){cv.line(lx,y0+282,lx,y0+300,"#8a5a2b",4);cv.tri(lx-30,y0+330,lx+30,y0+330,lx,y0+298,right&&lx>x0+300?"#2477b3":"#f28c28");cv.circ(lx,y0+334,8,"#fff3b0");}
  picture(cv,x0+20,y0+300,104,76,0);picture(cv,x0+140,y0+300,104,76,1);
  picture(cv,x0+376,y0+300,104,76,right?3:2);picture(cv,x0+496,y0+300,104,76,0);
  const cx=x0+310,cy=y0+340;cv.circ(cx,cy,44,"#ffffff");cv.ring(cx,cy,44,"#173f5f",7);
  for(let i=0;i<12;i++){const a=i*Math.PI/6;cv.circ(cx+Math.cos(a)*34,cy+Math.sin(a)*34,3,PAL[i]);}
  cv.line(cx,cy,cx+(right?-22:0),cy-30,"#e23b3b",6);cv.line(cx,cy,cx+26,cy+10,"#173f5f",6);cv.circ(cx,cy,6,"#f4c20d");
  plant(cv,x0+262,y0+344);plant(cv,x0+360,y0+344);
  cat(cv,x0+310,y0+408,right?"#8a8f98":"#f28c28");
  // passengers + dishes on counter
  const hatCols=["#2477b3","#d94f8e","#e23b3b","#2b3a55","#173f5f","#ffffff"];
  for(let i=0;i<5;i++){const x=x0+76+i*118;
    passenger(cv,x,y0+468,i,right&&i===3?"#e23b3b":hatCols[i]);
    dish(cv,x,y0+548,PAL[(i*2+(right&&i===1?3:0))%12],PAL[(i*2+5)%12]);}
  cv.rect(x0+10,y0+562,w-20,26,"#a5672e");for(let i=0;i<16;i++)cv.rect(x0+18+i*38,y0+566,20,5,"#c98a4b");
  // stools, luggage, checker floor
  for(let j=0;j<3;j++)for(let i=0;i<16;i++)cv.rect(x0+8+i*38,y0+592+j*14,38,14,(i+j)%2?"#ffe0ae":"#fff8e6");
  for(let i=0;i<4;i++){const x=x0+150+i*112;cv.ell(x,y0+600,34,10,PAL[(i*3+1)%12]);cv.rect(x-4,y0+600,8,26,"#8a5a2b");}
  for(const[lx,col]of[[x0+24,"#2477b3"],[x0+500,"#d94f8e"]]){cv.rect(lx,y0+588,92,40,col);cv.rect(lx,y0+602,92,9,right&&lx>x0+300?"#f4c20d":"#ffffff");cv.frame(lx,y0+588,92,40,"#173f5f",4);}
}
function shot1(){
  const cv=new Cv("#fff8e6");
  for(let i=0;i<64;i++)cv.circ(10+i*20,8,4,PAL[i%12]);
  cv.text("MIDNIGHT DINER V4",14,22,"#173f5f",4);
  paw(cv,392,34,"#f28c28");paw(cv,428,34,"#d94f8e");
  cv.rect(462,14,330,44,"#173f5f");cv.textC("SOUP SLEEPER 01:47",627,26,"#ffffff",4);
  cv.rect(806,14,196,44,"#e23b3b");cv.textC("4 OF 9",904,24,"#ffffff",5);
  cv.rect(1016,14,250,44,"#f4c20d");cv.textC("SCORE 1280",1141,26,"#173f5f",4);
  cv.rect(0,62,W,6,"#e23b3b");
  panel(cv,8,false);panel(cv,652,true);
  // exactly 4 huge found rings + checks on the right panel
  const spots=[[652+18+3*152+104,72+16+34],[652+196+5*52+17,72+186+20],[652+428,72+338],[652+76+3*118,72+440]];
  for(const[x,y]of spots){cv.ring(x,y,52,"#e23b3b",9);const kx=x>1150?x-44:x+44;cv.circ(kx,y-44,17,"#2e9e5b");cv.line(kx-8,y-44,kx-2,y-37,"#ffffff",5);cv.line(kx-2,y-37,kx+9,y-53,"#ffffff",5);}
  return cv;
}
const CARS=[["SOUP SLEEPER","TOMATO SOUP"],["RAMEN RUNNER","NOODLES"],["PANCAKE PARLOR","STACKS"],["CURRY COACH","CURRIES"],["DUMPLING DEPOT","STEAM"],["PIZZA PLATFORM","SLICES"],["SUSHI SIDING","ROLLS"],["TACO TERMINAL","SALSA"],["WAFFLE WAGON","BERRIES"],["STEW STATION","SLOW POTS"],["SALAD SIDECAR","BOWLS"],["DAWN DESSERT","CAKES"]];
function shot2(){
  const cv=new Cv("#fff3d6");
  cv.rect(0,0,W,74,"#173f5f");cv.textC("12 CARS BEFORE DAWN - PICK YOUR CAR",640,22,"#ffffff",5);
  CARS.forEach(([name,theme],i)=>{const x=24+(i%4)*312,y=92+Math.floor(i/4)*206,col=PAL[i];
    cv.rect(x,y,292,188,"#ffffff");cv.frame(x,y,292,188,col,7);cv.rect(x,y,292,52,col);
    cv.textC(name,x+146,y+14,"#ffffff",3);cv.text(theme,x+18,y+160,"#173f5f",3);
    for(let k=0;k<3;k++){cv.rect(x+22+k*92,y+66,76,54,"#bfe8ff");cv.tri(x+26+k*92,y+120,x+60+k*92,y+78,x+94+k*92,y+120,"#2e9e5b");cv.frame(x+22+k*92,y+66,76,54,"#8a5a2b",4);}
    dish(cv,x+62,y+140,PAL[(i+3)%12],PAL[(i+7)%12]);passenger(cv,x+210,y+96,i,col);cat(cv,x+262,y+146,col);
    cv.circ(x+30,y+30,17,"#ffffff");cv.textC(String(i+1),x+30,y+22,col,3);});
  return cv;
}
const RANKS=["DISHWASHER","BUSSER","COUNTER HAND","SOUP TASTER","NIGHT WAITER","CAR HOST","SWAP SPOTTER","MENU KEEPER","DAWN DETECTIVE","CHIEF TASTER","TRAIN CAPTAIN","DINER LEGEND"];
function shot3(){
  const cv=new Cv("#fff8e6");
  cv.rect(0,0,W,74,"#e2547a");cv.textC("12 RANKS - 96 DISHES - 48 PASSENGERS",640,22,"#ffffff",5);
  RANKS.forEach((r,i)=>{const x=24+(i%4)*312,y=94+Math.floor(i/4)*158,col=PAL[i];
    cv.rect(x,y,292,140,"#ffffff");cv.frame(x,y,292,140,col,6);
    cv.circ(x+46,y+70,34,col);cv.textC(String(i+1),x+46,y+58,"#ffffff",4);
    cv.text(r,x+94,y+34,"#173f5f",3);
    for(let k=0;k<5;k++)cv.circ(x+104+k*30,y+86,10,k<=i%5?"#f4c20d":"#e8dcc0");
    paw(cv,x+214,y+112,col,0.9);cat(cv,x+262,y+108,col);});
  const y=574;cv.rect(24,y,1232,126,"#173f5f");
  cv.text("DISH COLLECTION 96",44,y+16,"#f4c20d",4);cv.text("PASSENGERS 48",912,y+10,"#f4c20d",3);
  for(let i=0;i<8;i++)dish(cv,84+i*96,y+80,PAL[i],PAL[(i+5)%12]);
  for(const[i,pi]of[0,1,2,4].entries())passenger(cv,932+i*82,y+66,pi,PAL[i*3]);cv.rect(884,y+104,372,22,"#a5672e");
  
  return cv;
}
mkdirSync(new URL("./screenshots/",import.meta.url),{recursive:true});
for(const[name,cv]of[["1-play.png",shot1()],["2-cars.png",shot2()],["3-ranks.png",shot3()]]){
  const buf=png(cv.px);writeFileSync(new URL(`./screenshots/${name}`,import.meta.url),buf);
  console.log(name,buf.length,"bytes");}
