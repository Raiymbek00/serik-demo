const canvas=$('#scene'), sky=$('#sky');
let c=canvas.getContext('2d',{alpha:false}), W,H,F,cy,high,cz,cx,bend,slope,worldX,ratio;
let reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const seed=k=>{const a=Math.sin(k*77.36+.4)*47913.2;return a-Math.floor(a)};
const path=z=>Math.sin(z*.0052)*43+Math.cos(z*.0091)*15+Math.sin(z*.016)*2.9;
const tangent=z=>(path(z+1)-path(z-1))*.5;
const side=d=>path(g.z+d)-worldX-d*slope;
const lane=i=>(i-1.5)*3.63;
function resize(){
  const scale=Math.min(devicePixelRatio||1,1.7,1720/innerWidth,1150/innerHeight);
  W=canvas.width=Math.round(innerWidth*scale);
  H=canvas.height=Math.round(innerHeight*scale);ratio=W/H;
}
function polygon(color,coords){
 c.fillStyle=color;c.beginPath();c.moveTo(coords[0],coords[1]);
 for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);
 c.closePath();c.fill()
}
function box(col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
function round(col,x,y,w,h,r){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function oval(col,x,y,w,h){c.fillStyle=col;c.beginPath();c.ellipse(x,y,Math.max(.01,w),Math.max(.01,h),0,0,TAU);c.fill()}
function stroke(col,w,...pts){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.stroke()}
function text(s,col,x,y,size,font='Russo'){
 c.fillStyle=col;c.font=size+'px '+font;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)
}
function grad(y,h,...colors){
 let v=c.createLinearGradient(0,y,0,y+h);
 colors.forEach((color,i)=>v.addColorStop(i/(colors.length-1),color));return v
}
function texture(w,h,draw){
 let old=c,cn=document.createElement('canvas');cn.width=w;cn.height=h;c=cn.getContext('2d');draw();c=old;return cn
}
const lights={};
function halo(x,y,w,h,col,a=1){
 if(w<=0||h<=0||x+w<0||x-w>W||y+h<0||y-h>H)return;
 let tile=lights[col]||(lights[col]=texture(96,96,()=>{
  let k=c.createRadialGradient(48,48,0,48,48,48);k.addColorStop(0,col);k.addColorStop(.23,col+'8a');k.addColorStop(.66,col+'19');k.addColorStop(1,col+'00');box(k,0,0,96,96)
 }));
 const op=c.globalAlpha;c.globalAlpha=op*a;c.drawImage(tile,x-w,y-h,2*w,2*h);c.globalAlpha=op
}
const buildings=Array.from({length:12},(_,i)=>texture(220,720,()=>{
 let shade=['#18102e','#151b36','#241638'][i%3],light=['#ff247f','#27d1ff','#aa5aff','#fe5d49'][i%4];
 let top=28+Math.round(rnd()*90);
 box(grad(top,710,shade,'#0c1434','#060a20'),0,top,220,720);
 box('#08091c',26,top-12,124,16);
 for(let u=0;u<5;u++){
   let x=32+rnd()*92;box('#090c2a',x,top-20,2,30);box('#ffe6d4',x,top-21,2,3);
   halo(x,top-20,11,15,'#ff2735',.8);
 }
 for(let y=top+4;y<720;y+=6){
   const bright=rnd()>.94;
   for(let u=4;u<218;u+=6){
    const a=rnd();if(a>.39&&!bright)continue;
    box(a<.067?light:a<.19?'#909cf997':bright?'#ffc1b899':'#7770bd45',u,y,4,2.5)
   }
 }
 for(let u=2;u<218;u+=22)box('#070a25a1',u,top,2,720);
 box('#04041687',0,top,66,720);box('#fff1fd55',66,top,2,720);
 if(i%3===0)for(let x of [2,59,69,76,210]){
   box(light,x,top+6,2,580);halo(x,top+290,12,405,light,.54)
 }
 if(i%3===1)for(let y=top+5;y<650;y+=51){
   box(light,0,y,220,2);halo(110,y,200,9,light,.4)
 }
 if(i%3===2){
   const y=top+64;
   box('#0a091c',144,y,72,235);box(light,148,y+4,64,227);
   box('#141231',150,y+6,60,223);
   for(let l=0;l<4;l++){
    halo(180,y+38+l*50,52,50,light,.45);
    text(['夜間走行','東京湾岸','高速道路','未来都市'][Math.floor(i/3)][l],light,180,y+38+l*50,43,'sans-serif')
   }
 }
 box(grad(425,295,'#30205700','#182247a6'),0,425,220,295)
}));
const water=texture(1400,340,()=>{
 box(grad(0,340,'#261548','#0a0a21','#030719'),0,0,1400,340);
 for(let n=0;n<85;n++){
  let x=rnd()*1400,k=10+rnd()*300,col=['#ff498b','#ffa576','#7e65ff','#5be7ff','#7362ff'][n%5];
  halo(x,0,25,k,col,.23);
  for(let i=0;i<65;i++){
   let y=rnd()*k;box(col+'42',x+(rnd()-.5)*(.15*y+6),y,rnd()*17,.4+rnd()*1.3)
  }
 }
});
const grain=texture(640,512,()=>{
 for(let i=0;i<33000;i++){
  let x=rnd()*640,y=rnd()*512;
  box(i%2?'#bed1ff17':'#01042040',x,y,1+rnd()*6,1)
 }
 for(let i=0;i<1650;i++){
   box(i%2?'#dabaff0c':'#0b032832',rnd()*640,rnd()*512,rnd()*60,.6);
 }
});
function project(d){
 const s=F/Math.max(.45,cz+d);
 return {x:cx+(side(d)-g.cam)*s,y:cy+high*s,s,d}
}
function strip(col,p,q,x1,x2,h=0,h2=h){
 polygon(col,[p.x+p.s*x1,p.y-p.s*h,p.x+p.s*x2,p.y-p.s*h2,q.x+q.s*x2,q.y-q.s*h2,q.x+q.s*x1,q.y-q.s*h]);
}
function underpass(p,q,n){
 const width=7.82,top=7.42;
 const hue=n%840<420?'#1275ff':'#ff306d';
 if(n%420===227){
  const w=width*p.s,y=p.y-p.s*top;
  box('#12132a',p.x-w*1.64,y-4*p.s,w*3.28,4*p.s);
  box('#363764',p.x-w*1.64,y-4*p.s,w*3.28,.17*p.s);
  box(hue,p.x-w*1.64,y-.13*p.s,w*3.28,.13*p.s);
  for(let a of [-1,1]){
    box('#15142b',p.x+w*a,y,.64*w*a,9*p.s);
    box(hue,p.x+w*a,y,.17*p.s*a,7.4*p.s);
    for(let i=0;i<7;i++)box('#313151',p.x+(8.2+i*.64)*p.s*a,y,.3*p.s,7.6*p.s)
  }
  text('N I G H T   /   L I N K','#dceaff',p.x,y-2.15*p.s,1.35*p.s)
 }
 strip(n%3===0?'#131125':'#15172e',p,q,-width,width,top);
 for(let a of [-1,1]){
  const x=a*width;
  strip(n%5===0?'#28244b':'#1f2040',p,q,x,x,0,top);
  strip(hue+'76',p,q,x,x,2,2.87);
  strip('#070918',p,q,x,x,3.8,4.6);
  strip(hue,p,q,x,x,4.1,4.24);
  strip('#11122c',p,q,x,x,6.3,7.42);
  strip(hue,p,q,a*6.5,x,top);
  strip('#fff2f9',p,q,a*6.57,a*6.7,top);
  strip('#0b0c1b',p,q,a*2.25,a*3.42,top);
  if(n%3!==0)strip('#d3fbff',p,q,a*2.72,a*2.95,top-.02);
  if(n%3===0){
   let X=p.x+x*p.s,Y=p.y-top*p.s;
   stroke('#0a0d21',p.s*.23,X,p.y,X,Y,p.x,Y);
   stroke('#aba9e2',p.s*.025,X,p.y,X,Y,p.x,Y);
   halo(X,p.y-p.s*3,p.s*3,p.s*5,hue,.42);
   halo(p.x+a*2.82*p.s,Y,p.s*.94,p.s*1.8,'#93caff',.77);
   halo(p.x+a*3.5*p.s,p.y,1.4*p.s,p.s*1.93,hue,.2)
  }
 }
}
function outside(p,q,n){
 const wall=7.74,bridge=(n%300>=130&&n%300<161);
 const tunnel=n%420>=227&&n%420<304;
 if(tunnel)underpass(p,q,n);
 for(let a of [-1,1]){
   let k=a*wall,x=p.x+k*p.s,s=p.s,y=p.y;
   if((x<-s*3.2&&q.x+k*q.s<0&&a<0)||(x>W+s*3.2&&q.x+k*q.s>W&&a>0))continue;
   const color=a>0?'#ff3b91':'#42eaff';
   if(p.d>112&&!tunnel&&!bridge){
    strip('#222140',p,q,k,k,0,.95);
    strip(color,p,q,k,k,.6,.81);
    continue;
   }
   strip(n%3?'#1a1a36':'#2e2747',p,q,k,k,0,.95);
   strip('#656489',p,q,k,k+a*.24,.95,.95);
   strip(color,p,q,k,k,.67,.758);
   if(n%2)strip('#fff5ff',p,q,k,k,.72,.75);
   strip('#11152c',p,q,k,k,.25,.45);
   if(n%2===0){
    box('#11142a',x-s*.09,y-1.25*s,.18*s,s*1.25);
    box(color,x-s*.08,y-1.21*s,.16*s,s*.39);
    halo(x,y-s,.48*s,.8*s,color,.8)
   }
   if(n%8===0&&!bridge&&!tunnel){
    let h=y-7*s,X=x-a*1.85*s;
    stroke('#12112b',.126*s,x,y-s,x,h+1.3*s,X,h,X-a*1.1*s,h);
    stroke('#9391ba',.026*s,x-a*.05*s,y-s,x-a*.05*s,h+s*1.35,X,h+.07*s);
    stroke('#fff3ed',.085*s,X,h,X-a*s,h);
    halo(X-a*s*.5,h,s*2.6,s*1.3,'#ffa77b',.68);
    halo(X-a*s*.5,h,s*1.4,s*.28,'#fffefc');
   }
   if(n%4===0&&Math.abs(path(n*4+32)+path(n*4-32)-2*path(n*4))>1.04){
    let A=path(n*4+32)+path(n*4-32)-2*path(n*4)>0?1:-1;
    if(a===-A){
      box('#160e22',x-.64*s,y-2.44*s,1.28*s,1.28*s);
      stroke('#ffe422',.18*s,x-A*.27*s,y-2.27*s,x+A*.2*s,y-1.8*s,x-A*.27*s,y-1.33*s)
    }
   }
 }
 if(bridge&&!tunnel&&n%3===0){
   const h=p.y-7.2*p.s;
   for(let a of [-1,1]){
    const X=p.x+a*7.87*p.s,x=p.x+a*5*p.s;
    stroke('#131128',p.s*.7,X,p.y,X,h+2*p.s,x,h,p.x,h);
    stroke('#975bff',p.s*.16,X,p.y,X,h+2*p.s,x,h,p.x,h);
    stroke('#e6aaff',p.s*.05,X,p.y,X,h+2*p.s,x,h,p.x,h);
    halo(x,h,4*p.s,.86*p.s,'#aa50ff',.55)
   }
 }
}
function drawWorld(){
 const port=clamp((1.3-ratio)/.86);
 F=H*mix(1.03,.75,port)*(1-.12*g.zoom);
 high=mix(2.86,4.58,port)+g.zoom*.22;
 cy=H*(mix(.39,.327,port)+.006*Math.sin(g.z*.015)-g.zoom*.024);
 cz=high*F/(H*mix(.477,.426,port));
 cx=W*.5;worldX=path(g.z);slope=tangent(g.z);
 const sw=Math.max(W*1.16,H*1.43),sh=sw*sky.naturalHeight/sky.naturalWidth;
 box('#120f2a',0,0,W,H);
 const waterY=cy+H*.073;
 if(sky.naturalWidth)c.drawImage(sky,cx-sw*.5-clamp(slope*F*.55,-(sw-W)*.5,(sw-W)*.5),waterY-sh,sw,sh);
 c.drawImage(water,cx-sw*.5-clamp(slope*F*.55,-(sw-W)*.5,(sw-W)*.5),waterY-1,sw,.47*H);
 for(let i=Math.floor((g.z+280)/20);i*20>g.z-6;i--){
  const p=project(i*20-g.z);
  for(let a of [-1,1]){
   const v=i*3+a;
   if(seed(v+4.32)>(i%75<39?.23:.61))continue;
   let x=p.x+a*(16+seed(v)*23)*p.s;
   const w=(8+seed(v+7)*9)*p.s,h=w*(1.9+seed(v+80)*2.55);
   if(x+w<0||x-w>W)continue;
   let y=p.y-h*.6;
   c.drawImage(buildings[Math.abs(v)%12],x-(a<0?w:0),y,w,h);
   if(a<0)c.globalAlpha=.9;
   halo(x,y+h*.48,w*.5,h*.36,a<0?'#394bff':'#ee146a',.14);
   c.globalAlpha=1
  }
 }
 let start=Math.floor(g.z/4)-Math.ceil(cz/4),end=start+82,segments=[];
 for(let n=start;n<=end;n++)segments.push(project(n*4-g.z));

 c.save();c.beginPath();
 for(let p of segments)c.lineTo(p.x-p.s*7.82,p.y);
 for(let i=segments.length-1;i>=0;i--){let p=segments[i];c.lineTo(p.x+p.s*7.82,p.y)}
 c.closePath();c.clip();
 box(grad(cy,H-cy,'#58466b','#201f39','#19192f','#141426'),0,cy,W,H-cy);
 for(let n=end-1;n>=start;n--){
   let p=segments[n-start],q=segments[n-start+1];
   if(q.y>=H+40)continue;
   // Longitudinal marks thinner than a pixel blend into the asphalt.
   if(p.d>112){
    for(const a of [-1,1]){
     strip(a<0?'#237ed355':'#ff247155',p,q,5*a,7.8*a);
     strip('#e0d5ee',p,q,7.24*a,7.78*a);
    }
    if(n%3===0)strip('#e9eaf2be',p,q,-.065,.065);
    continue;
   }
   if(n%2===0)strip('#c4b9fe07',p,q,-8,8);
   strip('#ff67a607',p,q,-1.95,1.95);
   for(let a of [-1,1]){
    const col=a<0?'#237ed3':'#ff2471';
    strip(col+'26',p,q,5*a,7.85*a);
    strip(col+'32',p,q,6.6*a,7.75*a);
    strip('#ffffff84',p,q,7.18*a,7.28*a);
    strip(n%2?col:'#e0e2f4',p,q,7.42*a,7.78*a);
    strip('#0707194d',p,q,2.65*a,3.15*a);
    strip('#09051d40',p,q,.59*a,1.02*a);
    if(n%3===0)strip('#cdcee1ce',p,q,3.58*a,3.71*a);
    if(n%4===0){
     const h=p.s*2.4;
     halo(p.x+6.55*p.s*a,p.y,p.s*1.24,h,col,.46);
     for(let j=0;j<5;j++)box(col+'30',p.x+(4.87+seed(j+n)*2.44)*p.s*a,p.y-p.s*.5,.035*p.s,p.s*(.5+seed(n*j)*.84))
    }
   }
   if(n%3===0)strip('#e9eaf2be',p,q,-.065,.065);
 }
 c.save();c.beginPath();c.rect(0,cy,W,H-cy);c.clip();c.globalAlpha=.76;
 const off=(g.z*.019%1)*H;
 for(let y=cy+off-H;y<H;y+=H)c.drawImage(grain,0,y,W,H);
 c.restore();c.restore();
 halo(cx,cy,.28*W,.13*H,'#ff805c',.34);
 for(let n=end-1;n>=start;n--){
   let p=segments[n-start],q=segments[n-start+1];
   if(q.d+cz<.45)continue;
   if(p.d+cz<.45)p=project(.45-cz);
   outside(p,q,n);
 }
}
function gate(d,msg,color){
 let p=project(d),s=p.s,y=p.y-s*6.5,x=p.x;
 if(y<-s*2||p.d+cz<1)return;
 for(let a of [-1,1]){
   const X=x+a*s*7.48;
   box('#0d1026',X-s*.21,y,.42*s,6.5*s);
   box(color,X-.05*s,y,.1*s,6.5*s);
 }
 box('#0b0e26',x-7.7*s,y,15.4*s,1.65*s);
 box(color,x-7.7*s,y,15.4*s,.09*s);box(color,x-7.7*s,y+1.57*s,15.4*s,.09*s);
 text(msg,color,x,y+.89*s,.97*s);
 for(let a of [-1,1])for(let i=0;i<4;i++){
  let u=x+(4.18+i*.83)*s*a;
  stroke(color,.24*s,u,y+s*.28,u-a*s*.55,y+s*.83,u,y+1.38*s)
 }
 if(msg===caps('finish'))for(let i=-10;i<10;i++)for(let j=0;j<2;j++)strip((i+j)%2?'#fff':'#111',project(d+j*.7),project(d+(j+1)*.7),i*.7,(i+1)*.7);
}
function charge(p,x){
 let y=p.y-p.s*(1.17+.1*Math.sin(g.t*5+x)),s=p.s;
 x=p.x+s*x;
 halo(x,p.y,1.4*s,.22*s,'#09faff',.8);
 halo(x,y,1.2*s,1.25*s,'#15eaff',.62);
 c.save();c.translate(x,y);c.scale(s,s);
 polygon('#43ffff',[-.56,0,-.27,-.56,.31,-.56,.56,0,.27,.56,-.31,.56]);
 polygon('#0078af',[-.51,0,-.23,-.48,.28,-.48,.51,0,.23,.48,-.28,.48]);
 polygon('#eaffff',[-.02,-.36,.21,-.36,.03,-.08,.24,-.08,-.17,.39,-.06,.08,-.25,.08]);c.restore()
}

const paintCache=new Map();
function tint(hex,n){
 const key=hex+n;
 if(paintCache.has(key))return paintCache.get(key);
 const x=parseInt(hex.slice(1),16);
 const rgb='rgb('+[x>>16,x>>8&255,x&255].map(t=>Math.floor(clamp(n>0?t+(255-t)*n:t*(1+n),0,255))).join(',')+')';
 paintCache.set(key,rgb);return rgb
}
// Local 3D axes are right, up and forward, with the origin at the rear axle's ground projection.
function car(p,o,player=false,studio=false){
 const s=p.s,px=p.x+o.x*s,py=p.y;
 if(px+4*s<0||px-4*s>W||py<0||s<=0)return;
 // Distant traffic only needs a silhouette, windows and rear lights.
 if(!player&&!studio&&s<20){
  const y=py-s*1.27;
  oval('#060719a0',px,py,1.12*s,.22*s);
  round(o.color,px-s,y+.31*s,2*s,.84*s,.14*s);
  polygon(o.color,[px-.96*s,y+.41*s,px-.68*s,y,px+.68*s,y,px+.96*s,y+.41*s]);
  box('#111023',px-.65*s,y+.06*s,1.3*s,.29*s);
  box('#171426',px-.9*s,y+.48*s,1.8*s,.31*s);
  for(const a of [-.86,.42])box('#ff365e',px+a*s,y+.51*s,.44*s,.2*s);
  return;
 }
 const type=o.type,exotic=type===1,hatch=type===2,stock=type===3,paint=o.color;
 const yaw=o.yaw||0,si=Math.sin(yaw),co=Math.cos(yaw),depth=studio?6.2:F/s,offset=studio?0:(px-cx)/s,
 cam=studio?2.7:high,roll=player?-.018*g.steer:0;
 const P=(x,y,z=0)=>{
   let l=co*x+si*z,d=depth/(depth+co*z-si*x);
   return [px+((offset+l)*d-offset)*s,py+((cam-y+roll*x)*d-cam)*s]
 };
 // Trace projected points directly, avoiding a flattened array for each detail.
 function trace(vertices){
  c.beginPath();
  for(let k=0;k<vertices.length;k++){
   const v=vertices[k],x=v[0],y=v[1],z=v[2]||0;
   const d=depth/(depth+co*z-si*x);
   const u=px+((offset+co*x+si*z)*d-offset)*s;
   const h=py+((cam-y+roll*x)*d-cam)*s;
   if(k)c.lineTo(u,h);else c.moveTo(u,h);
  }
 }
 function face(col,...vs){trace(vs);c.closePath();c.fillStyle=col;c.fill()}
 function line(col,w,...vs){trace(vs);c.strokeStyle=col;c.lineWidth=w*s;c.stroke()}
 const rect=(col,x,y,w,h,z=0)=>face(col,[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]);
 const dark='#080816',body=tint(paint,-.48),edge=tint(paint,.52),top=exotic?.93:hatch?1.14:1.02;
 const roof=exotic?1.16:hatch?1.52:stock?1.43:1.325,back=hatch?.32:exotic?1.85:1.42;
 const bumperY=top-.36;
 const tail=player&&g.boost?'#14eaff':'#ff1745';
 const shadow=P(0,0,1.45);
 oval('#0905199d',...shadow,s*1.28,s*.45);oval('#02030ce0',px,py-.07*s,1.08*s,.14*s);
 if(!stock)halo(px,py,1.36*s,.24*s,player?g.boost?'#06faff':paint:paint,.48);
 for(let a of [-1,1]){
   halo(px+a*s*.75,py+s*.22,s*.35,s*.66,tail,.25);
   for(let z of [.43,3.3]){
    let [x,y]=P(a*.852,.32,z),r=.34*s*depth/(depth+z);
    round('#090912',x-r*.55,y-r,r*1.1,2*r,r*.29);
    box('#222234',x-r*.43,y-r*.61,.12*r,1.42*r)
   }
 }
 const sideA=si*depth-offset>0?1:-1;
 // Quarter panels, front fenders and a raked glass canopy.
 for(let a of [-sideA,sideA]){
   face(body,[.91*a,.2,.05],[1.02*a,.64,.55],[.96*a,top,.42],[.93*a,.81,3.9],[.87*a,.21,4.24]);
   face(tint(paint,-.23),[.92*a,.76,.1],[.99*a,.62,.84],[.92*a,.56,3.96],[.94*a,.9,3.58],[.92*a,top,.22]);
   line('#0b091c',.045,[a*.95,.22,.1],[a*.95,.19,4.02]);
   line(edge,.018,[a*1,.63,.75],[a*.94,.58,3.78]);
   face('#141022',[a*.99,.51,.9],[a*.99,.43,1.2],[a*.97,.37,2.45]);
   if(a*(offset-si*depth)<-.3)for(let z of [.54,3.51]){
    let pt=P(a*1.004,.33,z),r=.37*s*depth/(depth+z),w=r*clamp(Math.abs((offset+a*.95)/depth-si),.1,.95);
    oval('#090918',...pt,w*1.22,r);
    oval('#504963',...pt,w*.81,r*.78);
    oval('#130f21',...pt,w*.69,r*.70);
    oval('#a1979f',...pt,w*.22,r*.22)
   }
   face('#131529',[.91*a,top,.42],[.735*a,roof,back],[.69*a,roof,2.68],[.88*a,.89,3.31]);
   line(edge,.024,[.92*a,top,.28],[.735*a,roof,back],[.69*a,roof,2.68],[.88*a,.89,3.31]);
   line('#25203d',.048,[.94*a,.88,2.55],[1.15*a,.96,2.54]);
   face(paint,[a*1.03,.91,2.5],[a*1.22,.99,2.45],[a*1.18,1.06,2.55],[a*1.03,1.06,2.6]);
 }
 face(grad(P(0,roof,2.8)[1],s*.32,edge,paint,body),[-.69,roof,2.7],[.69,roof,2.7],[.735,roof,back],[-.735,roof,back]);
 face(paint,[-.92,top,.06],[-.735,roof,back],[.735,roof,back],[.92,top,.06]);
 const lo=hatch?.12:.48;
 face(grad(P(0,roof,back)[1],s*.71,'#4a3f6d','#17203b','#080a1c'),[-.84,top+.02,lo],[-.695,roof-.01,back],[.695,roof-.01,back],[.84,top+.02,lo]);
 face('#d5d1fd26',[-.8,top+.05,lo],[-.683,roof-.04,back],[-.26,roof-.04,back],[-.61,top+.06,lo]);
 if(s>24)for(let i=1;i<=5;i++){
   let k=i/6,w=.83-.14*k,y=mix(top+.02,roof-.01,k),z=mix(lo,back,k);
   line('#080b2477',.009,[-w,y,z],[w,y,z]);
 }
 line('#ffffffae',.014,[-.69,roof,back],[.69,roof,back]);
 if(!hatch){
  face(tint(paint,.08),[-.93,top,.01],[-.852,top+.02,lo],[.852,top+.02,lo],[.93,top,.01]);
  if(exotic)for(let i=0;i<4;i++)rect(dark,-.65,top+.045+i*.045,1.3,.033,.58+.17*i)
 }
 face(grad(py-s*top,s*.8,paint,body,tint(paint,-.63)),[-.91,top,0],[.91,top,0],[1,top-.13,0],[1,.44,0],[.95,.2,0],[-.95,.2,0],[-1,.44,0],[-1,top-.13,0]);
 line(edge,.022,[-.99,top-.11,0],[-.9,top,.015],[.9,top,.015],[.99,top-.11,0]);
 // Rear bumper, diffuser, license plate.
 face(tint(paint,-.21),[-1,.48,-.04],[-.99,.24,-.01],[.99,.24,-.01],[1,.48,-.04],[.94,bumperY,0],[-.94,bumperY,0]);
 line(edge,.023,[-.98,bumperY-.06,-.038],[-.31,bumperY-.04,-.04],[.31,bumperY-.04,-.04],[.98,bumperY-.06,-.038]);
 face('#0b0c17',[-1,.26,-.01],[-.72,.3,-.04],[-.59,.4,-.04],[.59,.4,-.04],[.72,.3,-.04],[1,.26,-.01],[.92,.15,-.08],[-.92,.15,-.08]);
 if(!stock)for(let i=-2;i<=2;i++)rect('#36354a',i*.14-.015,.115,.03,.16,-.08);
 for(let a of [-1,1]){
   rect('#101020',a*.714,.024,a*.25,.155,.004);
   for(let j=0;j<4;j++)rect('#272335',a*(.75+j*.057),.025,.012,.105,.002);
   line(tint(paint,-.39),.026,[a*.99,.275,-.06],[a*.74,.285,-.06],[a*.64,.39,-.06]);
   line(edge,.012,[a*.955,.315,-.06],[a*.778,.323,-.06]);
 }
 rect('#171521',-.25,.354,.5,.203,-.055);
 rect('#dbd9e9',-.195,.38,.39,.143,-.07);
 if(s>41)text(player||studio?'RUSH':'NR • '+(o.id+10),'#111023',...P(0,.45,-.075),s*.101);
 rect('#111021',-.903,bumperY+.025,1.806,.28,0);
 rect('#6b2e44',-.88,bumperY+.275,1.76,.017);
 if(!stock){line('#e9edff',.016,[-.055,top-.2],[0,top-.23],[.055,top-.2])}
 for(let a of [-1,1]){
   if(hatch||exotic||stock){
    const w=exotic?.72:.48;
    rect('#dc0036',a*.88,top-.23,-w*a,.132);
    rect('#ffb3b9',a*.87,top-.17,-w*.96*a,.026);
    rect('#ff6363',a*.83,top-.211,-w*.87*a,.022)
   }else{
    for(let x of [.532,.77]){
     let l=P(a*x,top-.19);
     oval('#9c062e',...l,s*.119,s*.119);
     oval('#ff3756',...l,s*.098,s*.1);
     oval('#ffd0bb',...l,s*.076,s*.078);
     oval('#ae041e',...l,s*.057,s*.057)
    }
   }
   let [tx,ty]=P(.7*a,top-.185);
   halo(tx,ty,s*.48,s*.27,'#ff0c30',player&&g.brake?.97:.6);
   halo(tx,ty,s*.68,s*.035,'#ff343c',.63);
   rect('#f73553',a*.91,.42,-a*.17,.038);
   if(stock)continue;
   let [ex,ey]=P(a*.52,.263,-.12);
   oval('#918eab',ex,ey,.109*s,.102*s);oval('#060614',ex,ey,.089*s,.087*s);
   if(player&&g.boost){
    let t=s*(.34+rnd()*.5);
    polygon('#048effcc',[ex-s*.097,ey,ex+s*.098,ey,ex+a*s*.14,ey+t]);
    halo(ex,ey+t*.35,s*.26,t,'#09edff',.93);
    polygon('#edffff',[ex-s*.059,ey,ex+s*.059,ey,ex+a*s*.06,ey+t*.66])
   }
 }
 if(!stock){
   const y=hatch?roof+.08:top+(exotic?.16:.29);
   for(let a of [-1,1])face('#0d0e19',[.64*a,top,.06],[.71*a,top,.12],[.735*a,y,-.045],[.684*a,y,-.08]);
   face('#292436',[-1.07,y,-.12],[-1.048,y+.037,.16],[1.048,y+.037,.16],[1.07,y,-.12]);
   rect('#070915',-1.064,y-.048,2.128,.067,-.116);
   line('#787089',.01,[-1.07,y+.02,-.12],[1.07,y+.02,-.12]);
   for(let a of [-1,1])line('#110d1b',.048,[a*1.062,y-.09,-.145],[a*1.062,y+.083,-.06]);
 }
}
function studio(){
 const box=$('#carview');if(!box)return;
 let old=c;c=box.getContext('2d');
 const w=box.width=Math.round(box.clientWidth*2),h=box.height=Math.round(box.clientHeight*2),s=Math.min(w*.31,h*.47);
 const x=w*.5,y=h*.87;
 halo(x,y,s*1.74,s*.24,V[selPaint],.55);
 car({s,x,y},{type:selModel,x:0,color:V[selPaint],yaw:.235},false,true);c=old
}
function drawGame(){
 c.save();
 const shaking=g.shake*H*.012;
 if(shaking>0&&!reduce)c.translate((rnd()-.5)*shaking,(rnd()-.5)*shaking);
 drawWorld();
 let objects=[];
 for(let o of [...g.cars,...g.items]){
  const d=o.z-g.z;
  if(d<-cz+.45||d>300||o.taken)continue;
  objects.push({o,d})
 }
 let gateZ=g.mode===0?4800:g.mode===1?g.next:Math.ceil((g.z+8)/1000)*1000;
 if(gateZ-g.z<300)objects.push({d:gateZ-g.z,goal:true});
 objects.push({d:0,player:true});
 objects.sort((a,b)=>b.d-a.d);
 for(let {o,d,goal,player} of objects){
   let p=project(d);
   if(goal){gate(d,gateZ===g.length?caps('finish'):g.mode===1?caps('stage')+' 0'+gateZ/1500:gateZ/1000+' '+caps('km'),'#ffe128');continue}
   if(player){
     if(g.safe>0&&Math.floor(g.t*12)%2)c.globalAlpha=.66;
     car(p,{x:g.x,type:g.type,color:V[save.paint],yaw:g.yaw},true);c.globalAlpha=1
   }else if(o.charge){charge(p,o.x)}
   else{
     if(d<-.35&&d>-cz){c.globalAlpha=clamp(1+(d+.35)/2)}
     if(c.globalAlpha>0)car(p,o);
     if(o.rival&&d>3&&d<145){
      const X=p.x+p.s*o.x,Y=p.y-p.s*2.18,k=clamp(p.s*.23,6,14);
      polygon('#ffe023',[X-k,Y-k*.6,X+k,Y-k*.6,X,Y+k*.53])
     }
     c.globalAlpha=1
   }
 }
 if(!reduce){
  for(let i=1;i<(g.boost?69:24);i++){
    let a=seed(i*8.3)*TAU,r=(seed(i*4.01)+g.z*.008)%1;
    const f=H*(.29+r*.83),l=f*(g.boost?.27:.115);
    let u=Math.sin(a)*Math.min(1.5,ratio+.1),v=Math.cos(a);
    if(Math.abs(u)<.31)continue;
    stroke(g.boost?'#a2fdffa6':'#e0faff36',H*.0022*(.34+r),cx+u*f,cy+v*f,cx+u*(f+l),cy+v*(f+l));
  }
 }
 for(let b of g.sparks){
   const t=b.age;
   stroke(b.c,2,b.x+W*b.u*t,b.y+H*(b.v*t+t*t),b.x+W*b.u*(t+.025),b.y+H*(b.v*(t+.025)+t*t))
 }
 c.restore();
 if(g.shake>0)box('rgba(255,52,53,'+g.shake*.17+')',0,0,W,H)
}
