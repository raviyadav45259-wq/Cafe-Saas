var K='pr_v4_',S=null,sb=null,UID=null,svT=null,tab='today',accTab='sum',setSub=null,editId=null,curLead=null,staffMode=false;
var lper='m',lf='all',UNDO=null,utm=null,REQS=[],reqT=null;
var IOS=/iphone|ipad|ipod/i.test(navigator.userAgent);
var QRU='https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
var PDFU='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
var XLU='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
var MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
var WN=['Ravivar','Somvar','Mangalvar','Budhvar','Guruvar','Shukravar','Shanivar'];
var CATS=['Decoration saaman','Cake / Food','Staff salary','Rent','Bijli / Paani','Marketing','Dusra'];
var SRC=['Instagram','WhatsApp','Phone call','Walk-in','Google','Reference'];
var COL=['#007AFF','#34C759','#5856D6','#FF9500','#FF2D55'];

var DT={
  c:'Namaste {naam} ji! {cafe} me aapki {occasion} booking confirm hai.\nDate: {date}\nTime: {time}\nRoom: {room}\nDecoration: {package}\nTotal: Rs {total} | Advance: Rs {advance} | Baaki: Rs {baaki}\nDhanyavaad!',
  r:'Namaste {naam} ji! Reminder: aapki {occasion} booking {date} ko {time} baje {cafe} me hai. Baaki payment: Rs {baaki}. Milte hain!',
  w:'Namaste {naam} ji! Pichhle saal {date} ko aapne {cafe} me {occasion} celebrate kiya tha. Is saal bhi room book karein? Special offer ke liye reply karein.',
  q:'Namaste {naam} ji! {cafe} me {occasion} ki inquiry ke liye dhanyavaad.\n\nHamare offer me shamil hai:\n- Room 2 ghante ke liye\n- Basic decoration & Music\n\nDate aur time bata dijiye, hum slot check karke confirm kar denge.',
  p:'Namaste {naam} ji! {cafe} me {date} ki booking ka Rs {baaki} payment baaki hai. UPI se bhej sakte hain: {upi}',
  v:'Namaste {naam} ji! {cafe} me {occasion} manane ke liye dhanyavaad! 1 minute nikaal ke review dein: {review}',
  rc:'RECEIPT - {cafe}\nNaam: {naam}\nDate: {date}, {time}\nRoom: {room}\nPackage: {package}\nTotal: Rs {total}\nPaid: Rs {paid}\nBaaki: Rs {baaki}\nDhanyavaad!'
};
var DQR=[
  {t:'Rate / Package',m:'Namaste {n} ji! {c} me {o} ke liye party room available hai. Aap kitne guest aur kis date ke liye dekh rahe hain? Main package aur rate bhej deta hoon.'},
  {t:'Date Check',m:'Namaste {n} ji! Aap kaunsi date aur kitne baje ke liye dekh rahe hain? Main availability check karke abhi batata hoon.'},
  {t:'Advance Maango',m:'{n} ji, slot pakka karne ke liye advance dena hoga. Payment aate hi aapki date lock ho jayegi.'},
  {t:'Follow-up',m:'Namaste {n} ji! {o} party ke baare me kya socha? Weekend ki dates jaldi bhar jati hain, bata dijiye to hold kar dun.'}
];

function ymd(d){return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
var date=ymd(new Date()),acm=date.slice(0,7),calm=acm;

function emptyState(name){
  return {
    cafe:name||'Mera Cafe',loc:'',upi:'',rev:'',owner:'',pin:'',gap:0,refund:50,
    rooms:[{id:'r1',name:'Room 1'},{id:'r2',name:'Room 2'}],
    packages:[{id:'p1',name:'Basic Decor',price:1500,dur:120},{id:'p2',name:'Balloon + Cake Table',price:2500,dur:120},{id:'p3',name:'Premium Theme',price:4000,dur:180}],
    addons:[{id:'a1',name:'Extra Ghanta',price:1000},{id:'a2',name:'Cake',price:800},{id:'a3',name:'Photographer',price:1500},{id:'a4',name:'Projector',price:500}],
    bookings:[],leads:[],exp:[],rec:[],recDone:{},fest:[],coupons:[],sent:{},gallery:[],
    tpl:Object.assign({},DT),qr:DQR.map(function(x){return Object.assign({},x)}),
    rcp:{logo:'',addr:'',ph:'',foot:'Dhanyavaad! Phir milenge.',terms:'',color:'#007AFF',show:{logo:1,date:1,room:1,occ:1,pkg:1,pay:1,qr:1,terms:1}},
    cat:{title:'Hamare Party Packages',intro:'',items:[]}
  };
}
function ensure(){
  if(!S)S=emptyState();
  var def=emptyState(S.cafe);
  ['rooms','packages','addons','bookings','leads','exp','rec','fest','coupons','gallery','events'].forEach(function(k){
    if(!Array.isArray(S[k]))S[k]=Array.isArray(def[k])?def[k]:[];
    if(k!=='gallery')S[k]=S[k].filter(function(item){return item&&typeof item==='object';});
  });
  var tdSafe=ymd(new Date());
  S.bookings.forEach(function(b){if(!b.date)b.date=tdSafe;if(typeof b.start!=='number')b.start=1080;if(typeof b.dur!=='number')b.dur=120;});
  S.leads.forEach(function(l){if(!l.date)l.date=tdSafe;if(!l.src)l.src='WhatsApp';});
  S.exp.forEach(function(x){if(!x.date)x.date=tdSafe;x.amt=+x.amt||0;});
  if(!S.evProfile||typeof S.evProfile!=='object')S.evProfile={name:'',phone:'',addr:'',footer:'Thank you for choosing us!'};
  if(!Array.isArray(S.feedbacks))S.feedbacks=[];
  if(!S.recDone)S.recDone={};if(!S.sent)S.sent={};
  if(!S.tpl)S.tpl=Object.assign({},DT);for(var k in DT)if(!S.tpl[k])S.tpl[k]=DT[k];
  if(!Array.isArray(S.qr)||!S.qr.length)S.qr=DQR.map(function(x){return Object.assign({},x)});
  if(!S.rcp)S.rcp=def.rcp;if(!S.rcp.show)S.rcp.show=def.rcp.show;
  if(!S.cat)S.cat=def.cat;if(!Array.isArray(S.cat.items))S.cat.items=[];
}
var dashMode='cafe',evMonth=ymd(new Date()).slice(0,7),evMonthAuto=true,_evLastYm=ymd(new Date()).slice(0,7),evPayFilter='all';
function save(){
  if(typeof TEL!=='undefined'){
    TEL.lastSeenAt=Date.now();
    TEL.lastActionAt=Date.now();
    S.telemetry=Object.assign({},TEL,{counts:Object.assign({},TEL.counts)});
    try{localStorage.setItem(TEL_KEY+(UID||'local'),JSON.stringify(TEL))}catch(e){}
  }
  try{localStorage.setItem(K+(UID||''),JSON.stringify(S))}catch(e){}
  clearTimeout(svT);
  svT=setTimeout(function(){
    if(!sb||!UID)return;
    var doUp=function(sd){
      var pl={cafe_id:UID,data:Object.assign({},S,{openM:whOpen(),closeM:whClose()}),updated_at:new Date().toISOString()};
      if(sd){
        if(sd.modes!==undefined){pl.data.modes=sd.modes;S.modes=sd.modes}
        if(sd.featured!==undefined)pl.data.featured=sd.featured;
      }
      return sb.from('cafe_data').upsert(pl).then(function(r){if(r&&r.error)toast('Sync error: '+r.error.message)});
    };
    sb.from('cafe_data').select('data').eq('cafe_id',UID).maybeSingle().then(function(r0){
      var sd=(r0&&r0.data&&r0.data.data&&typeof r0.data.data==='object')?r0.data.data:null;
      return doUp(sd);
    },function(){return doUp(null)});
  },700);
}
function snapUndo(){UNDO=JSON.stringify(S);var u=document.getElementById('undo');u.className='s';clearTimeout(utm);utm=setTimeout(function(){u.className=''},6000)}
document.getElementById('undoBtn').onclick=function(){if(!UNDO)return;S=JSON.parse(UNDO);UNDO=null;save();render();if(typeof renderEventMode==='function')renderEventMode();document.getElementById('undo').className='';toast('Restored')};

function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function digits(s){return String(s||'').replace(/\D/g,'')}
function dd(d){return new Date(d+'T00:00')}
function shift(d,n){var x=dd(d);x.setDate(x.getDate()+n);return ymd(x)}
function mshift(m,n){var d=new Date(m+'-01T00:00');d.setMonth(d.getMonth()+n);return ymd(d).slice(0,7)}
function dlabel(d){return dd(d).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'})}
function mlabel(m){return new Date(m+'-01T00:00').toLocaleDateString('en-IN',{month:'long',year:'numeric'})}
function tmin(s){var p=String(s||'18:00').split(':');return (+p[0]||0)*60+(+p[1]||0)}
function hm(m){return('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2)}
function t12(m){m=((m%1440)+1440)%1440;var h=Math.floor(m/60),mi=m%60,ap=h>=12?'PM':'AM';h=h%12||12;return h+':'+(mi<10?'0':'')+mi+' '+ap}
function fr(m){return t12(m).replace(':00','')}
function room(id){return (S.rooms||[]).find(function(r){return r.id===id})||{name:'Room'}}
function rcol(id){var idx=(S.rooms||[]).findIndex(function(r){return r.id===id});return COL[(idx>=0?idx:0)%COL.length]}
function pkg(id){return (S.packages||[]).find(function(p){return p.id===id})||null}
function find(id){return (S.bookings||[]).find(function(b){return b.id===id})}
function fin(b){return b.fin!==undefined?b.fin:(b.status==='done'?Math.max(0,b.total-(b.adv||0)):0)}

function whOpen(){return (typeof S.openM==='number'&&!isNaN(S.openM))?S.openM:600}
function whClose(){
  var op=whOpen();
  var cl=(typeof S.closeM==='number'&&!isNaN(S.closeM))?S.closeM:1380;
  if(cl<=op)cl+=1440;
  return cl;
}
function fmtClockVal(m){
  m=((m%1440)+1440)%1440;
  var h=Math.floor(m/60),mi=m%60;
  return (h<10?'0':'')+h+':'+(mi<10?'0':'')+mi;
}
function parseClockVal(v){
  if(!v||v.indexOf(':')<0)return null;
  var p=v.split(':'),h=+p[0],mi=+p[1];
  if(isNaN(h)||isNaN(mi)||h<0||h>23||mi<0||mi>59)return null;
  return h*60+mi;
}
function isWithinHours(st,du){
  var op=whOpen(),cl=whClose();
  var s=st<op&&st+1440<=cl?st+1440:st;
  return s>=op&&(s+du)<=cl;
}

function gp(){return +S.gap||0}
function rfp(){return S.refund===undefined?50:S.refund}
function recd(b){return b.status==='cancelled'?Math.max(0,(b.adv||0)-(b.ref===undefined?Math.round((b.adv||0)*rfp()/100):b.ref)):(b.adv||0)+fin(b)}
function toast(m){var t=document.getElementById('toast');t.textContent=m;t.className='s';clearTimeout(toast.t);toast.t=setTimeout(function(){t.className=''},2200)}
function val(id){var e=document.getElementById(id);return e?e.value:''}

function ask(opts){
  opts=opts||{};
  return new Promise(function(resolve){
    var done=false;
    function finish(val){
      if(done)return;
      done=true;
      if(typeof closeSh==='function')closeSh();
      resolve(val);
    }
    var inpId='askInp_'+Date.now().toString(36);
    var html='<h2>'+esc(opts.t||'Input')+'</h2>'+
      (opts.p?'<p class="hint">'+esc(opts.p)+'</p>':'')+
      '<input id="'+inpId+'" type="'+(opts.f||'text')+'" value="'+esc(opts.v||'')+'" placeholder="'+esc(opts.ph||'')+'" style="margin-top:6px">'+
      '<div class="g2" style="margin-top:12px">'+
        '<button type="button" id="askCancelBtn" style="margin:0">Cancel</button>'+
        '<button type="button" class="pri" id="askOkBtn" style="margin:0">'+(esc(opts.ok||'OK'))+'</button>'+
      '</div>';
    openSh(html);
    var cBtn=document.getElementById('askCancelBtn');
    var oBtn=document.getElementById('askOkBtn');
    var iEl=document.getElementById(inpId);
    if(cBtn)cBtn.onclick=function(){finish(null);};
    if(oBtn)oBtn.onclick=function(){finish(iEl?iEl.value:'');};
    if(iEl){
      setTimeout(function(){try{iEl.focus();}catch(e){}},120);
      iEl.onkeydown=function(ev){if(ev.key==='Enter'){ev.preventDefault();finish(iEl.value);}};
    }
    var ovEl=document.getElementById('ov');
    if(ovEl){
      var prevClose=ovEl.getAttribute('data-ask-bound');
      if(!prevClose){
        ovEl.setAttribute('data-ask-bound','1');
      }
    }
  });
}

function openSh(html){
  var hdr='<div class="grab"></div><div style="display:flex;justify-content:flex-end;margin-bottom:4px"><button type="button" data-a="closeSheetSafe" style="padding:5px 11px;font-size:12px;border-radius:99px">✕ Close</button></div>';
  document.getElementById('sh').innerHTML=hdr+html;
  document.getElementById('ov').className='ov s';
}
function closeSh(){document.getElementById('ov').className='ov'}
document.getElementById('ov').addEventListener('click',function(e){if(e.target.id==='ov')closeSh()});
function loadScr(u,cb){var x=document.createElement('script');x.src=u;x.onload=function(){cb(true)};x.onerror=function(){cb(false)};document.head.appendChild(x)}
function fileOut(blob,name,type,text,after){
  var f=new File([blob],name,{type:type});
  if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share(text?{files:[f],text:text}:{files:[f]}).catch(function(){});
  else{var a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;a.click();toast('Downloaded');if(after)setTimeout(after,800)}
}
function sendWA(ph,text){var d=digits(ph);if(d.length===10)d='91'+d;window.open('https://wa.me/'+d+'?text='+encodeURIComponent(text),'_blank')}

function ensureBookingOtpAndLink(b){
  var otp='';
  var mNote=String((b&&b.note)||'').match(/OTP[:\s#-]*(\d{4})/i);
  if(mNote)otp=mNote[1];
  else if(b&&b.otp&&/^\d{4}$/.test(String(b.otp)))otp=String(b.otp);
  else{
    var seed=String(UID||'')+':'+String((b&&b.id)||'')+':'+String((b&&b.phone)||'');
    var h=0;for(var i=0;i<seed.length;i++){h=((h<<5)-h+seed.charCodeAt(i))|0;}
    otp=String((Math.abs(h)%9000)+1000);
  }
  if(b)b.otp=otp;
  var ph=digits(b&&b.phone);if(ph.length>10)ph=ph.slice(-10);
  var base=location.href.replace(/[#?].*$/,'').replace(/[^\/]*$/,'');
  var link=base+'book.html?'+(UID?'c='+encodeURIComponent(UID)+'&':'')+'track=1&phone='+encodeURIComponent(ph)+'&date='+encodeURIComponent((b&&b.date)||'')+'&otp='+encodeURIComponent(otp);
  return {otp:otp,link:link};
}

function fillTpl(t,b){
  var p=pkg(b.pkg),paid=(b.adv||0)+fin(b),bal=Math.max(0,b.total-paid);
  var upi=S.upi?'upi://pay?pa='+encodeURIComponent(S.upi)+'&pn='+encodeURIComponent(S.cafe)+'&am='+bal+'&cu=INR':'(UPI Settings me daalo)';
  var m={naam:b.name,cafe:S.cafe,occasion:b.occ||'party',date:dlabel(b.date),time:t12(b.start),room:room(b.room).name,package:p?p.name:'-',total:b.total,advance:b.adv||0,paid:paid,baaki:bal,upi:upi,review:S.rev||'(Review link Settings me daalo)'};
  for(var k in m)t=t.split('{'+k+'}').join(m[k]);
  return t;
}
function saveContact(n,ph){
  var d=digits(ph);if(d.length<10){toast('Number nahi hai');return}
  if(d.length===10)d='91'+d;n=String(n).replace(/[,;\\]/g,' ');
  var v='BEGIN:VCARD\r\nVERSION:3.0\r\nFN:'+n+'\r\nN:;'+n+';;;\r\nTEL;TYPE=CELL:+'+d+'\r\nNOTE:'+S.cafe+' customer\r\nEND:VCARD\r\n';
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([v],{type:'text/vcard'}));
  if(IOS)a.target='_blank';else a.download=n.replace(/[^\w]+/g,'_')+'.vcf';
  document.body.appendChild(a);a.click();a.remove();toast('Opening contact');
}

/* Clash + Next Free Slot Suggest */
function hardClashOf(d,rm,st,du,ignoreId){
  return S.bookings.filter(function(x){
    return x.id!==ignoreId&&x.date===d&&x.room===rm&&x.status!=='cancelled'&&st<x.start+x.dur&&x.start<st+du;
  }).sort(function(a,b){return a.start-b.start})[0];
}
function clashOf(d,rm,st,du,ignoreId){
  return S.bookings.filter(function(x){
    return x.id!==ignoreId&&x.date===d&&x.room===rm&&x.status!=='cancelled'&&st<x.start+x.dur+gp()&&x.start<st+du+gp();
  }).sort(function(a,b){return a.start-b.start})[0];
}
function suggestSlots(d,rm,st,du,ignoreId){
  var out=[];
  for(var m=Math.max(whOpen(),st+30);m<=whClose()-du;m+=30){if(!clashOf(d,rm,m,du,ignoreId)){out.push({rm:rm,m:m,lbl:room(rm).name+' · '+fr(m)});if(out.length>=2)break}}
  S.rooms.forEach(function(r){if(r.id!==rm&&!clashOf(d,r.id,st,du,ignoreId))out.push({rm:r.id,m:st,lbl:r.name+' · '+fr(st)})});
  return out.slice(0,3);
}
function custVisits(b){
  var ph=digits(b.phone).slice(-10);if(ph.length<10)return [];
  return S.bookings.filter(function(x){return x.status!=='cancelled'&&digits(x.phone).slice(-10)===ph}).sort(function(a,c){return a.date<c.date?1:-1});
}

/* Owner Daily Cake & Samaan List */
function sendSamaanList(){
  var L=S.bookings.filter(function(b){return b.date===date&&b.status!=='cancelled'}).sort(function(a,b){return a.start-b.start});
  if(!L.length){toast(dlabel(date)+' ko koi booking nahi hai');return}
  var lines=['*Samaan & Cake List — '+dlabel(date)+'*','Total Bookings: '+L.length,''];
  L.forEach(function(b,idx){
    var p=pkg(b.pkg),ex=(b.extras||[]).map(function(x){return x.n+(x.q>1?' x'+x.q:'')}).join(', ');
    lines.push('*'+(idx+1)+') '+fr(b.start)+' · '+room(b.room).name+' ('+b.name+(b.occ?' - '+b.occ:'')+')*');
    if(b.guests)lines.push('• Guests: '+b.guests);
    if(p)lines.push('• Package: '+p.name);
    if(ex)lines.push('• Add-ons: '+ex);
    lines.push('• Note: '+(b.note?b.note:'Koi extra note nahi'));
    lines.push('');
  });
  var msg=lines.join('\n');
  if(digits(S.owner))sendWA(S.owner,msg);
  else window.open('https://wa.me/?text='+encodeURIComponent(msg),'_blank');
}

function freeText(){
  var L=S.bookings.filter(function(b){return b.date===date&&b.status!=='cancelled'}),lo=whOpen(),hi=whClose(),out=[S.cafe+' — '+dlabel(date)+' ('+fr(lo)+' – '+fr(hi)+') Available Slots:'];
  S.rooms.forEach(function(r){
    var RB=L.filter(function(b){return b.room===r.id}).sort(function(a,b){return a.start-b.start}),cur=lo,F=[];
    RB.forEach(function(b){if(b.start>cur)F.push(fr(cur)+' - '+fr(b.start));cur=Math.max(cur,b.start+b.dur)});
    if(cur<hi)F.push(fr(cur)+' - '+fr(hi));
    out.push(r.name+': '+(F.join(', ')||'Full'));
  });
  out.push('Book karne ke liye reply karein.');return out.join('\n');
}
function inc(m){
  var a=0,f=0,cash=0,upi=0;
  S.bookings.forEach(function(b){if(String(b.date||'').slice(0,7)!==m)return;var r=recd(b);if(b.status==='cancelled')a+=r;else{a+=b.adv||0;f+=fin(b)}if(b.payMode==='Cash')cash+=r;else upi+=r});
  return{a:a,f:f,cash:cash,upi:upi};
}
function exs(m){return (S.exp||[]).filter(function(x){return x.date&&String(x.date||'').slice(0,7)===m})}
function sumx(m){return exs(m).reduce(function(s,x){return s+x.amt},0)}
function sumText(){
  var T=ymd(new Date()),N=shift(T,1),out=[S.cafe+' — Daily Summary ('+dlabel(T)+')'];
  [[T,'Aaj'],[N,'Kal']].forEach(function(x){
    var L=S.bookings.filter(function(b){return b.date===x[0]&&b.status!=='cancelled'}).sort(function(a,b){return a.start-b.start});
    out.push('');out.push(x[1]+': '+L.length+' booking');
    L.forEach(function(b){out.push('- '+fr(b.start)+' '+room(b.room).name+', '+b.name+', baaki Rs '+Math.max(0,b.total-(b.adv||0)-fin(b)))});
  });
  var mm=inc(T.slice(0,7)),ex=sumx(T.slice(0,7));
  out.push('');out.push('Is mahine: Kamai Rs '+(mm.a+mm.f)+' | Kharcha Rs '+ex+' | Munafa Rs '+(mm.a+mm.f-ex));
  return out.join('\n');
}

function applyRec(){
  var m=ymd(new Date()).slice(0,7),ch=false;
  S.rec.forEach(function(r){
    if(r.paused)return;var k=r.id+'_'+m;
    if(!S.recDone[k]){S.recDone[k]=1;S.exp.push({id:uid(),date:m+'-01',cat:r.cat,amt:r.amt,mode:r.mode||'UPI',note:(r.note?r.note+' ':'')+'(Fix Monthly)'});ch=true}
  });
  if(ch)save();
}

/* Live Timer */
function fmtT(ms){var x=Math.floor(Math.abs(ms)/1000),h=Math.floor(x/3600),m=Math.floor(x%3600/60),c=x%60,p=function(n){return('0'+n).slice(-2)};return(h?h+':':'')+p(m)+':'+p(c)}
function tlink(b){return location.href.replace(/[#?].*$/,'').replace(/[^\/]*$/,'')+'timer.html#s='+b.t0+'&e='+b.t1+'&n='+encodeURIComponent(b.name)+'&c='+encodeURIComponent(S.cafe)}
function vLive(){
  var n=Date.now(),L=S.bookings.filter(function(b){return b.t0&&!b.tend&&b.status!=='cancelled'&&n<b.t1+6*36e5});
  if(!L.length)return '';
  return L.map(function(b){
    var l=b.t1-n;
    return '<div class="live"><div class="row" style="justify-content:space-between"><b>'+esc(b.name)+' · Live</b><small style="opacity:.75">'+esc(room(b.room).name)+'</small></div>'+
      '<div class="lt" data-s="'+b.t0+'" data-e="'+b.t1+'">'+(l>0?'':'+')+fmtT(l)+'</div><div class="lb"><i></i></div>'+
      '<div class="la"><button data-a="pl" data-i="'+b.id+'">Client Link</button><button data-a="po" data-i="'+b.id+'">TV Screen</button><button data-a="bill" data-i="'+b.id+'">Bill</button><button data-a="px" data-i="'+b.id+'">+15m</button><button data-a="pe" data-i="'+b.id+'">End</button></div></div>';
  }).join('');
}
setInterval(function(){
  var n=Date.now();
  document.querySelectorAll('.lt').forEach(function(e){
    var s0=+e.dataset.s,t=+e.dataset.e,l=t-n;
    e.textContent=(l>0?'':'+')+fmtT(l);e.className='lt'+(l<=300000?' r':l<=900000?' w':'');
    var bar=e.parentNode.querySelector('.lb i');if(bar)bar.style.width=Math.min(100,Math.max(0,(n-s0)/(t-s0)*100))+'%';
  });
},1000);

function lwon(l){var p=digits(l.phone).slice(-10);return !!l.won||(p.length===10&&S.bookings.some(function(b){return b.status!=='cancelled'&&b.date>=l.date&&digits(b.phone).slice(-10)===p}))}
function lst(l){if(lwon(l))return'w';if(l.lost)return'x';if(!l.sent)return'n';var d=l.last?Math.round((dd(ymd(new Date()))-dd(l.last))/864e5):0;return d>=2?'f':'s'}
function lmsg(l){return fillTpl(S.tpl.q,{name:l.name,occ:l.occ,date:ymd(new Date()),start:1080,dur:120,room:'',pkg:'',total:0,adv:0})}

/* ==================== VIEWS ==================== */

