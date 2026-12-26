(function(){
var SALT="qudurat-quiz-v1",IT=100000,KEY="qz_code",OWNER_KEY="qz_owner",DAYS=0;
var d=document,root=d.documentElement;
root.classList.add("qz-lock");
var st=d.createElement("style");
st.textContent="html.qz-lock body>*:not(#qz-gate){display:none!important}"+
"html.qz-lock body{background:#f4efec}"+
"body,body *:not(input){-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important}"+
"#qz-gate{max-width:420px;margin:12vh auto 0;background:#fff;border-radius:16px;padding:28px 20px;text-align:center;direction:rtl;font-family:'Segoe UI',Tahoma,Arial,sans-serif;box-shadow:0 1px 4px rgba(0,0,0,.08)}"+
"#qz-gate h1{font-size:22px;margin-bottom:8px}#qz-gate p{color:#585254;font-size:14px;margin-bottom:14px}"+
"#qz-gate input{width:100%;font-size:22px;padding:12px;border:1px solid #eae9ea;border-radius:8px;text-align:center;direction:ltr;letter-spacing:2px;text-transform:uppercase;-webkit-user-select:text;user-select:text}"+
"#qz-gate button{margin-top:12px;width:100%;font-size:18px;font-weight:700;padding:12px;border:0;border-radius:8px;background:#73a89a;color:#fff;cursor:pointer;font-family:inherit}"+
"#qz-err{color:#ed313e;font-size:14px;min-height:20px;margin-top:10px}";
d.head.appendChild(st);
["contextmenu","copy","cut","selectstart","dragstart"].forEach(function(ev){
 d.addEventListener(ev,function(e){var t=e.target;if(t&&t.tagName==="INPUT")return;e.preventDefault();});
});
function norm(c){return String(c||"").toUpperCase().replace(/[^A-Z0-9]/g,"");}
function hex(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return("0"+x.toString(16)).slice(-2)}).join("");}
async function hashCode(c){
 var k=await crypto.subtle.importKey("raw",new TextEncoder().encode(c),"PBKDF2",false,["deriveBits"]);
 var b=await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:new TextEncoder().encode(SALT),iterations:IT},k,256);
 return hex(b);
}
function today(){var n=new Date();return n.getFullYear()+"-"+("0"+(n.getMonth()+1)).slice(-2)+"-"+("0"+n.getDate()).slice(-2);}
async function loadList(){
 var base=(d.currentScript&&d.currentScript.src)||location.href;
 var r=await fetch(new URL("codes.js",base).href+"?t="+Date.now(),{cache:"no-store"});
 if(!r.ok)throw new Error("x");
 var txt=await r.text(),map={};
 txt.split("\n").forEach(function(line){
  line=line.split("//")[0];
  var m=line.match(/"([0-9a-f]{64})(?:\|(\d{4}-\d{2}-\d{2}))?"/);
  if(m)map[m[1]]=m[2]||"9999-12-31";
 });
 return map;
}
async function check(code){
 var map=await loadList();
 var h=await hashCode(norm(code));
 if(!(h in map))return "bad";
 if(today()>map[h])return "expired";
 return "ok";
}
function unlock(){root.classList.remove("qz-lock");var g=d.getElementById("qz-gate");if(g)g.remove();if(location.hash){setTimeout(function(){try{var t=d.getElementById(location.hash.slice(1));if(t)t.scrollIntoView();}catch(e){}},50);}}
function showGate(msg){
 function build(){
  if(d.getElementById("qz-gate"))return;
  var g=d.createElement("div");g.id="qz-gate";
  g.innerHTML='<h1>اختبارات القدرات</h1><p>اكتب رمز الدخول الخاص بك</p><input id="qz-in" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXXX-XXXXX"><button id="qz-go" type="button">دخول</button><div id="qz-err"></div>';
  d.body.appendChild(g);
  var inp=g.querySelector("#qz-in"),err=g.querySelector("#qz-err"),btn=g.querySelector("#qz-go");
  if(msg)err.textContent=msg;
  async function go(){
   var v=inp.value;if(!norm(v))return;
   btn.disabled=true;err.textContent="";
   try{
    var s=await check(v);
    if(s==="ok"){try{sessionStorage.setItem(KEY,norm(v));}catch(e){}unlock();}
    else{err.textContent=s==="expired"?"انتهت صلاحية هذا الرمز":"الرمز غير صحيح";}
   }catch(e){err.textContent="تعذر التحقق، تأكد من الاتصال بالإنترنت وحاول مرة أخرى";}
   btn.disabled=false;
  }
  btn.addEventListener("click",go);
  inp.addEventListener("keydown",function(e){if(e.key==="Enter")go();});
 }
 if(d.body)build();else d.addEventListener("DOMContentLoaded",build);
}
(async function(){
 try{localStorage.removeItem(KEY);}catch(e){}
 var ownerParam=null;
 try{ownerParam=new URLSearchParams(location.search).get("owner");}catch(e){}
 if(ownerParam){
  try{
   var os=await check(ownerParam);
   if(os==="ok"){
    try{localStorage.setItem(OWNER_KEY,norm(ownerParam));sessionStorage.setItem(KEY,norm(ownerParam));}catch(e){}
    try{var u=new URL(location.href);u.searchParams.delete("owner");history.replaceState(null,"",u.href);}catch(e){}
    if(d.body)unlock();else d.addEventListener("DOMContentLoaded",unlock);
   }else{showGate("رابط الدخول غير صالح");}
  }catch(e){showGate("تعذر التحقق، تأكد من الاتصال بالإنترنت وحاول مرة أخرى");}
  return;
 }
 var c=null;try{c=sessionStorage.getItem(KEY)||localStorage.getItem(OWNER_KEY);}catch(e){}
 if(!c){showGate();return;}
 try{
  var s=await check(c);
  if(s==="ok"){
   var f=function(){unlock();};
   if(d.body)f();else d.addEventListener("DOMContentLoaded",f);
  }else{try{sessionStorage.removeItem(KEY);localStorage.removeItem(OWNER_KEY);}catch(e){}showGate(s==="expired"?"انتهت صلاحية رمزك":"هذا الرمز لم يعد صالحاً");}
 }catch(e){showGate("تعذر التحقق، تأكد من الاتصال بالإنترنت وحاول مرة أخرى");}
})();
})();

/* ===== تنسيق المنصة الكمية: مربعات حمراء ===== */
(function(){
var css=[
"body{background:#fdf6f2!important;color:#2b1416!important}",
".hero{background:linear-gradient(135deg,#7f1d1d 0%,#b91c1c 48%,#dc2626 78%,#f59e0b 130%)!important}",
".hero h1{color:#fff!important;text-align:center}",
".hero .by{color:#991b1b!important;border-color:#fbbf24!important}",
".logo svg{stroke:#b91c1c!important}",
".card.a{background:linear-gradient(135deg,#991b1b,#dc2626)!important}",
".card.b{background:linear-gradient(135deg,#7f1d1d,#b45309)!important}",
".card.a .go{color:#991b1b!important}.card.b .go{color:#92400e!important}",
".step{border-top-color:#dc2626!important}",
".foot{color:#991b1b!important}",
".wrap{max-width:820px!important;background:transparent!important;box-shadow:none!important;padding:18px 14px 34px!important}",
"h1{color:#7f1d1d!important;font-size:28px!important;font-weight:900!important;text-align:center}",
".sub{text-align:center;color:#6b4a4d!important;font-size:15px!important}",
"h2{background:linear-gradient(90deg,#7f1d1d,#b91c1c)!important;color:#fff!important;border-right:6px solid #f59e0b!important;border-radius:12px!important;padding:9px 16px!important;margin:26px 0 12px!important;font-size:18px!important;box-shadow:0 6px 16px rgba(153,27,27,.25)}",
".grid{gap:10px!important}",
".sec-btn{aspect-ratio:1/1;min-height:64px!important;background:linear-gradient(145deg,#dc2626,#991b1c)!important;color:#fff!important;border:3px solid #7f1d1d!important;border-radius:16px!important;font-size:22px!important;font-weight:900!important;box-shadow:0 7px 16px rgba(185,28,28,.32),inset 0 2px 0 rgba(255,255,255,.35)!important;transition:transform .15s,box-shadow .15s;text-decoration:none;display:flex;align-items:center;justify-content:center}",
".sec-btn:hover{transform:translateY(-4px) scale(1.04);box-shadow:0 12px 22px rgba(185,28,28,.42)!important;border-color:#f59e0b!important}",
".card{background:#fff!important;border:2px solid #fecaca!important;border-radius:20px!important;box-shadow:0 8px 22px rgba(153,27,27,.12)!important;margin-bottom:14px!important;overflow:hidden}",
".card .main{display:flex;align-items:center;gap:14px;padding:18px;text-decoration:none;color:#2b1416}",
".card .t{font-size:20px;font-weight:900;color:#7f1d1d}",
".card .d{color:#6b4a4d;font-size:14px;margin-top:3px}",
".card .ico{width:58px;height:58px;flex:0 0 58px;border-radius:16px;background:linear-gradient(145deg,#dc2626,#991b1b);display:flex;align-items:center;justify-content:center;font-size:28px;box-shadow:0 6px 14px rgba(185,28,28,.35)}",
".card .go{margin-right:auto;font-size:30px;color:#dc2626;font-weight:900}",
".card .pdf{display:block;padding:11px 18px;background:#fef2f2;color:#991b1b;font-weight:800;text-decoration:none;border-top:1px dashed #fca5a5}",
".q{background:#fff;border:2px solid #fecaca;border-top:6px solid #dc2626!important;border-radius:18px;padding:16px!important;margin-top:18px!important;box-shadow:0 7px 18px rgba(153,27,27,.10)}",
".qhead span:first-child{background:#991b1b;color:#fff;border-radius:999px;padding:3px 14px}",
".q img{border:1px solid #fecaca!important;border-radius:12px!important}",
".opt{min-height:54px!important;border:2px solid #fca5a5!important;border-radius:14px!important;background:#fff7f7!important;color:#7f1d1d!important;font-size:22px!important}",
".opt.sel{background:#dc2626!important;border-color:#7f1d1d!important;color:#fff!important;box-shadow:0 6px 14px rgba(185,28,28,.35)}",
".opt.ans{background:#fef2f2!important;border:4px solid #dc2626!important;color:#991b1b!important;box-shadow:0 0 0 3px #fecaca,0 8px 18px rgba(185,28,28,.30)!important;opacity:1!important}",
".opt.ans:after{content:' ✓'}",
".opt.miss{background:#374151!important;border-color:#111827!important;color:#fff!important;opacity:1!important}",
".opt.miss:after{content:' ✗'}",
".mark.ok{color:#b91c1c!important}.mark.bad{color:#374151!important}",
".score{border-radius:18px!important;padding:18px!important;text-align:center;margin:16px 0!important;border:3px solid #dc2626!important;background:#fef2f2!important}",
".score .v{font-size:32px;font-weight:900;color:#991b1b}",
".btn.primary{background:linear-gradient(135deg,#b91c1c,#dc2626)!important;color:#fff!important;border-radius:14px!important;box-shadow:0 8px 18px rgba(185,28,28,.35)}",
".btn.ghost{background:#fff!important;color:#991b1b!important;border:2px solid #fca5a5!important;border-radius:14px!important}",
".back a{color:#b91c1c!important;font-weight:800}",
"#qz-gate{border-top:8px solid #dc2626!important;border-radius:20px!important;box-shadow:0 14px 34px rgba(153,27,27,.22)!important}",
"#qz-gate button{background:linear-gradient(135deg,#b91c1c,#dc2626)!important;border-radius:12px!important}",
"#qz-topbar{background:linear-gradient(90deg,#7f1d1d,#b91c1c 60%,#92400e);color:#fff;text-align:center;font-weight:900;font-size:16px;padding:11px 12px;border-bottom:4px solid #f59e0b;box-shadow:0 4px 14px rgba(153,27,27,.3)}",
"#qz-end{margin:24px 0 6px;background:linear-gradient(90deg,#7f1d1d,#b91c1c);color:#fff;border-radius:14px;border-right:6px solid #f59e0b;padding:13px 16px;text-align:center;font-weight:900;box-shadow:0 7px 16px rgba(153,27,27,.28)}"
].join("\n");
var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
function decorate(){
 if(document.querySelector(".hero")||document.getElementById("qz-topbar"))return;
 var bar=document.createElement("div");bar.id="qz-topbar";
 bar.textContent="منصة القدرات — القسم الكمي — إعداد وتجميع د.أشرف جمال، مدرب الكمي";
 document.body.insertBefore(bar,document.body.firstChild);
}
function endBanner(){
 var app=document.getElementById("app");
 if(!app||!app.querySelector(".q")||document.getElementById("qz-end"))return;
 var h=app.querySelector("h1");var end=document.createElement("div");end.id="qz-end";
 end.textContent="انتهى "+(h?h.textContent:"القسم")+" — بالتوفيق";
 app.appendChild(end);
}
function init(){decorate();endBanner();
 var app=document.getElementById("app");
 if(app)new MutationObserver(function(){endBanner();}).observe(app,{childList:true});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
