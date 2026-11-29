// app.js: the main flow (welcome, scan, confirm yes/no), taps and keyboard
async function begin(){
  var vs=await waitVoices();
  useHi=!vs.length||vs.some(function(v){return/^hi/i.test(v.lang)});
  dbg('voices: '+vs.length+', hindi voice: '+vs.some(function(v){return/^hi/i.test(v.lang)}));
  if(!useHi){await speak(MSG.en.nohi)}
  if(!SR){touch=true;await speak(M('unsupported'));st='idle';setBtn('idle','Tap to scan');return}
  return idle(M('welcome'));
}

async function idle(prompt){
  var my=++token;st='idle';stopCam();
  if(prompt){setBtn('idle','Tap to scan');await speak(prompt);if(my!==token)return}
  var miss=0;
  while(my===token&&miss<3){
    setBtn('listen','Listening');
    var r=await listenOnce('hi-IN');
    if(my!==token)return;
    if(micDenied(r)){touch=true;setBtn('idle','Tap to scan');await speak(M('micdenied'));return}
    var it=r.conf>0&&r.conf<.6?null:pick(r.alts);
    if(it&&it.scan)return startScan();
    if(it&&it.help){await speak(M('help'));continue}
    miss++;
  }
  if(my===token){setBtn('idle','Tap to scan');await speak(M('tapscan'))}
}

function amtSay(am,digits){
  var a=amtParts(am);
  if(!a)return'';
  var r=digits?String(a.r).split('').join(', '):String(a.r);
  return r+' '+M('rupees')+(a.p?' '+a.p+' '+M('paise'):'');
}

function buildDetails(p,digits){
  var who=p.pn||p.pa.replace('@',' at ').split('').join(' ');
  var s=M('belongs').replace('{n}',who)+' ';
  var a=amtSay(p.am,digits);
  s+=a?M('amount').replace('{a}',a):M('noamt');
  return s;
}

async function confirmFlow(data){
  var my=++token;st='confirm';
  var p=parseUpi(data);
  if(!p.valid){st='idle';setBtn('idle','Tap to scan');await speak(M('notupi'));return}
  lastP=p;
  setBtn('listen','Say yes or no');
  await speak(buildDetails(p,false)+' '+M('askyn'));
  var fails=0;
  while(my===token){
    setBtn('listen','Say yes or no');
    var it=await getAnswer(fails);
    if(my!==token)return;
    if(it&&it.denied){await speak(M('touch'));continue}
    if(!it||(it.yes&&it.no)){
      fails++;
      if(fails>=(touch?5:3)){st='idle';setBtn('idle','Tap to scan');await speak(M('safe'));return}
      if(fails===2&&!touch){touch=true;await speak(M('nocatch')+' '+M('touch'))}
      else await speak(M('nocatch'));
      continue;
    }
    if(it.stop){st='idle';setBtn('idle','Tap to scan');await speak(M('stopped'));return}
    if(it.scan)return startScan();
    if(it.repeat){await speak(buildDetails(p,true)+' '+M('askyn'));continue}
    if(it.help){await speak(M('help')+' '+M('askyn'));continue}
    if(it.yes){beep(660,150);openLink=data;st='open';setBtn('idle','Tap to open UPI app');await speak(M('openapp'));return}
    if(it.no){return idle(M('cancelled'))}
  }
}

function onTap(){
  if(!started){started=true;initAudio();begin();return}
  if(st==='scan'){token++;stopCam();st='idle';setBtn('idle','Tap to scan');speak(M('stopped'));return}
  if(st==='confirm'){if(touch&&tapResolve)tapResolve('yes');return}
  if(st==='open'){
    var l=openLink;st='idle';setBtn('idle','Tap to scan');
    if(/^upi:\/\/pay\?/i.test(l))location.href=l;
    return;
  }
  stopListen();startScan();
}
var pt=null,longFired=false;
mic.addEventListener('pointerdown',function(){
  longFired=false;clearTimeout(pt);
  pt=setTimeout(function(){if(st==='confirm'&&touch&&tapResolve){longFired=true;tapResolve('no')}},600);
});
mic.addEventListener('pointerup',function(){clearTimeout(pt);if(longFired){longFired=false;return}onTap()});
mic.addEventListener('pointercancel',function(){clearTimeout(pt)});
mic.addEventListener('keydown',function(e){if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)onTap()}});
if(synth){try{synth.getVoices();synth.onvoiceschanged=function(){}}catch(e){}}

// Test mode: open this page with ?qr=1 on the laptop to show a big, clean test QR for the phone to scan.
if(/[?&]qr=1/.test(location.search)){
  var tq=document.createElement('script');
  tq.src='https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';
  tq.onload=function(){
    document.body.innerHTML='<div style="padding:24px;text-align:center;background:#fff;color:#000;min-height:100vh"><p style="font:700 20px system-ui">Test QR for DhvaniSync. Keep brightness high.</p><div id="tq" style="display:inline-block;padding:24px;background:#fff"></div></div>';
    var z=Math.floor(Math.min(innerWidth,innerHeight)*.7);
    new QRCode(document.getElementById('tq'),{text:'upi://pay?pa=test@upi&pn=Ramesh%20Kirana%20Store&am=150',width:z,height:z,colorDark:'#000000',colorLight:'#ffffff',correctLevel:QRCode.CorrectLevel.M});
  };
  tq.onerror=function(){show('Test QR library did not load. Check the internet.')};
  document.head.appendChild(tq);
}
