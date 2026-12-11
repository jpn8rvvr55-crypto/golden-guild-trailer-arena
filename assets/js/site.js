/* Golden Guild Modular Trailer Arena: touch-first interactions. No hover dependence. */
(function(){
"use strict";
var RM=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};

/* ---------- pop-ups: tap = full card, long-press = one-line excerpt ---------- */
var layer,box,bodyEl,titleEl,xbtn,tip,last=null,tipTimer=0,suppress=0;
function build(){
  if(layer)return;
  layer=document.createElement("div");layer.className="ggp-layer";layer.hidden=true;
  layer.innerHTML='<div class="ggp-box" role="dialog" aria-modal="true" aria-labelledby="ggp-t" tabindex="-1"><div class="ggp-head"><h3 class="ggp-title" id="ggp-t"></h3><button type="button" class="ggp-x" aria-label="Close">\u00d7</button></div><div class="ggp-body"></div></div>';
  document.body.appendChild(layer);
  box=$(".ggp-box",layer);bodyEl=$(".ggp-body",layer);titleEl=$(".ggp-title",layer);xbtn=$(".ggp-x",layer);
  xbtn.addEventListener("click",function(e){e.stopPropagation();closePop()});
  layer.addEventListener("click",function(e){if(e.target===layer)closePop()});
  tip=document.createElement("div");tip.className="ggp-tip";tip.setAttribute("role","tooltip");tip.hidden=true;document.body.appendChild(tip);
}
function srcFor(el){
  var ref=el.getAttribute("data-pop");
  if(ref&&ref.charAt(0)==="#")return document.getElementById(ref.slice(1));
  return $(".pop-src",el);
}
function openPop(el){
  build();hideTip();
  var s=srcFor(el);if(!s)return;
  last=el;
  titleEl.textContent=el.getAttribute("data-pop-title")||s.getAttribute("data-title")||"";
  bodyEl.innerHTML=s.innerHTML;
  box.classList.toggle("wide",s.hasAttribute("data-wide"));
  layer.hidden=false;box.scrollTop=0;
  el.setAttribute("aria-expanded","true");
  requestAnimationFrame(function(){layer.classList.add("on")});
  xbtn.focus({preventScroll:true});
  document.dispatchEvent(new CustomEvent("ggpop:open",{detail:{el:el}}));
}
function closePop(){
  if(!layer||layer.hidden)return;
  layer.classList.remove("on");layer.hidden=true;bodyEl.innerHTML="";
  if(last){last.setAttribute("aria-expanded","false");if(document.contains(last))last.focus({preventScroll:true})}
}
function showTip(el){
  var t=el.getAttribute("data-excerpt");if(!t)return;
  build();tip.textContent=t;tip.hidden=false;
  var r=el.getBoundingClientRect(),vw=document.documentElement.clientWidth;
  var w=tip.offsetWidth,h=tip.offsetHeight;
  var left=Math.min(Math.max(12,r.left+r.width/2-w/2),vw-w-12);
  var top=r.top-h-10;if(top<12)top=r.bottom+10;
  tip.style.left=left+"px";tip.style.top=top+"px";
}
function hideTip(){if(tip)tip.hidden=true}
document.addEventListener("pointerdown",function(e){
  var el=e.target.closest&&e.target.closest("[data-excerpt]");
  clearTimeout(tipTimer);
  if(!el){hideTip();return}
  tipTimer=setTimeout(function(){showTip(el);suppress=Date.now()+900},520);
});
["pointerup","pointercancel","pointermove","scroll"].forEach(function(ev){
  document.addEventListener(ev,function(){clearTimeout(tipTimer);if(tip&&!tip.hidden&&ev!=="pointermove"){setTimeout(hideTip,1600)}},{passive:true});
});
document.addEventListener("contextmenu",function(e){if(e.target.closest&&e.target.closest("[data-excerpt]"))e.preventDefault()});
document.addEventListener("click",function(e){
  var el=e.target.closest&&e.target.closest("[data-pop]");
  if(!el)return;
  if(Date.now()<suppress){suppress=0;return}
  e.preventDefault();openPop(el);
});
document.addEventListener("keydown",function(e){
  if(e.key==="Escape")closePop();
  if((e.key==="Enter"||e.key===" ")&&e.target.matches&&e.target.matches("[role=button][data-pop]")){e.preventDefault();openPop(e.target)}
});
window.GGPop={open:openPop,close:closePop};

/* ---------- reveal, rail, count-up ---------- */
function countUp(el){
  var to=parseFloat(el.getAttribute("data-to")),dec=+(el.getAttribute("data-dec")||0),pre=el.getAttribute("data-pre")||"",suf=el.getAttribute("data-suf")||"";
  var fmt=function(v){return pre+v.toLocaleString("en-US",{minimumFractionDigits:dec,maximumFractionDigits:dec})+suf};
  if(RM){el.textContent=fmt(to);return}
  var t0=null,dur=1200;
  function f(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/dur);p=1-Math.pow(1-p,3);el.textContent=fmt(to*p);if(p<1)requestAnimationFrame(f)}
  requestAnimationFrame(f);
}
window.GGCount=countUp;
function init(){
  var seen=new WeakSet();
  var io=new IntersectionObserver(function(es){es.forEach(function(en){
    if(en.isIntersecting&&!seen.has(en.target)){
      seen.add(en.target);en.target.classList.add("in");
      $$("[data-to]",en.target).forEach(countUp);
      if(en.target.hasAttribute("data-to"))countUp(en.target);
      if(en.target.classList.contains("convoy"))en.target.classList.add("go");
      io.unobserve(en.target);
    }})},{threshold:.18});
  $$(".rv,.reveal,.convoy").forEach(function(n){io.observe(n)});
  var steps=$$(".step"),links=$$(".rail a[data-step]");
  var io2=new IntersectionObserver(function(es){es.forEach(function(en){
    if(en.isIntersecting){links.forEach(function(a){a.classList.toggle("on",a.getAttribute("data-step")===en.target.id)})}})},{rootMargin:"-45% 0px -50% 0px"});
  steps.forEach(function(s){io2.observe(s)});
  /* segmented controls: radiogroup */
  $$("[role=radiogroup]").forEach(function(g){
    var bs=$$("[role=radio]",g);
    bs.forEach(function(b){b.addEventListener("click",function(){
      bs.forEach(function(o){o.setAttribute("aria-checked",o===b?"true":"false")});
      g.dispatchEvent(new CustomEvent("seg",{detail:b.getAttribute("data-v")}));
    })});
  });
  var fg=$("#floorSeg");
  if(fg)fg.addEventListener("seg",function(e){$("#floor").setAttribute("data-f",e.detail);$("#floorLbl").textContent=e.detail==="ice"?"Hockey: 85\u00d7200 ft League-approved synthetic ice":"Basketball: 94\u00d750 ft court on the same deck"});
  if($("#plan"))initBuilder();
  if(window.initPage)window.initPage();
}

/* ---------- trailer plan + truck-count builder ---------- */
var T={
  grand:{n:"Grandstand",ink:"#fff",fill:"#001D42",c:[3,3,8],pop:"pop-grand"},
  locker:{n:"Locker room",ink:"#001D42",fill:"#CE9C45",c:[2,2,2],pop:"pop-locker"},
  rest:{n:"Restroom",ink:"#fff",fill:"#4F6180",c:[2,2,4],pop:"pop-rest"},
  conc:{n:"Concession",ink:"#001D42",fill:"#F3DC8F",c:[1,1,2],pop:"pop-conc"},
  ops:{n:"Ops / box office",ink:"#001D42",fill:"#fff",c:[1,1,1],pop:"pop-ops"},
  power:{n:"Power van + generator",ink:"#fff",fill:"#2E5FA3",c:[2,2,3],pop:"pop-power"},
  video:{n:"Video board",ink:"#fff",fill:"#0F7C8C",c:[1,1,1],pop:"pop-video"},
  floor:{n:"Floor cargo van",ink:"#001D42",fill:"#9DB0CB",c:[2,2,2],pop:"pop-floorv"},
  gear:{n:"Rink / court gear van",ink:"#001D42",fill:"#C6D2E4",c:[1,1,1],pop:"pop-gear"}
};
var MODES={
  core:{trucks:"15",seats:"1,236",setup:"3 days",tear:"2 days",crew:"20 crew, open-air",cap:"Core build \u00b7 on blocks"},
  cover:{trucks:"18\u201320",seats:"1,236",setup:"8\u201311 days",tear:"5\u20137 days",crew:"with the weather cover",cap:"Core + weather cover (design need)"},
  full:{trucks:"24",seats:"3,296",setup:"Per due diligence",tear:"Per due diligence",crew:"vendor quote",cap:"Full bowl \u00b7 8 grandstands"}
};
var SVGNS="http://www.w3.org/2000/svg";
function el(n,a,p){var e=document.createElementNS(SVGNS,n);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
function initBuilder(){
  var svg=$("#plan"),X=[110,283,456,629],W=160;
  function trailer(type,x,y,w,h,label,sub,full,rot){
    var t=T[type],g=el("g",{"class":"tr"+(full?" full":""),role:"button",tabindex:full?"-1":"0","data-pop":"#"+t.pop,"data-pop-title":t.n,"data-excerpt":t.n+": tap for what it houses","aria-label":t.n+(sub?" "+sub:""),"data-t":type},svg);
    el("rect",{"class":"b",x:x,y:y,width:w,height:h,rx:10,fill:t.fill,stroke:"#001D42","stroke-width":3},g);
    var cx=x+w/2,cy=y+h/2;
    if(rot){
      var tx=el("text",{x:0,y:0,"text-anchor":"middle","dominant-baseline":"central",transform:"translate("+cx+" "+cy+") rotate(-90)",fill:t.ink},g);tx.textContent=label;tx.style.fill=t.ink;
    }else if(sub){
      var a=el("text",{x:cx,y:cy-8,"text-anchor":"middle"},g);a.textContent=label;a.style.fill=t.ink;
      var b=el("text",{x:cx,y:cy+16,"text-anchor":"middle"},g);b.textContent=sub;b.style.fill=t.ink;b.style.fontWeight="600";
    }else{
      var c=el("text",{x:cx,y:cy+7,"text-anchor":"middle"},g);c.textContent=label;c.style.fill=t.ink;
    }
    return g;
  }
  function ghost(x,y,w,h,label){
    var g=el("g",{"class":"ghost","aria-hidden":"true"},svg);
    el("rect",{x:x,y:y,width:w,height:h,rx:10,fill:"none",stroke:"#001D42","stroke-width":3,"stroke-dasharray":"9 8"},g);
    var t=el("text",{x:x+w/2,y:y+h/2+7,"text-anchor":"middle",fill:"#44546B"},g);t.textContent=label||"+ full bowl";t.style.fill="#44546B";t.style.fontWeight="700";
  }
  /* cover (drawn first so trailers sit above) */
  var cv=el("g",{"class":"cover","aria-hidden":"true"},svg);
  el("rect",{x:6,y:4,width:888,height:500,rx:36,fill:"#CE9C45","fill-opacity":.10,stroke:"#CE9C45","stroke-width":6,"stroke-dasharray":"18 12"},cv);
  /* floor */
  var fl=el("g",{"class":"tr",role:"button",tabindex:"0","data-pop":"#pop-floorplan","data-pop-title":"The floor rides as cargo","data-excerpt":"Hockey and basketball floor: tap for details","aria-label":"Playing floor, hockey and basketball","data-t":"floorplan"},svg);
  el("rect",{"class":"b",x:104,y:100,width:692,height:300,rx:12,fill:"#E9F2F9",stroke:"#001D42","stroke-width":3},fl);
  el("rect",{x:126,y:116,width:648,height:268,rx:96,fill:"#fff",stroke:"#001D42","stroke-width":3},fl);
  el("line",{x1:450,y1:116,x2:450,y2:384,stroke:"#B7474F","stroke-width":3},fl);
  el("rect",{x:300,y:166,width:300,height:168,fill:"none",stroke:"#CE9C45","stroke-width":4,"stroke-dasharray":"12 8"},fl);
  var f1=el("text",{x:450,y:224,"text-anchor":"middle"},fl);f1.textContent="Hockey 85\u00d7200 ft";f1.style.fill="#001D42";
  var f2=el("text",{x:450,y:262,"text-anchor":"middle"},fl);f2.textContent="Basketball 94\u00d750 ft";f2.style.fill="#8A5F10";
  var f3=el("text",{x:450,y:300,"text-anchor":"middle"},fl);f3.textContent="League-approved synthetic ice";f3.style.fill="#44546B";f3.style.fontWeight="600";
  /* benches: north long side, split by the center red line; penalty boxes: south long side, each on its own team's side of the line */
  el("rect",{x:326,y:119,width:114,height:30,rx:6,fill:"#C6D2E4",stroke:"#001D42","stroke-width":3},fl);
  el("rect",{x:460,y:119,width:114,height:30,rx:6,fill:"#C6D2E4",stroke:"#001D42","stroke-width":3},fl);
  el("rect",{x:445,y:116,width:10,height:48,rx:3,fill:"#001D42"},fl);
  el("rect",{x:352,y:352,width:72,height:28,rx:6,fill:"#F6E3E4",stroke:"#B7474F","stroke-width":3},fl);
  el("rect",{x:476,y:352,width:72,height:28,rx:6,fill:"#F6E3E4",stroke:"#B7474F","stroke-width":3},fl);
  /* covered tunnels: one lane per team, locker room trailer to its own bench (drawn under the locker trailers) */
  function tunnel(d){
    var g=el("g",{"class":"tunnel","aria-hidden":"true","pointer-events":"none"},svg);
    el("path",{d:d,fill:"none",stroke:"#001D42","stroke-width":13,"stroke-linejoin":"round"},g);
    el("path",{d:d,fill:"none",stroke:"#CE9C45","stroke-width":9,"stroke-linejoin":"round"},g);
    el("path",{d:d,fill:"none",stroke:"#001D42","stroke-width":9,"stroke-linejoin":"round","stroke-dasharray":"3 9","stroke-opacity":.4},g);
  }
  tunnel("M56 130 V91 H514 V120");
  tunnel("M70 342 H111 V107 H386 V120");
  /* grandstands */
  var coreN=[1,2],coreS=[1];
  [0,1,2,3].forEach(function(i){
    var isCoreN=coreN.indexOf(i)>=0,isCoreS=coreS.indexOf(i)>=0;
    if(isCoreN){
      var gs=trailer("grand",X[i],12,W,72,"Grandstand","412 seats"),tm=i===1?"Home":"Away";
      el("rect",{x:X[i]+38,y:-12,width:84,height:30,rx:15,fill:"#CE9C45",stroke:"#001D42","stroke-width":3},gs);
      var tt=el("text",{x:X[i]+80,y:4,"text-anchor":"middle","dominant-baseline":"central"},gs);tt.textContent=tm;tt.style.fill="#001D42";
    }
    else{ghost(X[i],12,W,72);trailer("grand",X[i],12,W,72,"Grandstand","412 seats",true)}
    if(isCoreS)trailer("grand",X[i],410,W,72,"Grandstand","412 seats");
    else{ghost(X[i],410,W,72);trailer("grand",X[i],410,W,72,"Grandstand","412 seats",true)}
  });
  /* end walls */
  trailer("locker",20,100,72,115,"",null,false,true);
  trailer("locker",20,285,72,115,"",null,false,true);
  var g1=el("text",{x:56,y:256,"text-anchor":"middle"},svg);g1.textContent="Gate";g1.style.fill="#44546B";g1.style.fontWeight="700";
  trailer("power",808,100,72,115,"Power",null,false,true);
  trailer("video",808,285,72,115,"Video",null,false,true);
  var g2=el("text",{x:844,y:256,"text-anchor":"middle"},svg);g2.textContent="Gate";g2.style.fill="#44546B";g2.style.fontWeight="700";
  /* support ring */
  var lab=el("text",{x:110,y:560,fill:"#44546B"},svg);lab.textContent="SUPPORT RING";lab.style.fill="#44546B";lab.style.fontWeight="800";lab.style.fontSize="20px";
  trailer("rest",X[0],586,W,64,"Restroom");trailer("rest",X[1],586,W,64,"Restroom");trailer("conc",X[2],586,W,64,"Concession");trailer("ops",X[3],586,W,64,"Box office");
  ghost(X[0],662,W,64);ghost(X[1],662,W,64);ghost(X[2],662,W,64);ghost(X[3],662,W,64);
  trailer("rest",X[0],662,W,64,"Restroom",null,true);trailer("rest",X[1],662,W,64,"Restroom",null,true);trailer("conc",X[2],662,W,64,"Concession",null,true);trailer("power",X[3],662,W,64,"Generator 2",null,true);
  var lab2=el("text",{x:110,y:760,fill:"#44546B"},svg);lab2.textContent="FLOOR CARGO + POWER";lab2.style.fill="#44546B";lab2.style.fontWeight="800";lab2.style.fontSize="20px";
  trailer("floor",X[0],772,W,64,"Ice panels");trailer("floor",X[1],772,W,64,"Deck panels");trailer("gear",X[2],772,W,64,"Gear van");trailer("power",X[3],772,W,64,"Generator");
  /* cover tag (shown in cover mode) */
  var ct=el("g",{"class":"tr covertag",role:"button",tabindex:"0","data-pop":"#pop-cover","data-pop-title":"Weather cover: a design need","data-excerpt":"Weather cover: +3\u20135 trucks, a design need","aria-label":"Weather cover, design need","data-t":"cover"},svg);
  el("rect",{"class":"b",x:380,y:506,width:400,height:66,rx:33,fill:"#CE9C45",stroke:"#001D42","stroke-width":3},ct);
  var ctt=el("text",{x:580,y:546,"text-anchor":"middle"},ct);ctt.textContent="Weather cover \u00b7 +3\u20135 trucks";ctt.style.fill="#001D42";
  svg.setAttribute("viewBox","0 -24 900 874");
  svg.setAttribute("data-mode","core");

  var seg=$("#modeSeg"),chips=$("#chips");
  var kT=$("#kTrucks"),kS=$("#kSeats"),kU=$("#kSetup"),kD=$("#kTear"),kUs=$("#kSetupS"),cap=$("#modeCap");
  function renderChips(mode){
    var idx=mode==="full"?2:0;chips.innerHTML="";
    Object.keys(T).forEach(function(k){
      var t=T[k],b=document.createElement("button");b.type="button";b.className="chip";
      b.setAttribute("data-pop","#"+t.pop);b.setAttribute("data-pop-title",t.n);b.setAttribute("data-excerpt",t.n+": tap for what it houses");
      b.innerHTML='<span class="dot" style="background:'+t.fill+';border:2px solid #001D42"></span><b>\u00d7'+t.c[idx]+'</b> '+t.n;
      chips.appendChild(b);
    });
    if(mode==="cover"){
      var b=document.createElement("button");b.type="button";b.className="chip";b.setAttribute("data-pop","#pop-cover");b.setAttribute("data-pop-title","Weather cover: a design need");
      b.innerHTML='<span class="dot" style="background:repeating-linear-gradient(45deg,#CE9C45 0 4px,#fff 4px 8px);border:2px solid #001D42"></span><b>+3\u20135</b> Weather cover';chips.appendChild(b);
    }
  }
  function setMode(m){
    svg.setAttribute("data-mode",m);var d=MODES[m];
    kT.textContent=d.trucks;kS.textContent=d.seats;kU.textContent=d.setup;kD.textContent=d.tear;kUs.textContent=d.crew;cap.textContent=d.cap;
    kU.style.fontSize=kD.style.fontSize=(m==="full")?"22px":"";
    $$(".tr.full",svg).forEach(function(g){g.setAttribute("tabindex",m==="full"?"0":"-1")});
    renderChips(m);
  }
  seg.addEventListener("seg",function(e){setMode(e.detail)});
  setMode("core");
  document.addEventListener("ggpop:open",function(e){
    $$(".tr.sel",svg).forEach(function(g){g.classList.remove("sel")});
    if(svg.contains(e.detail.el))e.detail.el.classList.add("sel");
  });
  window.GGSetMode=setMode;
}

if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
