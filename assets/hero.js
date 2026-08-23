/* ════════════════════════════════════════════════
   落地页页头场景 ｜ The landing page's header scene
   用的是 game.html 里 drawRidge()／drawCloud() 的同一组公式与配色，
   所以页头看起来就是游戏本身；画面随窗口大小重算，怎么拉都不会变形。
   The ridges, clouds, ? blocks and ground come from the same formulas and
   palette as drawRidge()/drawCloud() in game.html, so the header *is* the
   game's world. Everything is recomputed on resize, so it never stretches.
   ════════════════════════════════════════════════ */
(function(){
  var cv=document.getElementById('heroCanvas');
  if(!cv||!cv.getContext)return;
  var cx=cv.getContext('2d');

  // 第一关的配色（跟游戏 TH[0] 一模一样）｜ level 1 palette, identical to TH[0] in the game
  var TH={s1:'#2f8fd0',s2:'#e3f4ff',p:'#7B3F00',pt:'#3fae63',
          m:['#a8cde4','#6ea6c8','#3f7fa6'],cap:'#f2fafd'};

  var W=800,H=400,S=1;              // 目前看得到的世界范围（单位）与像素比例
  var clouds=[],blks=[],plats=[],ground=0,boy={x:0,h:0};
  var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── 人物：跟游戏一样，量出「真正有画」的范围，脚才踩得准地面 ──
  var NFR=5,sprite=new Image(),spriteBox=null,spriteRefH=160,spriteOK=false;
  function measureSprite(){
    var fw=sprite.width/NFR,fh=sprite.height;
    var c=document.createElement('canvas');c.width=sprite.width;c.height=fh;
    var g=c.getContext('2d',{willReadFrequently:true});g.drawImage(sprite,0,0);
    var d,x0,y0,x1,y1,x,y;
    try{d=g.getImageData(0,0,fw,fh).data}catch(e){return}   // 万一被挡（file://）就用整格
    x0=fw;y0=fh;x1=-1;y1=-1;
    for(y=0;y<fh;y++)for(x=0;x<fw;x++){
      if(d[(y*fw+x)*4+3]>100){
        if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
      }
    }
    if(x1<0)return;
    spriteBox={x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};
    spriteRefH=spriteBox.h;
  }
  sprite.onload=function(){measureSprite();spriteOK=true;draw()};
  sprite.src='assets/sprite.png';

  // ── 三角波：山脊的形状函数，与游戏相同 ｜ the ridge shape function ──
  function tri(t){t=t-Math.floor(t);return 1-Math.abs(2*t-1)}
  function drawRidge(off,baseY,amp,col,seed,cap){
    var x,w,y;
    cx.fillStyle=col;cx.beginPath();cx.moveTo(-6,H);
    for(x=-6;x<=W+6;x+=6){
      w=x+off+seed;
      y=baseY-amp*(.72*tri(w/640)+.2*tri(w/251)+.12*tri(w/89));
      cx.lineTo(x,y);
    }
    cx.lineTo(W+6,H);cx.closePath();cx.fill();
    if(cap){cx.save();cx.clip();cx.fillStyle=cap;cx.fillRect(0,0,W,baseY-amp*.66);cx.restore()}
  }
  function drawCloud(x,y,w){
    var h=w*.42;cx.beginPath();
    cx.arc(x+w*.22,y+h*.55,h*.52,0,Math.PI*2);
    cx.arc(x+w*.5, y+h*.28,h*.62,0,Math.PI*2);
    cx.arc(x+w*.78,y+h*.55,h*.48,0,Math.PI*2);
    cx.fill();
  }
  function rr(x,y,w,h,r){
    cx.beginPath();cx.moveTo(x+r,y);cx.lineTo(x+w-r,y);cx.arcTo(x+w,y,x+w,y+r,r);
    cx.lineTo(x+w,y+h-r);cx.arcTo(x+w,y+h,x+w-r,y+h,r);
    cx.lineTo(x+r,y+h);cx.arcTo(x,y+h,x,y+h-r,r);
    cx.lineTo(x,y+r);cx.arcTo(x,y,x+r,y,r);cx.closePath();cx.fill();
  }

  // ── 版面：位置一律按目前的宽高算，所以任何比例都排得好看 ──
  function layout(){
    ground=H*.84;                                  // 地面上缘 ｜ top of the ground
    boy={x:W*.09,h:H*.28};
    plats=[{x:W*.28,y:H*.66,w:H*.44},{x:W*.64,y:H*.58,w:H*.36}];
    var bs=H*.115;                                 // ？方块边长 ｜ ? block size
    blks=[{x:W*.28,y:H*.44,s:bs,ph:0},{x:W*.50,y:H*.33,s:bs,ph:1.3},
          {x:W*.72,y:H*.45,s:bs,ph:.6},{x:W*.90,y:H*.35,s:bs,ph:2.1}];
    if(!clouds.length){
      clouds=[{f:.10,y:.22,w:.30,v:2.4},{f:.42,y:.36,w:.22,v:3.6},
              {f:.72,y:.19,w:.26,v:1.8},{f:.94,y:.40,w:.18,v:4.4}];
    }
  }

  function fit(){
    var cssW=Math.max(1,cv.clientWidth),cssH=Math.max(1,cv.clientHeight),dpr;
    var s=cssH/400;                    // 一个世界单位＝多少像素（与游戏同一个尺度）
    if(cssW/s>2200)s=cssW/2200;        // 很宽的萤幕：镜头拉近，山才不会碎成一片
    if(cssW/s<520) s=cssW/520;         // 手机直式：镜头拉远，才装得下人物与方块
    S=s;W=cssW/s;H=cssH/s;
    dpr=Math.min(window.devicePixelRatio||1,2);
    cv.width=Math.round(cssW*dpr);cv.height=Math.round(cssH*dpr);
    cx.setTransform(s*dpr,0,0,s*dpr,0,0);
    layout();
    draw();
  }

  var t0=null,t=0;
  function draw(){
    var sk=cx.createLinearGradient(0,0,0,H),i,c,b,y,p,pt,dw,dh,k;
    sk.addColorStop(0,TH.s1);sk.addColorStop(1,TH.s2);
    cx.fillStyle=sk;cx.fillRect(0,0,W,H);

    // 三层山峦（远→近）｜ three ranges, far to near
    drawRidge(0,   H*.62,H*.40,TH.m[0],0,   TH.cap);
    drawRidge(1500,H*.72,H*.30,TH.m[1],1500);
    drawRidge(3700,H*.83,H*.21,TH.m[2],3700);

    // 云 ｜ clouds
    cx.fillStyle='rgba(255,255,255,.76)';
    for(i=0;i<clouds.length;i++){
      c=clouds[i];
      drawCloud(((c.f*W+t*c.v)%(W+W*.4))-W*.2,c.y*H,c.w*H);
    }

    // 悬空平台 ｜ floating platforms
    for(i=0;i<plats.length;i++){
      p=plats[i];pt=Math.max(3,H*.014);
      cx.fillStyle=TH.p;cx.fillRect(p.x,p.y,p.w,H*.035);
      cx.fillStyle=TH.pt;cx.fillRect(p.x,p.y,p.w,pt);
    }

    // 地面 ｜ the ground
    cx.fillStyle=TH.p;cx.fillRect(0,ground,W,H-ground);
    cx.fillStyle=TH.pt;cx.fillRect(0,ground,W,Math.max(4,H*.017));
    cx.strokeStyle='rgba(0,0,0,.1)';cx.lineWidth=1;
    for(i=0;i<W;i+=H*.11){cx.beginPath();cx.moveTo(i,ground);cx.lineTo(i,H);cx.stroke()}

    // ？方块 ｜ the ? blocks
    for(i=0;i<blks.length;i++){
      b=blks[i];y=b.y+Math.sin(t*2.4+b.ph)*(H*.008);
      cx.shadowColor='#FFC72C';cx.shadowBlur=H*.03;
      cx.fillStyle='#c8900a';rr(b.x-1,y-1,b.s+2,b.s+2,b.s*.18);
      cx.shadowBlur=0;
      cx.fillStyle='#FFC72C';rr(b.x,y,b.s,b.s,b.s*.15);
      cx.fillStyle='#fff8d0';cx.font='bold '+(b.s*.6)+'px Arial';
      cx.textAlign='center';cx.textBaseline='middle';
      cx.fillText('？',b.x+b.s/2,y+b.s/2);
    }

    // 人物：站在地面上，脚底贴齐 ｜ the character, feet flush with the ground
    if(spriteOK){
      k=spriteBox?boy.h/spriteRefH:boy.h/sprite.height;
      dw=(spriteBox?spriteBox.w:sprite.width/NFR)*k;dh=boy.h;
      cx.beginPath();cx.fillStyle='rgba(0,0,0,.18)';
      cx.ellipse(boy.x+dw/2,ground+1,dw*.42,Math.max(2,H*.009),0,0,Math.PI*2);cx.fill();
      if(spriteBox)cx.drawImage(sprite,spriteBox.x,spriteBox.y,spriteBox.w,spriteBox.h,
                                boy.x,ground-dh,dw,dh);
      else cx.drawImage(sprite,0,0,sprite.width/NFR,sprite.height,boy.x,ground-dh,dw,dh);
    }
  }

  function loop(ts){
    if(t0===null)t0=ts-t*1000;      // 卷回来时接着走，云不会跳回原位
    t=(ts-t0)/1000;
    draw();
    raf=requestAnimationFrame(loop);
  }

  // 只在页头看得到时才动；使用者若关掉动态效果，就只画一张静止的 ｜
  // Animate only while the header is on screen; honour prefers-reduced-motion.
  var raf=null;
  function start(){if(!raf&&!still)raf=requestAnimationFrame(loop)}
  function stop(){if(raf){cancelAnimationFrame(raf);raf=null;t0=null}}   // t 保留，下次接着算

  addEventListener('resize',fit);
  if(window.ResizeObserver)new ResizeObserver(fit).observe(cv);
  if(window.IntersectionObserver){
    new IntersectionObserver(function(es){es[0].isIntersecting?start():stop()},
                             {threshold:0}).observe(cv);
  }else start();

  fit();
})();
