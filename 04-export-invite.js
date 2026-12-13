function lines(g,t,w){var o=[];String(t||'').split('\n').forEach(function(p){var l='';p.split(' ').forEach(function(x){var q=l?l+' '+x:x;if(g.measureText(q).width>w&&l){o.push(l);l=x}else l=q});o.push(l)});return o}
function rcpCanvas(b,done){
  if(!window.qrcode&&!rcpCanvas.t){rcpCanvas.t=1;return loadScr(QRU,function(){rcpCanvas(b,done)})}
  var R=S.rcp,sh=R.show,W=800,c=document.createElement('canvas');c.width=W;c.height=2200;
  var g=c.getContext('2d'),y=48,ac=R.color||'#007AFF',F='-apple-system,system-ui,sans-serif',p=pkg(b.pkg),fn=fin(b),paid=(b.adv||0)+fn,bal=Math.max(0,b.total-paid);
  function drawRcpText(t,x,yy,sz,col,al,wt){g.font=(wt||'')+' '+sz+'px '+F;g.fillStyle=col;g.textAlign=al||'left';g.fillText(t,x,yy)}
  function row(a,v,bold){T(a,50,y,25,'#6E6E73');T(v,W-50,y,25,'#000','right',bold?'700':'');y+=42}
  function go(){
    drawRcpText(S.cafe,W/2,y+34,38,ac,'center','700');y+=60;[R.addr,R.ph].forEach(function(t){if(t){T(t,W/2,y,22,'#6E6E73','center');y+=30}});
    y+=12;g.fillStyle='#E5E5EA';g.fillRect(50,y,W-100,2);y+=44;T('RECEIPT',50,y,28,'#000','left','700');T('No. R-'+b.id.slice(0,6).toUpperCase(),W-50,y,22,'#6E6E73','right');y+=52;
    row('Name',b.name,1);if(sh.date){row('Date',dlabel(b.date));row('Time',t12(b.start)+' - '+t12(b.start+b.dur))}if(sh.room)row('Room',room(b.room).name);if(sh.occ&&b.occ)row('Occasion',b.occ);if(sh.pkg&&p)row('Package',p.name);
    if(sh.pay){
      y+=8;g.fillStyle='#E5E5EA';g.fillRect(50,y,W-100,2);y+=44;
      (b.extras||[]).forEach(function(x){row(x.n+(x.q>1?' x'+x.q:''),'Rs '+x.p*x.q)});
      if(b.disc)row('Discount','- Rs '+b.disc);
      row('Total','Rs '+b.total);
      if(fn>0){row('Advance','Rs '+(b.adv||0));row('Balance Paid','Rs '+fn);row('Total Paid ('+(b.payMode||'UPI')+')','Rs '+paid,1)}
      else{row('Advance Paid ('+(b.payMode||'UPI')+')','Rs '+(b.adv||0),1)}
      y+=6;g.fillStyle=bal<=0?'#34C759':ac;g.fillRect(50,y-28,W-100,54);T(bal<=0?'PAID IN FULL':'Balance Due: Rs '+bal,W/2,y+8,26,'#fff','center','700');y+=68;
    }
    if(bal>0&&S.upi&&sh.qr&&window.qrcode){
      var qr=qrcode(0,'M');qr.addData('upi://pay?pa='+S.upi.trim()+'&pn='+encodeURIComponent(S.cafe)+'&am='+bal+'&cu=INR');qr.make();
      var n=qr.getModuleCount(),cs=Math.floor(220/n),sz=cs*n,x0=(W-sz)/2;
      g.fillStyle='#000';for(var r=0;r<n;r++)for(var k=0;k<n;k++)if(qr.isDark(r,k))g.fillRect(x0+k*cs,y+r*cs,cs,cs);
      y+=sz+30;T('Scan to pay Rs '+bal+' via UPI',W/2,y,21,'#6E6E73','center');y+=30;
    }
    if(sh.terms&&R.terms){y+=10;g.font='21px '+F;lines(g,R.terms,W-100).forEach(function(l){T(l,50,y,21,'#6E6E73');y+=30})}
    if(R.foot){y+=22;T(R.foot,W/2,y,24,'#000','center','700');y+=30}
    y+=24;var o=document.createElement('canvas');o.width=W;o.height=y;var q=o.getContext('2d');q.fillStyle='#fff';q.fillRect(0,0,W,y);q.drawImage(c,0,0);q.fillStyle=ac;q.fillRect(0,0,W,12);done(o);
  }
  g.fillStyle='#fff';g.fillRect(0,0,W,2200);
  if(R.logo&&sh.logo){var im=new Image();im.onload=function(){var h=Math.min(100,im.height),w=im.width*h/im.height;g.drawImage(im,(W-w)/2,y,w,h);y+=h+12;go()};im.onerror=go;im.src=R.logo}else go();
}
function sendReceipt(b){
  rcpCanvas(b,function(c){
    var run=function(){var d=new jspdf.jsPDF({unit:'px',format:[c.width,c.height],orientation:'p'});d.addImage(c.toDataURL('image/jpeg',.92),'JPEG',0,0,c.width,c.height);fileOut(d.output('blob'),'Receipt-'+b.name.replace(/[^\w]+/g,'_')+'.pdf','application/pdf')};
    if(window.jspdf)run();else loadScr(PDFU,function(ok){if(ok)run();else toast('Internet required')});
  });
}
var INV_TH=[['Apple Clean','#FFFFFF','#F2F2F7','#007AFF','#000000'],['Midnight','#000000','#1C1C1E','#FFD60A','#FFFFFF'],['Royal Gold','#2A1650','#4C1D95','#FFD166','#FFFFFF'],['Rose','#4C0519','#9F1239','#FDA4AF','#FFFFFF']];
function openInviteStudio(b){
  openSh('<h2>Invitation Card</h2><div class="chips" id="invTh">'+INV_TH.map(function(t,i){return '<button class="'+(i===0?'on':'')+'" data-th="'+i+'">'+t[0]+'</button>'}).join('')+'</div><label>Guest Name (Optional)</label><input id="invGuest" placeholder="e.g. Rahul &amp; Family"><canvas id="invCv" style="width:100%;border-radius:16px;margin-top:12px;border:1px solid var(--sep)"></canvas><button class="pri wa" id="invShareBtn">Share / Download Card</button>');
  var curTh=0;
  function draw(){
    if(S.loc&&!window.qrcode&&!draw.q){draw.q=1;return loadScr(QRU,draw)}
    var cv=document.getElementById('invCv'),th=INV_TH[curTh],W=900,H=1150;cv.width=W;cv.height=H;
    var x=cv.getContext('2d'),g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,th[1]);g.addColorStop(1,th[2]);x.fillStyle=g;x.fillRect(0,0,W,H);
    var txCol=th[4]||'#FFFFFF';x.textAlign='center';x.strokeStyle=th[3];x.lineWidth=5;x.strokeRect(42,42,W-84,H-84);
    function drawInvText(t,y,sz,w,col){x.font=(w||'700')+' '+sz+'px -apple-system,system-ui,sans-serif';x.fillStyle=col||txCol;x.fillText(t,W/2,y)}
    drawInvText(String(S.cafe||'').toUpperCase(),130,32,'700',th[3]);
    var gst=val('invGuest').trim();
    drawInvText(gst?'Dear '+gst+',':'You Are Invited',270,gst?48:58,'700',txCol);
    drawInvText((b.occ||'Party')+' Celebration',390,50,'700',th[3]);
    drawInvText('Hosted by '+b.name,470,32,'500',txCol);
    drawInvText(dlabel(b.date),600,44,'700',txCol);
    drawInvText(t12(b.start)+' – '+t12(b.start+b.dur),670,36,'500',txCol);
    drawInvText(S.cafe,740,28,'500',txCol);
    if(S.loc&&window.qrcode){
      var qr=qrcode(0,'M');qr.addData(S.loc);qr.make();
      var n=qr.getModuleCount(),cs=Math.floor(170/n),sz=cs*n,x0=(W-sz)/2,y0=800;
      x.fillStyle='#fff';x.fillRect(x0-10,y0-10,sz+20,sz+20);
      x.fillStyle='#000';for(var r=0;r<n;r++)for(var k=0;k<n;k++)if(qr.isDark(r,k))x.fillRect(x0+k*cs,y0+r*cs,cs,cs);
      drawInvText('Scan for Location',1015,22,'600',th[3]);
    }
    drawInvText('We look forward to celebrating with you',1075,28,'600',th[3]);
  }
  document.getElementById('invTh').onclick=function(e){var bt=e.target.closest('button');if(!bt)return;curTh=+bt.dataset.th;document.querySelectorAll('#invTh button').forEach(function(q){q.classList.toggle('on',q===bt)});draw()};
  document.getElementById('invGuest').oninput=draw;
  document.getElementById('invShareBtn').onclick=function(){
    var cv=document.getElementById('invCv'),tx='You are invited! '+(b.occ||'Party')+'\n'+dlabel(b.date)+', '+t12(b.start)+'\n'+S.cafe+(S.loc?'\nLocation: '+S.loc:'');
    cv.toBlob(function(bl){fileOut(bl,'Invitation-'+b.name.replace(/[^\w]+/g,'_')+'.png','image/png',tx)},'image/png');
  };
  draw();
}
function makeReportPdf(m){
  var run=function(){
    var c=inc(m),te=sumx(m),pr=c.a+c.f-te,W=800,H=1131,cv=document.createElement('canvas');cv.width=W;cv.height=H;
    var g=cv.getContext('2d'),ac=S.rcp.color||'#007AFF',y=60;g.fillStyle='#fff';g.fillRect(0,0,W,H);g.fillStyle=ac;g.fillRect(0,0,W,12);
    function drawRepText(t,x,yy,sz,col,al,wt){g.font=(wt||'')+' '+sz+'px -apple-system,system-ui,sans-serif';g.fillStyle=col;g.textAlign=al||'left';g.fillText(t,x,yy)}
    drawRepText(S.cafe,W/2,y+24,36,ac,'center','700');y+=60;T('Monthly Report — '+mlabel(m),40,y,26,'#000','left','700');y+=30;
    g.fillStyle=pr<0?'#FF3B30':'#34C759';g.fillRect(40,y,W-80,86);T(pr<0?'Loss':'Net Profit',60,y+34,22,'#fff');T('Rs '+Math.abs(pr),60,y+70,34,'#fff','left','700');T('Revenue Rs '+(c.a+c.f)+'  |  Expenses Rs '+te,W-60,y+52,20,'#fff','right');y+=120;
    drawRepText('Cash Mila: Rs '+c.cash+'   |   UPI Mila: Rs '+c.upi,40,y,22,'#000','left','700');y+=44;
    var B=S.bookings.filter(function(b){return String(b.date||'').slice(0,7)===m&&b.status!=='cancelled'}).slice(0,22);
    drawRepText('Bookings ('+B.length+')',40,y,24,ac,'left','700');y+=34;
    B.forEach(function(b){T(dlabel(b.date)+'  '+b.name+' ('+(b.occ||'Party')+')',40,y,19,'#000');T('Paid Rs '+recd(b),W-40,y,19,'#34C759','right','700');y+=30});
    var d=new jspdf.jsPDF({unit:'px',format:[W,H],orientation:'p'});d.addImage(cv.toDataURL('image/jpeg',.92),'JPEG',0,0,W,H);
    fileOut(d.output('blob'),'Report-'+m+'.pdf','application/pdf');
  };
  if(window.jspdf)run();else loadScr(PDFU,function(ok){if(ok)run();else toast('Internet required')});
}
function makeCatPdf(text,after){
  var run=function(){
    var C=S.cat,W=800,H=1131,cv=document.createElement('canvas');cv.width=W;cv.height=H;
    var g=cv.getContext('2d'),ac=S.rcp.color||'#007AFF',y=60;g.fillStyle='#fff';g.fillRect(0,0,W,H);g.fillStyle=ac;g.fillRect(0,0,W,12);
    function drawCatText(t,x,yy,sz,col,al,wt){g.font=(wt||'')+' '+sz+'px -apple-system,system-ui,sans-serif';g.fillStyle=col;g.textAlign=al||'left';g.fillText(t,x,yy)}
    drawCatText(S.cafe,W/2,y+24,36,ac,'center','700');y+=58;T(C.title||'Party Packages',W/2,y,26,'#000','center','700');y+=44;
    C.items.forEach(function(it){T(it.name,45,y,26,'#000','left','700');T(it.price,W-45,y,24,ac,'right','700');y+=32;if(it.desc){T(it.desc,45,y,20,'#6E6E73');y+=34}y+=16});
    var d=new jspdf.jsPDF({unit:'px',format:[W,H],orientation:'p'});d.addImage(cv.toDataURL('image/jpeg',.92),'JPEG',0,0,W,H);
    fileOut(d.output('blob'),'Catalogue-'+String(S.cafe||'cafe').replace(/[^\w]+/g,'_')+'.pdf','application/pdf',text,after);
  };
  if(window.jspdf)run();else loadScr(PDFU,function(ok){if(ok)run();else toast('Internet required')});
}
function exportExcel(){
  var run=function(){
    var X=XLSX,wb=X.utils.book_new();
    function sh(n,rows){X.utils.book_append_sheet(wb,X.utils.aoa_to_sheet(rows),n)}
    sh('Bookings',[['Date','Time','Name','Phone','Guests','Room','Occasion','Total','Advance','Paid','Mode','Status','Note']].concat(S.bookings.map(function(b){return[b.date,t12(b.start),b.name,b.phone||'',b.guests||'',room(b.room).name,b.occ||'',b.total,b.adv||0,recd(b),b.payMode||'UPI',b.status,b.note||'']})));
    sh('Leads',[['Date','Name','Phone','Occasion','Source','Status']].concat(S.leads.map(function(l){return[l.date,l.name,l.phone||'',l.occ,l.src,lst(l)]})));
    sh('Expenses',[['Date','Category','Amount','Mode','Note']].concat(S.exp.map(function(x){return[x.date,x.cat,x.amt,x.mode||'Cash',x.note||'']})));
    fileOut(new Blob([X.write(wb,{type:'array',bookType:'xlsx'})]),'Cafe-Data-'+ymd(new Date())+'.xlsx','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  };
  toast('Creating Excel…');if(window.XLSX)run();else loadScr(XLU,function(ok){if(ok)run();else toast('Internet required')});
}

/* ==================== RENDER & EVENTS ==================== */


