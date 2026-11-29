// parser.js: reads the UPI link (payee address, name, amount) from the scanned QR text
function parseUpi(t){
  t=(t||'').trim();
  if(!/^upi:\/\/pay\?/i.test(t))return{valid:false};
  var q=new URLSearchParams(t.slice(t.indexOf('?')+1));
  var pa=(q.get('pa')||'').trim(),pn=(q.get('pn')||'').trim(),am=(q.get('am')||'').trim();
  if(!pa)return{valid:false};
  return{valid:true,pa:pa,pn:pn,am:am};
}
function amtParts(am){
  var v=parseFloat(am);
  if(!(v>0))return null;
  var r=Math.floor(v),p=Math.round((v-r)*100);
  if(p===100){r+=1;p=0}
  return{r:r,p:p};
}
