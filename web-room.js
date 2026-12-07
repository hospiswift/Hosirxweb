/* Hosirx website consultation room (SIMULATION). Same API as the app's hs-room.js:
   HS_ROOM.open({id, role:"patient"|"host", mode:"Video"|"Voice"|"Chat", name}) and HS_ROOM.close().
   The other person is simulated. Your own camera and microphone are real (if you allow them). */
(function(){
var css='.wr{position:fixed;inset:0;z-index:200;background:#0C1A15;color:#fff;display:flex;flex-direction:column;font-family:Figtree,system-ui,sans-serif}'+
'.wr-top{display:flex;justify-content:space-between;align-items:center;padding:14px 18px;font-size:14px;font-weight:700}'+
'.wr-sim{background:#7C2D12;color:#FED7AA;padding:4px 10px;border-radius:99px;font-size:12px}'+
'.wr-stage{flex:1;position:relative;display:flex;align-items:center;justify-content:center;min-height:0;padding:10px}'+
'.wr-remote{width:100%;max-width:880px;height:100%;max-height:560px;border-radius:22px;background:radial-gradient(circle at 50% 35%,#1d4a3a,#0e2a21 70%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;position:relative;overflow:hidden}'+
'.wr-av{width:110px;height:110px;border-radius:50%;background:#0B7A55;display:grid;place-items:center;font-size:38px;font-weight:800;box-shadow:0 0 0 0 rgba(74,222,155,.5)}'+
'.talk .wr-av{animation:wrp 1.2s infinite}@keyframes wrp{70%{box-shadow:0 0 0 22px rgba(74,222,155,0)}100%{box-shadow:0 0 0 0 rgba(74,222,155,0)}}'+
'.wr-name{font-size:20px;font-weight:800}.wr-sub{font-size:13px;color:#b9d9cc}'+
'.wr-wave{display:flex;gap:5px;height:30px;align-items:center}.wr-wave i{width:5px;height:6px;background:#4ADE9B;border-radius:3px}'+
'.talk .wr-wave i{animation:wrw .8s infinite ease-in-out}.wr-wave i:nth-child(2){animation-delay:.1s}.wr-wave i:nth-child(3){animation-delay:.2s}.wr-wave i:nth-child(4){animation-delay:.3s}.wr-wave i:nth-child(5){animation-delay:.4s}'+
'@keyframes wrw{50%{height:28px}}'+
'.wr-me{position:absolute;right:22px;bottom:22px;width:150px;height:110px;object-fit:cover;border-radius:14px;background:#000;transform:scaleX(-1);border:2px solid rgba(255,255,255,.4)}'+
'.wr-lvl{position:absolute;left:22px;bottom:22px;width:120px;height:8px;border-radius:9px;background:rgba(255,255,255,.2);overflow:hidden}.wr-lvl i{display:block;height:100%;width:0;background:#4ADE9B}'+
'.wr-chat{width:100%;max-width:640px;height:100%;display:flex;flex-direction:column;gap:10px}'+
'.wr-msgs{flex:1;background:#fff;border-radius:16px;padding:12px;overflow:auto;display:flex;flex-direction:column;gap:8px;color:#10231C}'+
'.wr-b{max-width:80%;padding:9px 13px;border-radius:14px;font-size:15px}.wr-b.d{background:#E3F4EC;align-self:flex-start}.wr-b.u{background:#0B7A55;color:#fff;align-self:flex-end}'+
'.wr-in{display:flex;gap:8px}.wr-in input{flex:1;padding:13px;border-radius:12px;border:0;font:inherit}'+
'.wr-ctl{display:flex;justify-content:center;gap:12px;padding:14px;flex-wrap:wrap}'+
'.wr-ctl button,.wr-in button{padding:13px 20px;border-radius:99px;font:inherit;font-weight:700;border:0;cursor:pointer;background:rgba(255,255,255,.14);color:#fff}'+
'.wr-ctl button.off{background:#fff;color:#10231C}.wr-ctl .end,.wr-end{background:#D32F2F!important;color:#fff!important}'+
'.wr-note{text-align:center;font-size:12px;color:#9fbfb2;padding:0 14px 14px}'+
'.wr-done{margin:auto;text-align:center;padding:24px}.wr-done h2{margin-bottom:8px}.wr-done button{margin-top:18px;padding:13px 26px;border-radius:12px;border:0;font:inherit;font-weight:700;background:#0B7A55;color:#fff;cursor:pointer}'+
'@media(max-width:600px){.wr-me{width:100px;height:76px;right:14px;bottom:14px}}';
var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
var ov=null,stream=null,tm=null,tk=null,ac=null,raf=0,t0=0;
var REPLIES=["Thanks for sharing that. How long has this been going on?","I see. Are you taking any medication for it right now?","That helps. Any allergies I should know about?","Okay. I will note that and suggest the next steps."];
function ini(n){return String(n||"?").replace(/^(Dr\.?|Pharm\.?)\s*/i,"").split(/\s+/).map(function(w){return w[0]||""}).join("").slice(0,2).toUpperCase()||"?"}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function fmt(s){return ("0"+Math.floor(s/60)).slice(-2)+":"+("0"+s%60).slice(-2)}
function stop(){clearInterval(tm);clearInterval(tk);cancelAnimationFrame(raf);if(stream)stream.getTracks().forEach(function(t){t.stop()});stream=null;try{if(ac)ac.close()}catch(e){}ac=null}
function close(){stop();if(ov&&ov.parentNode)ov.parentNode.removeChild(ov);ov=null}
function open(o){
  close();o=o||{};
  var mode=o.mode==="Voice"?"voice":o.mode==="Chat"?"chat":"video",host=o.role==="host",who=o.name||"Consultation";
  var other=host?"Patient":"Doctor";
  ov=document.createElement("div");ov.className="wr";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-label","Consultation room");
  var stage=mode==="chat"
   ?'<div class="wr-chat"><div class="wr-msgs" id="wrm" aria-live="polite"></div><div class="wr-in"><input id="wri" placeholder="Type a message" aria-label="Message"><button id="wrs">Send</button></div></div>'
   :'<div class="wr-remote" id="wrr"><div class="wr-av">'+esc(ini(who))+'</div><div class="wr-name">'+esc(who)+'</div><div class="wr-sub" id="wrsub">'+(mode==="video"?"Simulated video":"Voice call")+'</div><div class="wr-wave"><i></i><i></i><i></i><i></i><i></i></div>'+(mode==="video"?'<video class="wr-me" id="wrv" autoplay muted playsinline></video>':'')+'<div class="wr-lvl" title="Your microphone level"><i id="wrl"></i></div></div>';
  ov.innerHTML='<div class="wr-top"><span class="wr-sim">Simulation</span><span id="wrst">Connecting…</span><span id="wrt">00:00</span></div><div class="wr-stage">'+stage+'</div>'+
   '<div class="wr-ctl">'+(mode==="chat"?"":'<button id="wrmu">Mute</button>')+(mode==="video"?'<button id="wrcm">Camera off</button>':"")+'<button class="end" id="wren">'+(mode==="chat"?"End chat":"End call")+'</button></div>'+
   '<div class="wr-note">The '+other.toLowerCase()+' is simulated. Your camera and microphone are real and stay on this device.</div>';
  document.body.appendChild(ov);
  var q=function(s){return ov.querySelector(s)};
  var connect=function(){t0=Date.now();q("#wrst").textContent="Connected";tm=setInterval(function(){q("#wrt").textContent=fmt(Math.floor((Date.now()-t0)/1000))},1000)};
  if(mode!=="chat"&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia){
    navigator.mediaDevices.getUserMedia({video:mode==="video",audio:true}).then(function(s){
      stream=s;var v=q("#wrv");if(v)v.srcObject=s;
      try{ac=new (window.AudioContext||window.webkitAudioContext)();var a=ac.createAnalyser();a.fftSize=256;ac.createMediaStreamSource(s).connect(a);var d=new Uint8Array(a.frequencyBinCount);
        (function L(){a.getByteFrequencyData(d);var m=0;for(var i=0;i<d.length;i++)m+=d[i];var l=q("#wrl");if(l)l.style.width=Math.min(100,m/d.length*2.2)+"%";raf=requestAnimationFrame(L)})()}catch(e){}
    }).catch(function(){var s=q("#wrsub");if(s)s.textContent="Allow microphone"+(mode==="video"?" and camera":"")+" to be heard"});
  }
  setTimeout(function(){if(!ov)return;connect();
    if(mode==="chat"){add("d","Hello, this is "+who+". How can I help you today?")}
    else{var r=q("#wrr");tk=setInterval(function(){r.classList.toggle("talk",Math.random()>.45)},2200);r.classList.add("talk")}
  },2200);
  var n=0;
  function add(c,t){var m=q("#wrm");if(!m)return;var b=document.createElement("div");b.className="wr-b "+c;b.textContent=t;m.appendChild(b);m.scrollTop=99999}
  function send(){var i=q("#wri"),v=i.value.trim();if(!v)return;add("u",v);i.value="";setTimeout(function(){add("d",REPLIES[n++%REPLIES.length])},1200)}
  if(mode==="chat"){q("#wrs").onclick=send;q("#wri").onkeydown=function(e){if(e.key==="Enter")send()}}
  var mu=q("#wrmu");if(mu)mu.onclick=function(){var on=this.classList.toggle("off");if(stream)stream.getAudioTracks().forEach(function(t){t.enabled=!on});this.textContent=on?"Unmute":"Mute"};
  var cm=q("#wrcm");if(cm)cm.onclick=function(){var on=this.classList.toggle("off");if(stream)stream.getVideoTracks().forEach(function(t){t.enabled=!on});this.textContent=on?"Camera on":"Camera off"};
  q("#wren").onclick=function(){
    var secs=t0?Math.floor((Date.now()-t0)/1000):0;stop();
    ov.innerHTML='<div class="wr-done"><h2>'+(mode==="chat"?"Chat ended":"Call ended")+'</h2><div class="wr-sub">Duration '+fmt(secs)+'</div><button id="wrx">Close</button></div>';
    ov.querySelector("#wrx").onclick=close;
  };
}
window.HS_ROOM={open:open,close:close,sim:true};
})();
