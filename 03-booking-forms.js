function openBookingForm(prefill){
  var b=editId?find(editId):null;
  b=b||Object.assign({date:date,start:1080,dur:120,room:(S.rooms[0]||{}).id||'',pkg:'',total:0,disc:0,adv:0,payMode:'UPI',name:'',phone:'',guests:'',occ:'Birthday',note:''},prefill||{});
  var tot=b.disc?(b.gross!==undefined?b.gross:b.total+b.disc):b.total;
  openSh(
    '<h2><span><button type="button" data-a="closeSheetSafe" style="padding:5px 10px;font-size:12px;margin-right:6px;background:var(--sf2);color:var(--tx)">← Back</button>'+(editId?'Edit Booking':'Nayi Booking')+'</span> <button type="button" style="padding:6px 12px;font-size:12px;background:rgba(0,122,255,.12);color:var(--blue)" data-a="voice">Voice Fill</button></h2>'+
    '<div class="card"><div class="g2"><div><label style="margin-top:0">Customer Name *</label><input id="f_name" value="'+esc(b.name)+'"></div><div><label style="margin-top:0">Mobile / WhatsApp</label><input id="f_phone" type="tel" value="'+esc(b.phone)+'"></div></div><div id="cust"></div><div class="g2"><div><label>Guests Count</label><input id="f_guests" type="number" placeholder="e.g. 15" value="'+esc(b.guests||'')+'"></div><div><label>Occasion</label><select id="f_occ">'+['Birthday','Anniversary','Kitty / Get-together','Baby shower','Proposal','Dusra'].map(function(o){return '<option'+(o===b.occ?' selected':'')+'>'+o+'</option>'}).join('')+'</select></div></div></div>'+
    '<div class="card"><div class="g2"><div><label style="margin-top:0">Date</label><input id="f_date" type="date" value="'+b.date+'"></div><div><label style="margin-top:0">Room</label><select id="f_room">'+S.rooms.map(function(r){return '<option value="'+r.id+'"'+(r.id===b.room?' selected':'')+'>'+esc(r.name)+'</option>'}).join('')+'</select></div></div><div class="g2"><div><label>Start Time</label><input id="f_time" type="time" value="'+hm(b.start)+'"></div><div><label>Duration</label><select id="f_dur">'+[60,90,120,150,180,240].map(function(d){return '<option value="'+d+'"'+(d===b.dur?' selected':'')+'>'+(d/60)+' Hour</option>'}).join('')+'</select></div></div><div id="slots" class="slots"></div><div id="slotCheck"></div></div>'+
    '<div class="card"><label style="margin-top:0">Decoration Package</label><select id="f_pkg"><option value="">None</option>'+S.packages.map(function(p){return '<option value="'+p.id+'"'+(p.id===b.pkg?' selected':'')+'>'+esc(p.name)+' (₹'+p.price+')</option>'}).join('')+'</select>'+(S.addons.length?'<label>Extra Add-ons</label><div class="chips">'+S.addons.map(function(a){return '<button type="button" data-a="ao" data-i="'+a.id+'">+ '+esc(a.name)+' ₹'+a.price+'</button>'}).join('')+'</div>':'')+'<div class="g3"><div><label>Total ₹</label><input id="f_total" type="number" value="'+tot+'"></div><div><label>Advance ₹</label><input id="f_adv" type="number" value="'+(b.adv||0)+'"></div><div><label>Mode</label><select id="f_mode"><option'+(b.payMode==='UPI'?' selected':'')+'>UPI</option><option'+(b.payMode==='Cash'?' selected':'')+'>Cash</option></select></div></div><div class="g2"><div><label>Discount ₹</label><input id="f_disc" type="number" value="'+(b.disc||0)+'"></div><div><label>Net / Baaki</label><div id="f_net" style="padding:11px;background:var(--bg);border-radius:12px;font-weight:600;font-size:13px"></div></div></div>'+(S.coupons.length?'<div class="row" style="margin-top:8px"><input id="f_cpn" placeholder="Coupon code"><button type="button" data-a="cp">Apply</button></div>':'')+'<label>Notes (Cake name, flavor, balloons — goes to Samaan List)</label><textarea id="f_note" rows="2" placeholder="1kg Chocolate Truffle, Happy Bday Riya">'+esc(b.note)+'</textarea></div>'+
    '<button class="pri" style="margin-top:0" data-a="sv">Save Booking</button>'
  );
  checkSlotUI();updNet();custHint();
}
function updNet(){
  var n=document.getElementById('f_net');if(!n)return;
  var tot=+val('f_total')||0,d=Math.min(Math.max(0,+val('f_disc')||0),tot),net=Math.max(0,tot-d),due=Math.max(0,net-(+val('f_adv')||0));
  n.textContent='Net ₹'+net+' · Baaki ₹'+due;
}
function checkSlotUI(){
  var box=document.getElementById('slotCheck'),g=document.getElementById('slots');if(!box||!g)return;
  var d=val('f_date'),rm=val('f_room'),st=tmin(val('f_time')),du=+val('f_dur')||120;
  var B=S.bookings.filter(function(b){return b.id!==editId&&b.date===d&&b.room===rm&&b.status!=='cancelled'}),H='';
  for(var m=whOpen();m+du<=whClose();m+=60){
    var inb=B.find(function(b){return m>=b.start&&m<b.start+b.dur}),c=inb?'busy':hardClashOf(d,rm,m,du,editId)?'near':'';
    H+='<button type="button" class="'+c+(m===st?' on':'')+'" data-a="slot" data-i="'+m+'">'+fr(m)+(inb?'<small>'+esc(inb.name)+'</small>':'')+'</button>';
  }
  g.innerHTML=H;
  var hcl=hardClashOf(d,rm,st,du,editId);
  if(hcl){
    var sugs=suggestSlots(d,rm,st,du,editId);
    box.innerHTML='<div class="stbox no">Conflict with '+esc(hcl.name)+' ('+fr(hcl.start)+'–'+fr(hcl.start+hcl.dur)+')</div>'+
      (sugs.length?'<div class="sug"><small>Next Available Slots (Tap to select):</small><div class="chips">'+sugs.map(function(s){return '<button type="button" data-a="pickSug" data-r="'+s.rm+'" data-m="'+s.m+'">'+esc(s.lbl)+'</button>'}).join('')+'</div></div>':'');
    return;
  }
  var gcl=gp()>0?clashOf(d,rm,st,du,editId):null;
  if(gcl){
    box.innerHTML='<div class="stbox wn">Back-to-back ('+esc(gcl.name)+' '+fr(gcl.start)+'–'+fr(gcl.start+gcl.dur)+'): Safai gap kam hai, par aap save kar sakte ho.</div>';
    return;
  }
  if(!isWithinHours(st,du)){box.innerHTML='<div class="stbox wn">Outside working hours ('+fr(whOpen())+' – '+fr(whClose())+') — aap chahein to save kar sakte ho.</div>';return}
  box.innerHTML='<div class="stbox ok">'+fr(st)+' – '+fr(st+du)+' Available</div>';
}
function custHint(){
  var h=document.getElementById('cust');if(!h)return;
  var d=digits(val('f_phone')).slice(-10);if(d.length<10){h.innerHTML='';return}
  var L=S.bookings.filter(function(b){return digits(b.phone).slice(-10)===d&&b.id!==editId}).sort(function(a,b){return a.date<b.date?1:-1});
  if(!L.length){h.innerHTML='';return}
  var l=L[0],nm=document.getElementById('f_name');if(nm&&!nm.value.trim())nm.value=l.name;
  h.innerHTML='<p class="hint" style="color:var(--orange)">Repeat Customer ('+L.length+'x): '+esc(l.name)+' <button type="button" data-a="cu" data-i="'+l.id+'" style="padding:3px 9px;font-size:11.5px;margin-left:4px">Fill Previous</button></p>';
}
function startVoice(){
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){toast('Voice not supported on this browser');return}
  var r=new SR();r.lang='hi-IN';toast('Listening… "Rohan birthday 7 baje 3500 total 1000 advance"');
  r.onresult=function(e){
    var tx=e.results[0][0].transcript;toast('Heard: '+tx);
    var mTot=tx.match(/(\d{3,5})\s*(total|rupay|rs)/i),mAdv=tx.match(/(\d{3,5})\s*advance/i),mHr=tx.match(/(\d{1,2})\s*(baje|pm|am)/i),mPh=tx.match(/(\d{10})/);
    if(mTot)document.getElementById('f_total').value=mTot[1];
    if(mAdv)document.getElementById('f_adv').value=mAdv[1];
    if(mPh)document.getElementById('f_phone').value=mPh[1];
    if(mHr){var h=+mHr[1];if(h<=10)h+=12;document.getElementById('f_time').value=hm(h*60);checkSlotUI()}
    if(/anniversary/i.test(tx))document.getElementById('f_occ').value='Anniversary';
    if(/cash/i.test(tx))document.getElementById('f_mode').value='Cash';
    if(!val('f_name'))document.getElementById('f_name').value=tx.split(' ')[0];
    updNet();custHint();
  };
  r.start();
}

/* ==================== PDF, INVITE STUDIO, EXCEL ==================== */

