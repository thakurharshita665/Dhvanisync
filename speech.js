// speech.js: messages (Hindi and English), spoken replies, listening, and yes/no understanding
var YES=['haan','han','ha','haanji','yes','yeah','yep','ok','okay','theek','sahi','हाँ','हां','हा','ठीक','सही','यस','ओके'];
var NO=['nahi','nahin','nai','na','no','nope','cancel','ruko','नहीं','नही','ना','नो','रुको','कैंसल','रद्द'];
var SCAN=['scan','skan','स्कैन','स्केन'];
var REP=['repeat','रिपीट','दोहराओ','दोहराइए','दोहराइये','phir','फिर'];
var STOP=['stop','band','बंद','स्टॉप'];
var HELP=['help','madad','मदद','हेल्प'];
function intent(text){
  var tk=(text||'').toLowerCase().split(/[^\p{L}\p{M}]+/u).filter(Boolean);
  var has=function(L){return L.some(function(w){return tk.indexOf(w)>=0})};
  var o={yes:has(YES),no:has(NO),scan:has(SCAN),repeat:has(REP),stop:has(STOP),help:has(HELP)};
  o.any=o.yes||o.no||o.scan||o.repeat||o.stop||o.help;
  return o;
}
function pick(alts){
  for(var i=0;i<(alts||[]).length;i++){var o=intent(alts[i]);if(o.any)return o}
  return null;
}

var MSG={
hi:{welcome:'ध्वनि सिंक तैयार है। शुरू करने के लिए स्कैन क्यू आर बोलिए, या स्क्रीन टैप कीजिए।',
opening:'कैमरा खुल रहा है। फोन को सीधा पकड़िए और धीरे धीरे हिलाइए।',
noqr:'क्यू आर कोड नहीं दिख रहा। फोन को धीरे धीरे हिलाइए।',
left:'फोन को बाएं ले जाइए।',right:'फोन को दाएं ले जाइए।',up:'फोन को ऊपर ले जाइए।',down:'फोन को नीचे ले जाइए।',
closer:'फोन को पास लाइए।',back:'फोन को थोड़ा दूर कीजिए।',
found:'क्यू आर कोड मिल गया।',
belongs:'यह क्यू आर कोड {n} का है।',amount:'राशि {a} है।',noamt:'कोई राशि तय नहीं है।',
askyn:'पक्का करने के लिए हां बोलिए, रद्द करने के लिए नहीं बोलिए।',
confirmed:'पक्का हो गया। अब अपने यूपीआई ऐप में भुगतान जारी रखिए।',
openapp:'पक्का हो गया। अपना यूपीआई ऐप खोलने के लिए स्क्रीन टैप कीजिए।',
cancelled:'रद्द कर दिया। दोबारा करने के लिए स्कैन क्यू आर बोलिए।',
nocatch:'सुनाई नहीं दिया। कृपया हां या नहीं बोलिए।',
touch:'एक बार टैप कीजिए तो हां, देर तक दबाइए तो नहीं।',
safe:'कई बार समझ नहीं आया, इसलिए सुरक्षा के लिए रद्द कर दिया। दोबारा करने के लिए स्क्रीन टैप कीजिए।',
nolight:'कोड नहीं मिला। रोशनी बेहतर कीजिए। फिर से कोशिश करने के लिए स्क्रीन टैप कीजिए।',
notupi:'यह यूपीआई कोड नहीं है। दूसरा कोड स्कैन करने के लिए स्क्रीन टैप कीजिए।',
help:'आप बोल सकते हैं: स्कैन क्यू आर, दोहराओ, मदद, या बंद।',
stopped:'ठीक है, बंद कर दिया। फिर से शुरू करने के लिए स्क्रीन टैप कीजिए।',
camdenied:'कैमरे की अनुमति चाहिए। कृपया सेटिंग में अनुमति दीजिए।',
micdenied:'माइक की अनुमति नहीं है। अब टैप से काम होगा। एक बार टैप हां, देर तक दबाना नहीं।',
unsupported:'कृपया एंड्रॉइड पर क्रोम इस्तेमाल कीजिए। स्क्रीन टैप करके स्कैन शुरू होगा।',
nolib:'स्कैनर लोड नहीं हुआ। इंटरनेट जांचकर पेज दोबारा खोलिए।',
tapscan:'स्कैन करने के लिए स्क्रीन टैप कीजिए।',rupees:'रुपये',paise:'पैसे'},
en:{welcome:'DhvaniSync is ready. Say scan QR to begin, or tap the screen.',
opening:'Opening camera. Hold the phone upright and move it slowly.',
noqr:'I cannot see a QR code. Move the phone slowly.',
left:'Move the phone left.',right:'Move the phone right.',up:'Move the phone up.',down:'Move the phone down.',
closer:'Come closer.',back:'Move back a little.',
found:'QR code found.',
belongs:'This QR belongs to {n}.',amount:'The amount is {a}.',noamt:'No amount is set.',
askyn:'Say yes to confirm, or no to cancel.',
confirmed:'Confirmed. Continue the payment in your UPI app.',
openapp:'Confirmed. Tap the screen to open your UPI app.',
cancelled:'Cancelled. Say scan QR to try again.',
nocatch:'I did not catch that. Please say yes or no.',
touch:'Tap once for yes. Press and hold for no.',
safe:'I could not understand you several times, so I cancelled for safety. Tap the screen to try again.',
nolight:'No QR code found. Try better light. Tap the screen to try again.',
notupi:'This is not a UPI code. Tap the screen to scan another one.',
help:'You can say: scan QR, repeat, help, or stop.',
stopped:'Okay, stopped. Tap the screen to start again.',
camdenied:'Camera permission is needed. Please allow it in settings.',
micdenied:'Microphone is not allowed. Use touch now. Tap once for yes. Press and hold for no.',
unsupported:'Please use Chrome on Android. Tap the screen to start scanning.',
nolib:'The scanner did not load. Check the internet and reopen the page.',
tapscan:'Tap the screen to scan.',nohi:'Hindi voice not found on this phone, so I will speak English.',rupees:'rupees',paise:'paise'}
};

var synth=window.speechSynthesis,SR=window.SpeechRecognition||window.webkitSpeechRecognition;
var $=function(i){return document.getElementById(i)};
var mic=$('mic'),vid=$('vid'),debug=/[?&]debug=1/.test(location.search);
var useHi=true,touch=false,started=false,st='idle',token=0,stream=null,rec=null,tapResolve=null,details='',lastP=null,openLink='';
function M(k){return MSG[useHi?'hi':'en'][k]}
function dbg(t){if(!debug)return;var d=$('dbg');d.hidden=false;d.textContent=st+' | '+t}
function show(t){$('msg').textContent=t;$('live').textContent=t}
function setBtn(s,label){mic.dataset.s=s;mic.textContent=label;if(document.body)document.body.classList.toggle('scanning',s==='scan')}
function stopListen(){if(rec){try{rec.abort()}catch(e){}rec=null}}

var spkGen=0,actx=null;
function initAudio(){
  try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume()}catch(e){}
}
// A short beep works even when the phone's voice is silent.
function beep(freq,ms){
  try{
    initAudio();if(!actx)return;
    var o=actx.createOscillator(),g=actx.createGain();
    o.frequency.value=freq;g.gain.value=.25;o.connect(g);g.connect(actx.destination);
    o.start();o.stop(actx.currentTime+ms/1000);
  }catch(e){}
}

function speak(text){
  return new Promise(function(res){
    var gen=++spkGen;
    show(text);
    var wasRec=!!rec;stopListen();
    if(!synth){setTimeout(res,1500);return}
    var lg=useHi?'hi-IN':'en-IN',done=false,began=false,retrying=false,tm=null;
    var fin=function(){if(done)return;done=true;clearTimeout(tm);res()};
    function mk(){
      var u=new SpeechSynthesisUtterance(text);
      u.lang=lg;u.rate=.9;
      var vs=synth.getVoices();
      var v=vs.filter(function(x){return x.lang.replace('_','-')===lg})[0]||vs.filter(function(x){return x.lang.toLowerCase().indexOf(lg.slice(0,2))===0})[0];
      if(v)u.voice=v;
      u.onstart=function(){began=true;var n=$('note');if(n)n.hidden=true};
      u.onend=fin;
      u.onerror=function(){if(retrying){retrying=false;return}fin()};
      return u;
    }
    // Chrome on Android can drop a voice request made right after cancel(), so wait a moment before speaking.
    function say(isRetry){
      if(gen!==spkGen){fin();return}
      if(synth.speaking||synth.pending){if(isRetry)retrying=true;synth.cancel()}
      setTimeout(function(){
        if(gen!==spkGen){fin();return}
        try{synth.resume()}catch(e){}
        synth.speak(mk());
      },150);
    }
    function run(){
      say(false);
      setTimeout(function(){if(began||done||gen!==spkGen)return;say(true)},1600);
      setTimeout(function(){
        if(began)return;
        var n=$('note');
        if(n){n.textContent='No voice yet? Turn up the media volume, open this page in Chrome (not inside another app), and install Hindi voice data in phone Settings under Text-to-speech.';n.hidden=false}
      },3200);
      tm=setTimeout(fin,2800+text.length*100);
    }
    // give the microphone a moment to let go of the audio, so the voice is not muted
    if(wasRec)setTimeout(run,350);else run();
  });
}

function listenOnce(lg){
  return new Promise(function(res){
    if(!SR){res({err:'unsupported'});return}
    stopListen();
    var r=new SR(),out=null,fin=false,tm=null;
    rec=r;r.lang=lg;r.interimResults=false;r.maxAlternatives=3;
    var end=function(v){if(fin)return;fin=true;clearTimeout(tm);if(rec===r)rec=null;res(v)};
    tm=setTimeout(function(){try{r.abort()}catch(e){}end(out||{alts:[]})},7000);
    r.onresult=function(e){
      var a=[];for(var i=0;i<e.results[0].length;i++)a.push(e.results[0][i].transcript);
      out={alts:a,conf:e.results[0][0].confidence};dbg('heard: '+a[0]+' ('+out.conf+')');
    };
    r.onerror=function(e){end({err:e.error,alts:[]})};
    r.onend=function(){end(out||{alts:[]})};
    setTimeout(function(){
      if(fin||rec!==r)return;
      try{r.start()}catch(e){end({err:'start',alts:[]})}
    },200);
  });
}

function micDenied(r){return r&&(r.err==='not-allowed'||r.err==='service-not-allowed')}

async function getAnswer(fails){
  var lg=fails>=2?'en-IN':'hi-IN',ps=[listenOnce(lg).then(function(r){return{r:r}})];
  if(touch)ps.push(new Promise(function(res){tapResolve=res}).then(function(v){return{t:v}}));
  var o=await Promise.race(ps);
  stopListen();tapResolve=null;
  if(o.t)return o.t==='yes'?{yes:true,any:true}:{no:true,any:true};
  if(micDenied(o.r)){touch=true;return{denied:true}}
  if(o.r.conf>0&&o.r.conf<.6)return null;
  return pick(o.r.alts);
}

// Laptops load their voice list late. Wait for it before choosing Hindi or English.
function waitVoices(){
  return new Promise(function(res){
    if(!synth){res([]);return}
    var n=synth.getVoices();
    if(n.length){res(n);return}
    var d=false,f=function(){if(d)return;d=true;res(synth.getVoices())};
    synth.onvoiceschanged=f;
    setTimeout(f,2000);
  });
}
