// scanner.js: camera, QR detection, and audio guidance (left, right, closer...)
function stat(t){var e=$('stat');if(e){e.textContent=t;e.hidden=!t}}
function stopCam(){stat('');if(stream){stream.getTracks().forEach(function(t){t.stop()});stream=null}try{vid.srcObject=null}catch(e){}}
function guide(l,W,H){
  var xs=[l.topLeftCorner,l.topRightCorner,l.bottomLeftCorner,l.bottomRightCorner].map(function(p){return p.x});
  var ys=[l.topLeftCorner,l.topRightCorner,l.bottomLeftCorner,l.bottomRightCorner].map(function(p){return p.y});
  var x0=Math.min.apply(null,xs),x1=Math.max.apply(null,xs),y0=Math.min.apply(null,ys),y1=Math.max.apply(null,ys);
  var cx=(x0+x1)/2/W,cy=(y0+y1)/2/H,w=(x1-x0)/W;
  if(cx<.35)return'left';
  if(cx>.65)return'right';
  if(cy<.35)return'up';
  if(cy>.65)return'down';
  if(w<.2)return'closer';
  if(w>.7)return'back';
  return'ok';
}

var detector=null;
try{if('BarcodeDetector' in window)detector=new BarcodeDetector({formats:['qr_code']})}catch(e){detector=null}

var detErr='',fi=0,frames=0;

// Second decoder (ZXing) is stronger on blurry or screen-photographed codes. It is optional.
var zx=null;
try{
  if(typeof ZXing!=='undefined'){
    var hints=new Map();
    hints.set(ZXing.DecodeHintType.POSSIBLE_FORMATS,[ZXing.BarcodeFormat.QR_CODE]);
    hints.set(ZXing.DecodeHintType.TRY_HARDER,true);
    zx=new ZXing.MultiFormatReader();zx.setHints(hints);
  }
}catch(e){zx=null}

function frameAt(cv,cx,tw){
  var sc=Math.min(1,tw/vid.videoWidth),W=Math.round(vid.videoWidth*sc),H=Math.round(vid.videoHeight*sc);
  cv.width=W;cv.height=H;cx.drawImage(vid,0,0,W,H);
  return{W:W,H:H};
}

function zxFind(cv,cx,tw){
  if(!zx)return null;
  try{
    var f=frameAt(cv,cx,tw);
    var bmp=new ZXing.BinaryBitmap(new ZXing.HybridBinarizer(new ZXing.HTMLCanvasElementLuminanceSource(cv)));
    var r=zx.decode(bmp),pts=(r.getResultPoints()||[]).map(function(p){return{x:p.getX(),y:p.getY()}});
    var x0=f.W*.3,x1=f.W*.7,y0=f.H*.3,y1=f.H*.7;
    if(pts.length>=3){
      var xs=pts.map(function(p){return p.x}),ys=pts.map(function(p){return p.y});
      x0=Math.min.apply(null,xs);x1=Math.max.apply(null,xs);y0=Math.min.apply(null,ys);y1=Math.max.apply(null,ys);
      var pad=.1*Math.max(x1-x0,y1-y0);x0-=pad;x1+=pad;y0-=pad;y1+=pad;
    }
    return{data:r.getText(),W:f.W,H:f.H,location:{topLeftCorner:{x:x0,y:y0},topRightCorner:{x:x1,y:y0},bottomRightCorner:{x:x1,y:y1},bottomLeftCorner:{x:x0,y:y1}}};
  }catch(e){return null}
}

// Finds a QR in the current camera frame: phone's built-in detector, then jsQR at several sizes, then ZXing.
async function findQr(cv,cx){
  frames++;
  if(detector){
    try{
      var r=await detector.detect(vid);
      if(r.length&&r[0].cornerPoints&&r[0].cornerPoints.length===4){
        var p=r[0].cornerPoints;
        return{data:r[0].rawValue,W:vid.videoWidth,H:vid.videoHeight,
          location:{topLeftCorner:p[0],topRightCorner:p[1],bottomRightCorner:p[2],bottomLeftCorner:p[3]}};
      }
    }catch(e){detector=null;detErr=String(e&&e.message||e)}
  }
  fi++;
  if(typeof jsQR!=='undefined'){
    var sizes=[480,300];if(fi%3===0)sizes.push(640);
    for(var n=0;n<sizes.length;n++){
      var f=frameAt(cv,cx,sizes[n]);
      var c=jsQR(cx.getImageData(0,0,f.W,f.H).data,f.W,f.H,{inversionAttempts:sizes[n]===480?'dontInvert':'attemptBoth'});
      if(c)return{data:c.data,location:c.location,W:f.W,H:f.H};
    }
  }
  return zxFind(cv,cx,fi%2?640:480);
}

function scanLoop(my){
  return new Promise(function(res){
    var cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
    var okN=0,seenN=0,t0=Date.now(),last='',rep=0,lt=Date.now(),talking=false,busy=false;
    var iv=setInterval(async function(){
      if(my!==token){clearInterval(iv);res(null);return}
      if(busy||vid.readyState<2||!vid.videoWidth)return;
      if(Date.now()-t0>20000){clearInterval(iv);res('timeout');return}
      busy=true;
      var c=null;
      try{c=await findQr(cv,cx)}catch(e){c=null}
      busy=false;
      if(my!==token)return;
      var k=c?guide(c.location,c.W,c.H):'noqr';
      dbg('guide: '+k);
      stat('Camera '+vid.videoWidth+'x'+vid.videoHeight+' | decoders: '+(detector?'built-in, ':'')+(typeof jsQR!=='undefined'?'jsQR':'')+(zx?', ZXing':'')+(detErr?' (built-in unavailable)':'')+' | frames: '+frames+' | '+(c?'QR seen, '+k+(c.data?', text: '+c.data.slice(0,40):''):'no QR seen'));
      seenN=c?seenN+1:0;
      if(k==='ok')okN++;else okN=0;
      if(c&&(okN>=3||seenN>=8)){clearInterval(iv);res(c.data);return}
      if(k==='ok')return;
      var now=Date.now();
      if(talking||now-lt<2000||(k===last&&rep>=2))return;
      if(k===last)rep++;else{last=k;rep=1}
      lt=now;talking=true;
      speak(M(k)).then(function(){talking=false});
    },100);
  });
}

async function startScan(){
  var my=++token;st='scan';setBtn('scan','Scanning');
  if(!detector&&typeof jsQR==='undefined'&&!zx){await speak(M('nolib'));st='idle';setBtn('idle','Tap to scan');return}
  speak(M('opening'));
  try{
    stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720},advanced:[{focusMode:'continuous'}]},audio:false});
    vid.srcObject=stream;await vid.play();
  }catch(e){
    stopCam();
    if(my===token){await speak(M('camdenied'));st='idle';setBtn('idle','Tap to scan')}
    return;
  }
  if(my!==token){stopCam();return}
  var data=await scanLoop(my);
  stopCam();
  if(my!==token)return;
  if(data==='timeout'){st='idle';setBtn('idle','Tap to scan');await speak(M('nolight'));return}
  beep(880,200);
  if(navigator.vibrate)navigator.vibrate(200);
  await speak(M('found'));
  if(my!==token)return;
  return confirmFlow(data);
}
