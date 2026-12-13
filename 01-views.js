function vToday(){
  var L=S.bookings.filter(function(b){return b.date===date}).sort(function(a,b){return a.start-b.start});
  var A=L.filter(function(b){return b.status!=='cancelled'});
  var got=0,due=0;A.forEach(function(b){got+=(b.adv||0)+fin(b);due+=Math.max(0,b.total-(b.adv||0)-fin(b))});
  var newL=S.leads.filter(function(l){return !l.sent&&!l.lost&&!lwon(l)}).length;
  var h='<input id="q" type="search" placeholder="Search name or mobile number" autocomplete="off" style="margin-bottom:10px"><div id="qres"></div>'+vLive()+
    (REQS.length?'<div class="req-banner"><div><b>'+REQS.length+' New Online Booking Request'+(REQS.length>1?'s':'')+'</b><div style="font-size:12px;opacity:.9">'+esc(REQS[0].name)+' · '+dlabel(REQS[0].date)+'</div></div><button data-a="openReqs">Review</button></div>':'')+
    (function(){var tm=shift(ymd(new Date()),1),TL=S.bookings.filter(function(b){return b.date===tm&&b.status==='confirmed'&&!b.remSent});return TL.length?'<div class="rem-banner"><span style="font-size:13px"><b>Kal ki '+TL.length+' parties</b> — Reminder baki hai</span><button data-a="openRems">Send</button></div>':''})()+
    (newL?'<div class="card" style="padding:11px 14px;display:flex;justify-content:space-between;align-items:center"><span style="font-size:13.5px"><b>'+newL+'</b> new leads waiting</span><button data-t="leads" style="padding:6px 12px;font-size:12px;background:var(--blue);color:#fff">View</button></div>':'')+
    '<div class="row" style="margin-bottom:10px"><button data-a="pv" style="padding:9px 13px">‹</button><input type="date" id="dt" value="'+date+'" style="flex:1;text-align:center;font-weight:600"><button data-a="nx" style="padding:9px 13px">›</button><button data-a="td" style="padding:9px 12px">Aaj</button></div>'+
    '<div class="qpills"><button data-a="openCal">Calendar</button><button data-a="openTL">Timeline</button><button data-a="samaan">Samaan List</button></div>'+
    '<div class="stats"><div class="st"><b>'+A.length+'</b><span>Bookings</span></div><div class="st"><b style="color:var(--green)">₹'+got+'</b><span>Mila</span></div><div class="st"><b style="color:var(--orange)">₹'+due+'</b><span>Baaki</span></div></div>';

  if(!L.length)return h+'<div class="card empty"><b>'+dlabel(date)+' khali hai</b><br><small>Neeche + dabakar nayi booking jodo</small></div>';
  return h+L.map(function(b){
    var x=b.status==='cancelled',d=b.status==='done',paid=(b.adv||0)+fin(b),bal=Math.max(0,b.total-paid),p=pkg(b.pkg);
    var vis=custVisits(b),vipHtml=vis.length>=2?'<span class="vip" data-a="vip" data-i="'+b.id+'">VIP '+vis.length+'x</span>':'';
    var R=b.ref===undefined?Math.round((b.adv||0)*rfp()/100):b.ref;
    var holdHtml=(!x&&b.status==='confirmed'&&(b.adv||0)===0&&b.total>0)?'<span class="tag wn">Advance Pending</span>':'';
    var t=t12(b.start).split(' ');
    return '<div class="bk'+(x?' x':'')+'"><div class="bkh"><div class="bkt"><b>'+t[0]+'</b><small>'+t[1]+' · '+(b.dur/60)+'h</small></div>'+
      '<div class="bkb"><h3>'+esc(b.name)+' '+vipHtml+'</h3><p>'+esc(room(b.room).name)+(b.occ?' · '+esc(b.occ):'')+(b.guests?' · '+b.guests+' guests':'')+(p?' · '+esc(p.name):'')+'</p>'+
      (b.phone?'<p style="font-size:12px">'+esc(b.phone)+'</p>':'')+
      (b.note?'<p style="color:var(--tx);margin-top:4px;font-size:13px">Note: '+esc(b.note)+'</p>':'')+
      (x?'<span class="tag bd">Cancelled</span>'+(b.adv>0?'<p style="font-size:12px">Refund ₹'+R+' · Kept ₹'+(b.adv-R)+'</p><div class="chips"><button data-a="rfa" data-i="'+b.id+'">Full Refund</button><button data-a="rfk" data-i="'+b.id+'">Keep Full</button></div>':''):'')+
      (d?'<span class="tag ok">Completed</span>':'')+holdHtml+(b.t0&&!b.tend&&!x?'<span class="tag ok">Live</span>':'')+
      '</div></div>'+
      (!x?'<div class="mbar"><i style="width:'+(b.total>0?Math.min(100,Math.round(paid/b.total*100)):100)+'%"></i></div><div class="mrow"><span style="color:var(--green)">Mila ₹'+paid+' ('+(b.payMode||'UPI')+')</span><span style="color:var(--orange)">'+(bal>0?'Baaki ₹'+bal:'Paid')+'</span></div>':'')+
      '<div class="bka">'+(!x?'<button class="m" data-a="bill" data-i="'+b.id+'">'+(bal>0?'Bill / Paid':'Bill / Add-on')+'</button><button class="w" data-a="wc" data-i="'+b.id+'">WhatsApp</button>':'<button data-a="re" data-i="'+b.id+'">Restore</button>')+'<button class="k" data-a="more" data-i="'+b.id+'">⋯</button></div></div>';
  }).join('');
}

function openCalendarSheet(){
  var f=new Date(calm+'-01T00:00'),n2=new Date(f.getFullYear(),f.getMonth()+1,0).getDate(),off=(f.getDay()+6)%7,td=ymd(new Date()),c='';
  ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].forEach(function(x){c+='<small>'+x+'</small>'});
  for(var j=0;j<off;j++)c+='<button class="e"></button>';
  for(var d2=1;d2<=n2;d2++){
    var k2=calm+'-'+('0'+d2).slice(-2),m=S.bookings.filter(function(b){return b.date===k2&&b.status!=='cancelled'}).length;
    c+='<button class="'+(m>2?'c3':m?'c'+m:'')+(k2===td?' td':'')+(k2===date?' on':'')+'" data-a="cd" data-i="'+k2+'">'+d2+'<i>'+(m||'')+'</i></button>';
  }
  openSh('<h2>Calendar Heatmap</h2><div class="row" style="margin-bottom:8px"><button data-a="cmp">‹</button><b style="flex:1;text-align:center">'+mlabel(calm)+'</b><button data-a="cmn">›</button></div><div class="cal">'+c+'</div>');
}
function openTimelineSheet(){
  var L=S.bookings.filter(function(b){return b.date===date&&b.status!=='cancelled'}),lo=whOpen(),hi=whClose();
  L.forEach(function(b){lo=Math.min(lo,Math.floor(b.start/60)*60);hi=Math.max(hi,Math.ceil((b.start+b.dur)/60)*60)});
  var span=hi-lo,ticks='';
  for(var m=lo;m<=hi;m+=180)ticks+='<span style="left:'+(m-lo)/span*100+'%;transform:translateX('+(m===lo?'0':m>=hi-30?'-100%':'-50%')+')">'+fr(m)+'</span>';
  var h='<h2>'+dlabel(date)+' Timeline</h2><div class="tk">'+ticks+'</div>';
  S.rooms.forEach(function(r){
    var RB=L.filter(function(b){return b.room===r.id}).sort(function(a,b){return a.start-b.start}),cur=lo,F=[];
    RB.forEach(function(b){if(b.start>cur)F.push([cur,b.start]);cur=Math.max(cur,b.start+b.dur)});
    if(cur<hi)F.push([cur,hi]);
    h+='<p style="margin:10px 0 4px;font-weight:600;font-size:13.5px">'+esc(r.name)+'</p><div class="track">'+RB.map(function(b){return '<div class="blk" style="left:'+(b.start-lo)/span*100+'%;width:'+b.dur/span*100+'%;background:'+rcol(r.id)+'">'+esc(b.name)+'</div>'}).join('')+'</div><div class="chips">'+F.filter(function(x){return x[1]-x[0]>=60}).map(function(x){return '<button data-a="fs" data-r="'+r.id+'" data-m="'+x[0]+'">+ '+fr(x[0])+'–'+fr(x[1])+'</button>'}).join('')+'</div>';
  });
  openSh(h+'<div class="g2" style="margin-top:14px"><button class="wa" data-a="fsw">Share Free Slots</button><button class="pri" style="margin:0" data-a="sm">Owner Summary</button></div>');
}

function vLeads(){
  var mo=ymd(new Date()).slice(0,7);
  var L=S.leads.filter(function(l){return lper==='a'||String(l.date||'').slice(0,7)===mo}).reverse().sort(function(a,b){var r={f:0,n:1,s:2,w:3,x:4};return r[lst(a)]-r[lst(b)]});
  var sn=L.filter(function(l){return l.sent}).length,w=L.filter(lwon).length,src={};
  L.forEach(function(l){var s=src[l.src]||(src[l.src]=[0,0]);s[0]++;if(lwon(l))s[1]++});
  var FL=lf==='all'?L:L.filter(function(l){return lst(l)===lf});
  var FK=[['all','Sab'],['n','Naye'],['f','Follow-up'],['s','Sent'],['w','Booked']];
  var h='<div class="seg s2"><button class="'+(lper==='m'?'on':'')+'" data-a="lp" data-i="m">Is Mahine</button><button class="'+(lper==='a'?'on':'')+'" data-a="lp" data-i="a">Sab</button></div>'+
    '<div class="stats s4"><div class="st"><b>'+L.length+'</b><span>Lead</span></div><div class="st"><b>'+sn+'</b><span>Sent</span></div><div class="st"><b style="color:var(--green)">'+w+'</b><span>Book</span></div><div class="st"><b>'+(L.length?Math.round(w/L.length*100):0)+'%</b><span>Conv</span></div></div>'+
    '<div class="card"><h2>Nayi Lead</h2><div class="g2"><input id="l_name" placeholder="Name"><input id="l_phone" type="tel" placeholder="WhatsApp Number"></div><div class="g2" style="margin-top:8px"><select id="l_occ"><option>Birthday</option><option>Anniversary</option><option>Kitty / Get-together</option><option>Baby shower</option><option>Proposal</option><option>Dusra</option></select><select id="l_src">'+SRC.map(function(o){return '<option>'+o+'</option>'}).join('')+'</select></div><button class="pri wa" data-a="las">Add Lead &amp; Send Inquiry</button><button style="width:100%;margin-top:7px" data-a="la">Save Only</button></div>'+
    '<div class="chips" style="margin-bottom:10px">'+FK.map(function(k){var c=k[0]==='all'?L.length:L.filter(function(l){return lst(l)===k[0]}).length;return '<button class="'+(lf===k[0]?'on':'')+'" data-a="lf" data-i="'+k[0]+'">'+k[1]+' '+c+'</button>'}).join('')+'</div>';

  h+=FL.length?FL.map(function(l){
    var won=lwon(l),st=won?'<span class="tag ok">Booked</span>':l.lost?'<span class="tag">Lost</span>':lst(l)==='f'?'<span class="tag wn">Follow-up Due</span>':l.sent?'<span class="tag">Msg Sent</span>':'<span class="tag wn">New</span>';
    return '<div class="bk"><div class="bkb"><h3>'+esc(l.name)+'</h3><p>'+esc(l.phone||'No phone')+' · '+esc(l.occ)+' · '+esc(l.src)+'</p>'+(l.note?'<p style="color:var(--tx);font-size:12.5px;margin-top:3px">Note: '+esc(l.note)+'</p>':'')+st+'</div>'+
      '<div class="chips" style="margin-top:10px"><button data-a="led" data-i="'+l.id+'">Edit</button>'+(!won?'<button style="background:var(--blue);color:#fff" data-a="lb" data-i="'+l.id+'">Book</button><button class="wa" data-a="lm" data-i="'+l.id+'">Inquiry</button>'+(S.cat.items.length?'<button class="wa" data-a="lcat" data-i="'+l.id+'">+Catalogue</button>':'')+(l.phone?'<button data-a="qr" data-i="'+l.id+'">Quick Reply</button>':'')+(!l.lost?'<button data-a="ll" data-i="'+l.id+'">Lost</button>':''):'')+(l.phone?'<button data-a="lsc" data-i="'+l.id+'">Contact</button>':'')+'<button style="color:var(--red)" data-a="ld" data-i="'+l.id+'">Delete</button></div></div>';
  }).join(''):'<div class="card empty">No leads in this filter.</div>';

  if(Object.keys(src).length)h+='<div class="card"><h2>Source Report</h2>'+Object.keys(src).map(function(k){return '<div class="li"><span>'+esc(k)+'</span><span><b>'+src[k][0]+'</b> leads · <b style="color:var(--green)">'+src[k][1]+'</b> booked</span></div>'}).join('')+'</div>';
  return h;
}

function vAcc(){
  if(staffMode)return vLocked();
  var seg='<div class="seg s3"><button class="'+(accTab==='sum'?'on':'')+'" data-a="at" data-i="sum">Summary</button><button class="'+(accTab==='fix'?'on':'')+'" data-a="at" data-i="fix">Fix Kharche</button><button class="'+(accTab==='grow'?'on':'')+'" data-a="at" data-i="grow">Growth</button></div>';
  if(accTab==='fix'){
    return seg+'<div class="grp">'+(S.rec.length?S.rec.map(function(r){return '<div class="grow"><div class="g-lbl">'+esc(r.cat)+'<small>₹'+r.amt+' · '+(r.mode||'UPI')+(r.note?' · '+esc(r.note):'')+'</small></div><div class="sw'+(r.paused?'':' on')+'" data-a="rpau" data-i="'+r.id+'"></div><button data-a="rrm" data-i="'+r.id+'" style="padding:6px 10px;color:var(--red)">×</button></div>'}).join(''):'<p class="empty">Koi fix kharcha nahi hai.</p>')+'</div>'+
      '<div class="card"><h2>Add Fix Monthly Expense</h2><label>Category</label><select id="r_cat">'+CATS.map(function(q){return '<option>'+q+'</option>'}).join('')+'</select><div class="g2"><div><label>Amount ₹</label><input id="r_amt" type="number"></div><div><label>Mode</label><select id="r_mode"><option>UPI</option><option>Cash</option></select></div></div><label>Note</label><input id="r_note" placeholder="Optional"><button class="pri" data-a="rad">Add Fix Expense</button></div>';
  }
  if(accTab==='grow')return seg+vGrow();

  var m=acm,c=inc(m),E=exs(m),te=sumx(m),pr=c.a+c.f-te,cat={},cashOut=0,upiOut=0;
  E.forEach(function(x){cat[x.cat]=(cat[x.cat]||0)+x.amt;if(x.mode==='Cash')cashOut+=x.amt;else upiOut+=x.amt});
  var ms=[5,4,3,2,1,0].map(function(i){return mshift(m,-i)}),vals=ms.map(function(k){var q=inc(k);return[q.a+q.f,sumx(k)]});
  var mx=Math.max(1,Math.max.apply(null,vals.map(function(v){return Math.max(v[0],v[1])})));

  return seg+
    '<div class="row" style="margin-bottom:10px"><button data-a="mp">‹</button><b style="flex:1;text-align:center">'+mlabel(m)+'</b><button data-a="mn">›</button></div>'+
    '<div class="card" style="background:var(--blue);color:#fff"><small style="opacity:.85">Net Profit</small><div style="font-size:36px;font-weight:700;letter-spacing:-.03em;line-height:1.1">₹'+pr+'</div><small>Kamai ₹'+(c.a+c.f)+' − Kharcha ₹'+te+'</small></div>'+
    '<div class="g2" style="margin-bottom:10px"><div class="st"><b style="color:var(--green)">₹'+(c.cash-cashOut)+'</b><span>Cash (Galla Net)</span></div><div class="st"><b style="color:var(--blue)">₹'+(c.upi-upiOut)+'</b><span>UPI / Bank Net</span></div></div>'+
    '<div class="stats"><div class="st"><b>₹'+c.a+'</b><span>Advance</span></div><div class="st"><b>₹'+c.f+'</b><span>Balance</span></div><div class="st"><b>₹'+te+'</b><span>Kharcha</span></div></div>'+
    '<div class="card"><h2>6-Month Trend</h2><div class="bars">'+ms.map(function(k,i){return '<div class="bar2"><div class="pr"><i style="height:'+Math.round(vals[i][0]/mx*100)+'%"></i><i class="e" style="height:'+Math.round(vals[i][1]/mx*100)+'%"></i></div><span>'+MN[+k.slice(5)-1]+'</span></div>'}).join('')+'</div><button class="pri" style="margin-top:4px" data-a="rep">Download '+mlabel(m)+' Report PDF</button></div>'+
    '<div class="card"><h2>Add Expense</h2><div class="g2"><div><label>Date</label><input id="x_date" type="date" value="'+ymd(new Date())+'"></div><div><label>Amount ₹</label><input id="x_amt" type="number"></div></div><div class="g2"><div><label>Category</label><select id="x_cat">'+CATS.map(function(q){return '<option>'+q+'</option>'}).join('')+'</select></div><div><label>Mode</label><select id="x_mode"><option>Cash</option><option>UPI</option></select></div></div><label>Note</label><input id="x_note"><button class="pri" data-a="ex">Add Expense</button></div>'+
    (E.length?'<div class="card"><h2>Expenses</h2>'+E.slice().sort(function(a,b){return a.date<b.date?1:-1}).map(function(x){return '<div class="li"><span>'+dlabel(x.date)+' · <b>'+esc(x.cat)+'</b> ('+(x.mode||'Cash')+')'+(x.note?' · '+esc(x.note):'')+'<br><b>₹'+x.amt+'</b></span><button style="color:var(--red)" data-a="xd" data-i="'+x.id+'">Delete</button></div>'}).join('')+'</div>':'');
}

function nthDow(y,mo,dw,n){var d=new Date(y,mo,1),c=0;for(var j=0;j<40;j++){if(d.getDay()===dw&&++c===n)return d;d.setDate(d.getDate()+1)}return d}
function fests(){
  var T=dd(ymd(new Date())),y=T.getFullYear(),L=[];
  [y,y+1].forEach(function(Y){[['Valentine Day',new Date(Y,1,14)],['Womens Day',new Date(Y,2,8)],['Mothers Day',nthDow(Y,4,0,2)],['Fathers Day',nthDow(Y,5,0,3)],['Friendship Day',nthDow(Y,7,0,1)],['Childrens Day',new Date(Y,10,14)],['Christmas',new Date(Y,11,25)],['New Year Eve',new Date(Y,11,31)]].forEach(function(x){L.push({n:x[0],d:ymd(x[1])})})});
  (S.fest||[]).forEach(function(f){L.push({n:f.name,d:f.date})});
  return L.filter(function(f){f.k=Math.round((dd(f.d)-T)/864e5);return f.k>=0&&f.k<=30}).sort(function(a,b){return a.k-b.k});
}
function topOf(o){var bk=null,bv=0;for(var k in o)if(o[k]>bv){bv=o[k];bk=k}return bk===null?null:[bk,bv]}
function vGrow(){
  var today=ymd(new Date()),T=dd(today),B=S.bookings.filter(function(b){return b.status!=='cancelled'}),seen={},W=[];
  B.forEach(function(b){var ph=digits(b.phone);if(!ph||b.date>=today)return;var o=dd(b.date),n=new Date(T.getFullYear(),o.getMonth(),o.getDate());if(n<T)n.setFullYear(T.getFullYear()+1);var days=Math.round((n-T)/864e5);if(days>10)return;var k=ph+'-'+b.date.slice(5);if(seen[k])return;seen[k]=1;W.push({b:b,days:days,key:k+'-'+n.getFullYear(),n:ymd(n)})});
  W.sort(function(a,b){return a.days-b.days});

  var F=fests(),h='<div class="card"><h2>Upcoming Festivals</h2>'+(F.length?F.map(function(f){return '<div class="li"><span><b>'+esc(f.n)+'</b><br><small>'+f.k+' din baad ('+dlabel(f.d)+')</small></span><button class="wa" data-a="fo" data-n="'+encodeURIComponent(f.n)+'">Offer</button></div>'}).join(''):'<p class="hint">Agle 30 din me koi festival nahi.</p>')+'</div>';
  h+='<div class="card"><h2>Wapas Bulao (Anniversary)</h2>'+(W.length?W.map(function(w){var s=S.sent[w.key];return '<div class="li"><span><b>'+esc(w.b.name)+'</b> · '+esc(w.b.occ||'Party')+'<br><small>'+dlabel(w.n)+'</small></span><button class="wa" data-a="wm" data-i="'+w.b.id+'" data-k="'+w.key+'">'+(s?'Resend':'WA Msg')+'</button></div>'}).join(''):'<p class="hint">Agle 10 din me koi saalgirah nahi.</p>')+'</div>';
  if(B.length>=3){
    var rev=0,mo=[0,0,0,0,0,0,0,0,0,0,0,0],wd=[0,0,0,0,0,0,0],oc={},pk={},cu={};
    B.forEach(function(b){var d=dd(b.date),p=pkg(b.pkg),ph=digits(b.phone);rev+=b.total;mo[d.getMonth()]++;wd[d.getDay()]++;oc[b.occ||'Dusra']=(oc[b.occ||'Dusra']||0)+1;if(p)pk[p.name]=(pk[p.name]||0)+1;if(ph)cu[ph]=(cu[ph]||0)+1});
    var np=Object.keys(cu),rp=np.filter(function(k){return cu[k]>1}).length,mx=Math.max(1,Math.max.apply(null,mo));
    var bm=mo.indexOf(mx),bw=wd.indexOf(Math.max.apply(null,wd)),to=topOf(oc),tp=topOf(pk);
    h+='<div class="card"><h2>Business Analysis</h2><div class="stats"><div class="st"><b>'+B.length+'</b><span>Bookings</span></div><div class="st"><b>₹'+rev+'</b><span>Revenue</span></div><div class="st"><b>₹'+Math.round(rev/B.length)+'</b><span>Avg Bill</span></div></div>'+
      '<div class="bars">'+mo.map(function(v,i){return '<div class="bar"><i style="height:'+Math.round(v/mx*100)+'%"></i><span>'+MN[i]+'</span></div>'}).join('')+'</div>'+
      '<p class="hint">Peak Month: <b>'+MN[bm]+'</b> · Peak Day: <b>'+WN[bw]+'</b>'+(to?' · Top: <b>'+esc(to[0])+'</b>':'')+(tp?' · Best Package: <b>'+esc(tp[0])+'</b>':'')+(np.length?' · Repeat: <b>'+Math.round(rp/np.length*100)+'%</b>':'')+'</p></div>';
  }
  var cseen={},CL=[];S.bookings.slice().sort(function(a,b){return a.date<b.date?1:-1}).forEach(function(b){var p=digits(b.phone);if(p&&!cseen[p]){cseen[p]=1;CL.push(b)}});
  h+='<div class="card"><h2>Offer Broadcast ('+CL.length+')</h2><textarea id="bc_txt" rows="3">'+esc(S.bc||'Namaste {naam} ji! {cafe} me special party offer chal raha hai. Book karne ke liye reply karein.')+'</textarea>'+CL.slice(0,25).map(function(b){return '<div class="li"><span>'+esc(b.name)+'</span><button class="wa" data-a="bw" data-i="'+b.id+'">Send</button></div>'}).join('')+'</div>';
  return h;
}

/* ==================== iPhone PUSH-SLIDE SETTINGS ==================== */

