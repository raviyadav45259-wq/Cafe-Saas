function pubUrl(){return location.href.replace(/[#?].*$/,'').replace(/[^\/]*$/,'')+'book.html'+(UID?'?c='+UID:'')}
function playAppleChime(){
  try{var ctx=new(window.AudioContext||window.webkitAudioContext)();[880,1174.66].forEach(function(f,i){var o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.001,ctx.currentTime+i*.11);g.gain.exponentialRampToValueAtTime(.14,ctx.currentTime+i*.11+.02);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+i*.11+.32);o.connect(g);g.connect(ctx.destination);o.start(ctx.currentTime+i*.11);o.stop(ctx.currentTime+i*.11+.35)})}catch(e){}
}
function showIosNotif(title,msg){
  var el=document.getElementById('iosNotif');if(!el)return;
  document.getElementById('niT').textContent=title;document.getElementById('niM').textContent=msg;
  el.className='s';playAppleChime();
  if(navigator.vibrate)navigator.vibrate([120,60,120]);
  clearTimeout(showIosNotif.t);showIosNotif.t=setTimeout(function(){el.className=''},6000);
}
document.getElementById('iosNotif').onclick=function(){this.className='';openReqsSheet()};

function openReqsSheet(){
  if(!REQS.length){openSh('<h2>Online Requests</h2><p class="empty">Abhi koi pending request nahi hai.</p>');return}
  openSh('<h2>Online Booking Requests ('+REQS.length+')</h2>'+REQS.map(function(r){
    var p=pkg(r.pkg);
    return '<div class="card"><b>'+esc(r.name)+'</b> <span style="color:var(--mut);font-size:12.5px">('+esc(r.phone)+')</span><p class="hint" style="color:var(--tx);margin:4px 0">'+dlabel(r.date)+' · '+t12(r.start)+' ('+(r.dur/60)+'h) · '+esc(room(r.room).name)+'</p><p class="hint">'+(r.occ||'Party')+(r.guests?' · '+r.guests+' guests':'')+(p?' · '+esc(p.name):'')+' · Est ₹'+(r.est_total||0)+(r.note?'<br>Note: '+esc(r.note):'')+'</p><div class="g2" style="margin-top:8px"><button class="pri" style="margin:0;background:var(--green)" data-a="reqOk" data-i="'+r.id+'">Approve &amp; WA</button><button style="color:var(--red)" data-a="reqNo" data-i="'+r.id+'">Reject</button></div></div>';
  }).join(''));
}

function openRemsSheet(){
  var tm=shift(ymd(new Date()),1),TL=S.bookings.filter(function(b){return b.date===tm&&b.status==='confirmed'});
  if(!TL.length){openSh('<h2>Kal ki Reminders</h2><p class="empty">Kal koi confirmed booking nahi hai.</p>');return}
  openSh('<h2>Kal ki Parties ('+dlabel(tm)+')</h2>'+TL.map(function(b){
    return '<div class="card"><div class="row" style="justify-content:space-between"><div><b>'+esc(b.name)+'</b><div class="hint" style="margin:2px 0">'+t12(b.start)+' · '+esc(room(b.room).name)+' · Baaki ₹'+Math.max(0,b.total-(b.adv||0)-fin(b))+'</div></div><button class="'+(b.remSent?'':'wa')+'" data-a="remOne" data-i="'+b.id+'" style="padding:8px 13px;font-size:12.5px">'+(b.remSent?'Sent ✓':'Send WA')+'</button></div></div>';
  }).join(''));
}

function downloadStandee(){
  if(!window.qrcode&&!downloadStandee.q){downloadStandee.q=1;return loadScr(QRU,downloadStandee)}
  var W=900,H=1260,c=document.createElement('canvas');c.width=W;c.height=H;var g=c.getContext('2d');
  g.fillStyle='#FFFFFF';g.fillRect(0,0,W,H);
  g.fillStyle='#007AFF';g.fillRect(0,0,W,18);
  g.textAlign='center';
  function drawStText(t,y,sz,w,col){g.font=(w||'700')+' '+sz+'px -apple-system,system-ui,sans-serif';g.fillStyle=col||'#000';g.fillText(t,W/2,y)}
  drawStText(String(S.cafe||'').toUpperCase(),150,42,'800','#000');
  drawStText('PARTY ROOM BOOKING',185,22,'600','#007AFF');
  drawStText('Scan to Check Live Slots & Book',280,34,'700','#1C1C1E');
  var u=pubUrl();
  if(window.qrcode){
    var qr=qrcode(0,'M');qr.addData(u);qr.make();
    var n=qr.getModuleCount(),cs=Math.floor(420/n),sz=cs*n,x0=(W-sz)/2,y0=340;
    g.strokeStyle='#E5E5EA';g.lineWidth=4;g.strokeRect(x0-24,y0-24,sz+48,sz+48);
    g.fillStyle='#000';for(var r=0;r<n;r++)for(var k=0;k<n;k++)if(qr.isDark(r,k))g.fillRect(x0+k*cs,y0+r*cs,cs,cs);
  }
  drawStText('1. Packages & Photos Dekhein',870,26,'600','#6E6E73');
  drawStText('2. Free Time Slot & Estimate Check Karein',915,26,'600','#6E6E73');
  drawStText('3. Instant Booking Request Bhejein',960,26,'600','#6E6E73');
  if(S.rcp&&S.rcp.ph)T('Contact: '+S.rcp.ph,1080,28,'700','#000');
  drawStText('Powered by Party Room Diary',1190,20,'500','#8E8E93');
  c.toBlob(function(bl){fileOut(bl,'QR-Standee-'+String(S.cafe||'cafe').replace(/[^\w]+/g,'_')+'.png','image/png')},'image/png');
}

async function loadRequests(notifyNew){
  if(!sb||!UID)return;
  try{
    var r=await sb.from('booking_requests').select('*').eq('cafe_id',UID).eq('status','pending').order('created_at',{ascending:false});
    if(r.error||!r.data)return;
    var oldIds=REQS.map(function(x){return x.id});
    REQS=r.data;
    if(notifyNew&&REQS.length&&oldIds.indexOf(REQS[0].id)<0){
      showIosNotif('New Booking Request · '+REQS[0].name,dlabel(REQS[0].date)+' '+t12(REQS[0].start)+' · Est ₹'+(REQS[0].est_total||0));
    }
    if(tab==='today')render();
  }catch(e){}
}


var KW_LIST=[['Naam','{naam}'],['Date','{date}'],['Time','{time}'],['Room','{room}'],['Package','{package}'],['Total','{total}'],['Advance','{advance}'],['Baaki','{baaki}'],['UPI','{upi}'],['Cafe','{cafe}']];
function sampleFilled(txt){
  var b={name:'Rohit Sharma',occ:'Birthday',date:ymd(new Date()),start:1080,dur:120,room:(S.rooms[0]||{}).id,pkg:(S.packages[0]||{}).id,total:4500,adv:1500,status:'confirmed'};
  return fillTpl(txt||'',b);
}
function tplField(label,id,valStr,rows){
  return '<label>'+label+'</label><textarea id="'+id+'" rows="'+(rows||3)+'">'+esc(valStr)+'</textarea>'+
    '<div class="kw-bar">'+KW_LIST.map(function(k){return '<button type="button" data-a="insKw" data-t="'+id+'" data-v="'+k[1]+'">+ '+k[0]+'</button>'}).join('')+'</div>'+
    '<div class="wa-prev" id="pv_'+id+'">'+esc(sampleFilled(valStr))+'<small>11:45 AM ✓✓</small></div>';
}
function updWaPrev(id,txt){
  var pv=document.getElementById('pv_'+id);
  if(pv)pv.innerHTML=esc(sampleFilled(txt))+'<small>11:45 AM ✓✓</small>';
}

/* 4-Step Guided Setup Wizard + Celebration */

