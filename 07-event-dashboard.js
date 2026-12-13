function ownerModes(){var m=(typeof S!=='undefined'&&S)?S.modes:'';return (m==='cafe'||m==='event')?m:'both'}
function enforceModes(){
  var om=ownerModes();
  var cB=document.getElementById('modeCafeBtn'),eB=document.getElementById('modeEventBtn');
  if(cB)cB.style.display=(om==='event')?'none':'';
  if(eB)eB.style.display=(om==='cafe')?'none':'';
  var pb=document.querySelector('[data-a="pubOpen"]');
  if(pb)pb.style.display=(om==='event')?'none':'';
  var want=(om==='cafe')?'cafe':(om==='event')?'event':null;
  if(want&&typeof dashMode!=='undefined'&&dashMode!==want){dashMode=want;if(typeof applyDashMode==='function')applyDashMode();}
}
function syncEvDock(){
  try{enforceModes()}catch(e){}
  try{
    var _cy=evCurYm();
    if(_cy!==_evLastYm){
      _evLastYm=_cy;
      if(evMonthAuto&&evMonth!==_cy){evMonth=_cy;if(dashMode==='event')renderEventMode();}
    }
  }catch(e){}
  var dock=document.getElementById('evBottomDock');
  var isEv=(typeof dashMode!=='undefined'&&dashMode==='event');
  if(!dock)return;
  dock.classList.toggle('show',isEv);
  dock.querySelectorAll('[data-evdock]').forEach(function(b){
    b.classList.toggle('on',b.dataset.evdock===evSubTab);
  });
  var pc=(S&&Array.isArray(S.events))?S.events.filter(evIsPendingReq).length:0;
  var hb=dock.querySelector('[data-evdock="orders"]');
  if(hb)hb.setAttribute('data-badge',String(pc));
}
function applyDashMode(){
  var bar=document.getElementById('modeSwitchBar');
  var evWrap=document.getElementById('eventModeWrap');
  var mainApp=document.getElementById('app');
  var navEl=document.getElementById('nav');
  var trEl=document.getElementById('trial');
  var bcEl=document.getElementById('bc');
  var cBtn=document.getElementById('modeCafeBtn'),eBtn=document.getElementById('modeEventBtn');
  if(bar)bar.style.display='flex';
  var isEv=(dashMode==='event');
  if(cBtn){cBtn.style.background=isEv?'var(--bg)':'var(--blue)';cBtn.style.color=isEv?'var(--tx)':'#fff';}
  if(eBtn){eBtn.style.background=isEv?'var(--purple)':'var(--bg)';eBtn.style.color=isEv?'#fff':'var(--tx)';}
  if(evWrap)evWrap.style.display=isEv?'block':'none';
  if(mainApp){mainApp.style.display=isEv?'none':'block';}
  if(navEl)navEl.style.display=isEv?'none':'';
  if(trEl)trEl.style.display=isEv?'none':'';
  if(bcEl)bcEl.style.display=isEv?'none':'';
  if(isEv&&typeof renderEventMode==='function')renderEventMode();
}


var evSubTab='orders';
function ensureEvExp(){
  if(S&&!Array.isArray(S.evExpenses))S.evExpenses=[];
}
function recordQuoteVersion(ev, reasonNote){
  if(!ev)return;
  if(!Array.isArray(ev.quoteHistory))ev.quoteHistory=[];
  var prev=ev.quoteHistory.length?ev.quoteHistory[ev.quoteHistory.length-1]:null;
  var verNum=(ev.quoteHistory.length||0)+1;
  var itemsArr=(Array.isArray(ev.items)?ev.items:[]).map(function(it){
    return {name:String((it&&it.name)||'').trim(),price:+(it&&it.price)||0};
  }).filter(function(it){return it.name||it.price>0;});
  var snap={
    v:verNum,
    at:new Date().toLocaleString([],{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}),
    budget:+(ev.budget||0)||0,
    paid:+(ev.paid||0)||0,
    decor:String(ev.decorSummary||'').trim(),
    balloon:String(ev.balloonNote||'').trim(),
    itemsCount:itemsArr.length,
    itemsSum:itemsArr.reduce(function(a,b){return a+(+b.price||0)},0),
    changes:[]
  };
  if(!prev){
    snap.changes.push('Initial quotation (v1)');
  }else{
    if(prev.budget!==snap.budget){
      var diff=snap.budget-prev.budget;
      snap.changes.push('Budget ₹'+prev.budget.toLocaleString('en-IN')+' -> ₹'+snap.budget.toLocaleString('en-IN')+' ('+(diff>=0?'+':'')+'₹'+diff.toLocaleString('en-IN')+')');
    }
    if(prev.itemsSum!==snap.itemsSum||prev.itemsCount!==snap.itemsCount){
      snap.changes.push('Items ₹'+snap.itemsSum.toLocaleString('en-IN')+' ('+snap.itemsCount+' items)');
    }
    if(prev.decor!==snap.decor&&snap.decor)snap.changes.push('Decor: '+snap.decor);
    if(prev.balloon!==snap.balloon&&snap.balloon)snap.changes.push('Balloons: '+snap.balloon);
    if(reasonNote&&String(reasonNote).trim())snap.changes.push('Note: '+String(reasonNote).trim());
    if(!snap.changes.length)snap.changes.push('Details updated');
  }
  ev.quoteVer=verNum;
  ev.quoteHistory.push(snap);
}
function buildStyledEventImageDataUrl(ev, kind){
  ensureEvExp();
  var br=getEvBrand(), m=calcEvMetrics(ev);
  var vNum=(ev.quoteVer)||(Array.isArray(ev.quoteHistory)&&ev.quoteHistory.length)||1;
  var validItems=(Array.isArray(ev.items)?ev.items:[]).filter(function(it){
    return it&&(String(it.name||'').trim()||+(it.price||0)>0);
  });
  var cv=document.createElement('canvas');
  cv.width=720; cv.height=960;
  var g=cv.getContext('2d');
  g.fillStyle='#F8FAFC'; g.fillRect(0,0,720,960);
  g.fillStyle='#1E1B4B'; g.fillRect(0,0,720,160);
  g.fillStyle='#4F46E5'; g.fillRect(0,152,720,8);

  g.fillStyle='#FFFFFF';
  g.font='800 28px -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif';
  g.fillText(String(br.name||'Event Studio').slice(0,28),36,66);

  g.fillStyle='#C7D2FE';
  g.font='600 15px -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif';
  g.fillText((kind==='quote'?'QUOTATION · v'+vNum:'FINAL EVENT BILL · '+evInvNo(ev))+(br.phone?'  |  '+br.phone:''),36,102);
  if(br.addr){g.fillText(String(br.addr).slice(0,56),36,128);}

  var y=200;
  g.fillStyle='#FFFFFF'; g.fillRect(32,y-24,656,205);
  g.strokeStyle='#E2E8F0'; g.lineWidth=2; g.strokeRect(32,y-24,656,205);

  g.fillStyle='#0F172A'; g.font='700 18px -apple-system,sans-serif';
  g.fillText('Client: '+(ev.clientName||'Client'),52,y+8);
  g.fillStyle='#475569'; g.font='500 15px -apple-system,sans-serif';
  if(ev.clientPhone)g.fillText('Mobile: '+ev.clientPhone,52,y+36);
  if(ev.eventDate)g.fillText('Date: '+ev.eventDate,52,y+64);
  if(ev.clientAddr)g.fillText('Venue: '+String(ev.clientAddr).slice(0,52),52,y+92);
  if(ev.decorSummary)g.fillText('Event / Decor: '+String(ev.decorSummary).replace(/\s*\n+\s*/g,' · ').slice(0,52),52,y+120);
  if(ev.balloonNote)g.fillText('Occasion: '+String(ev.balloonNote).replace(/\s*\n+\s*/g,' · ').slice(0,52),52,y+148);

  y=428;
  g.fillStyle='#0F172A'; g.font='800 17px -apple-system,sans-serif';
  g.fillText('Items & Details',36,y);
  y+=24;
  if(validItems.length){
    validItems.slice(0,8).forEach(function(it){
      g.fillStyle='#FFFFFF'; g.fillRect(32,y-18,656,36);
      g.fillStyle='#1E293B'; g.font='600 15px -apple-system,sans-serif';
      g.fillText(String(it.name||'Item').slice(0,40),48,y+5);
      g.fillStyle='#0F172A'; g.font='700 15px -apple-system,sans-serif';
      g.fillText('₹'+(+(it.price||0)||0).toLocaleString('en-IN'),560,y+5);
      y+=42;
    });
  }else{
    g.fillStyle='#64748B'; g.font='500 14px -apple-system,sans-serif';
    g.fillText('Event package / quote summary below',48,y+6);
    y+=42;
  }

  y=Math.max(y+14,720);
  g.fillStyle='#FFFFFF'; g.fillRect(32,y-20,656,145);
  g.strokeStyle='#CBD5E1'; g.strokeRect(32,y-20,656,145);

  g.fillStyle='#0F172A'; g.font='800 20px -apple-system,sans-serif';
  g.fillText((kind==='quote'?'Quoted Total':'Total Amount')+': ₹'+m.budget.toLocaleString('en-IN'),52,y+14);
  if(kind!=='quote'){
    g.fillStyle='#15803D'; g.font='700 17px -apple-system,sans-serif';
    g.fillText('Paid / Advance: ₹'+m.paid.toLocaleString('en-IN'),52,y+50);
    g.fillStyle='#DC2626';
    g.fillText('Balance Due: ₹'+m.due.toLocaleString('en-IN'),380,y+50);
  }
  g.fillStyle='#4F46E5'; g.font='600 14px -apple-system,sans-serif';
  g.fillText(String(br.footer||'Thank you!').slice(0,60),52,y+94);

  return cv.toDataURL('image/png');
}
function sendStyledEventImageDirect(ev, kind){
  var dataUrl=buildStyledEventImageDataUrl(ev,kind);
  var fname=(kind==='quote'?'Quotation-':'Bill-')+(ev.clientName||'Event').replace(/[^a-zA-Z0-9_-]+/g,'_')+'.png';
  try{
    var byteStr=atob(dataUrl.split(',')[1]);
    var ab=new ArrayBuffer(byteStr.length);
    var ia=new Uint8Array(ab);
    for(var i=0;i<byteStr.length;i++)ia[i]=byteStr.charCodeAt(i);
    var blob=new Blob([ab],{type:'image/png'});
    var file=new File([blob],fname,{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[file]})&&typeof navigator.share==='function'){
      navigator.share({files:[file],title:(kind==='quote'?'Quotation':'Event Bill')}).then(function(){
        toast('Image shared');
      }).catch(function(){
        var a=document.createElement('a');a.href=dataUrl;a.download=fname;document.body.appendChild(a);a.click();setTimeout(function(){document.body.removeChild(a);},1000);
        toast('Image downloaded: '+fname);
      });
      return;
    }
  }catch(e){}
  var a=document.createElement('a');a.href=dataUrl;a.download=fname;
  document.body.appendChild(a);a.click();
  setTimeout(function(){document.body.removeChild(a);},1200);
  openSh(
    '<h2>'+(kind==='quote'?'Quotation Image':'Final Bill Image')+'</h2>'+
    '<p class="hint">Image ready &amp; downloaded (<b>'+esc(fname)+'</b>). WhatsApp par yeh image attach/bhejein:</p>'+
    '<img src="'+dataUrl+'" style="width:100%;border-radius:14px;border:1px solid var(--sep)">'
  );
}
function openCleanEventPrintView(ev, kind){
  var br=getEvBrand(), m=calcEvMetrics(ev);
  var vNum=(ev.quoteVer)||(Array.isArray(ev.quoteHistory)&&ev.quoteHistory.length)||1;
  var validItems=(Array.isArray(ev.items)?ev.items:[]).filter(function(it){return it&&(String(it.name||'').trim()||+(it.price||0)>0)});
  var logoHtml=(S.evProfile&&S.evProfile.logo)?'<img src="'+S.evProfile.logo+'" style="width:44px;height:44px;border-radius:10px;object-fit:cover">':'';
  var htmlDoc=
    '<div id="evPrintArea" style="background:#fff;color:#111;padding:18px;border-radius:14px;border:1px solid #ddd">'+
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;border-bottom:1px solid #e5e7eb;padding-bottom:10px">'+
        '<div style="display:flex;align-items:center;gap:10px">'+logoHtml+'<div><b style="font-size:17px">'+esc(br.name)+'</b><div style="font-size:12px;color:#555">'+esc(br.addr||'')+(br.phone?' · '+esc(br.phone):'')+'</div></div></div>'+
        '<span style="font-size:11px;font-weight:800;padding:4px 9px;border-radius:8px;background:#eef2ff;color:#3730a3">'+(kind==='quote'?'QUOTE v'+vNum:'FINAL BILL · '+evInvNo(ev))+'</span>'+
      '</div>'+
      '<div style="margin-top:10px;font-size:13px;line-height:1.55">'+
        (ev.clientName?'<div><b>Client:</b> '+esc(ev.clientName)+(ev.clientPhone?' ('+esc(ev.clientPhone)+')':'')+'</div>':'')+
        (ev.clientAddr?'<div><b>Venue:</b> '+esc(ev.clientAddr)+'</div>':'')+
        (ev.eventDate?'<div><b>Date:</b> '+esc(ev.eventDate)+'</div>':'')+
        (ev.decorSummary?'<div style="white-space:pre-line"><b>Decor:</b> '+esc(ev.decorSummary)+'</div>':'')+
        (ev.balloonNote?'<div style="white-space:pre-line"><b>Balloons:</b> '+esc(ev.balloonNote)+'</div>':'')+
      '</div>'+
      (validItems.length?
        '<table style="width:100%;border-collapse:collapse;margin-top:10px;font-size:12.5px">'+
          '<thead><tr style="border-bottom:1px solid #d1d5db;text-align:left"><th>Item</th><th style="text-align:right">Amount</th></tr></thead>'+
          '<tbody>'+validItems.map(function(it){return '<tr style="border-bottom:1px dashed #e5e7eb"><td style="padding:6px 0">'+esc(it.name||'Item')+'</td><td style="padding:6px 0;text-align:right"><b>₹'+(+(it.price||0)||0).toLocaleString('en-IN')+'</b></td></tr>'}).join('')+'</tbody>'+
        '</table>'
      :'')+
      '<div style="margin-top:12px;padding-top:10px;border-top:1px solid #e5e7eb;font-size:13px">'+
        '<div style="display:flex;justify-content:space-between"><span>Total</span><b>₹'+m.budget.toLocaleString('en-IN')+'</b></div>'+
        (kind!=='quote'?'<div style="display:flex;justify-content:space-between;color:#15803d"><span>Paid</span><b>₹'+m.paid.toLocaleString('en-IN')+'</b></div><div style="display:flex;justify-content:space-between;color:#b91c1c"><span>Balance Due</span><b>₹'+m.due.toLocaleString('en-IN')+'</b></div>':'')+
      '</div>'+
      '<div style="margin-top:12px;text-align:center;font-size:12px;color:#666">'+esc(br.footer||'Thank you!')+'</div>'+
    '</div>'+
    '<div style="display:flex;gap:8px;margin-top:12px">'+
      '<button type="button" class="pri" style="margin:0" id="evDoPrintOnlyBtn">WhatsApp → Client Number</button>'+
      '<button type="button" class="pri wa" style="margin:0" id="evDownloadPdfFromPrintBtn">Save / Share Image</button>'+
    '</div>';
  openSh(htmlDoc);
  var pBtn=document.getElementById('evDoPrintOnlyBtn');
  if(pBtn)pBtn.onclick=function(){evWaToClient(ev,kind);};
  var dBtn=document.getElementById('evDownloadPdfFromPrintBtn');
  if(dBtn)dBtn.onclick=function(){sendStyledEventImageDirect(ev,kind);};
}
function openEventClientRequestsSheet(){
  ensureEvExp();
  var allEvs=(S&&Array.isArray(S.events))?S.events:[];
  var newReqs=allEvs.filter(function(x){return x&&(x.status==='new'||x.source==='client_link')&&!x.reviewedByOwner;});
  if(!newReqs.length){
    openSh('<h2>New Client Requests</h2><p class="empty">Abhi koi nayi client event request pending nahi hai.</p>');
    return;
  }
  openSh(
    '<h2>New Client Event Requests ('+newReqs.length+')</h2>'+
    '<p class="hint">Client ne jo details bheji hain wo yahan hain — phone par baat karke quotation banayein aur bhejein.</p>'+
    newReqs.map(function(rq){
      return '<div class="card" style="margin-bottom:10px">'+
        '<b>'+esc(rq.clientName||'Client')+'</b>'+(rq.clientPhone?' <span style="color:var(--mut);font-size:12px">('+esc(rq.clientPhone)+')</span>':'')+
        '<div style="font-size:12.5px;margin-top:4px">'+(rq.eventDate?'<b>Date:</b> '+esc(rq.eventDate)+' · ':'')+(rq.balloonNote?'<b>Event:</b> '+esc(rq.balloonNote):'')+'</div>'+
        (rq.clientAddr?'<div style="font-size:12px;color:var(--mut);margin-top:3px"><b>Location:</b> '+esc(rq.clientAddr)+'</div>':'')+
        (rq.decorSummary?'<div style="font-size:12.5px;margin-top:4px"><b>Decor / Details:</b> '+esc(rq.decorSummary)+'</div>':'')+
        '<div class="g2" style="margin-top:10px">'+
          '<button type="button" class="pri" style="margin:0" data-evreqquote="'+esc(rq.id)+'">Make Quotation</button>'+
          '<button type="button" style="margin:0" data-evreqdone="'+esc(rq.id)+'">Mark Reviewed</button>'+
        '</div>'+
      '</div>';
    }).join('')
  );
}

function render(){
  try{

  ensure();applyRec();
  document.getElementById('ttl').textContent=S.cafe;
  var mc=document.getElementById('modeCafeBtn'),me=document.getElementById('modeEventBtn'),qg=document.getElementById('quickGuideBtn');
  if(mc)mc.onclick=function(){dashMode='cafe';applyDashMode()};
  if(me)me.onclick=function(){dashMode='event';applyDashMode()};
  if(qg)qg.onclick=function(){openSh('<h2>Easy Guide</h2><p class="hint"><b>Cafe Mode:</b> Room slots, packages aur bookings chalayein.<br><b>Event Mode:</b> Monthly chart, date-wise events, budget, costing, advance/due aur shareable client link.<br><b>Approve Request:</b> Approve karte hi 4-digit OTP aur tracking link WhatsApp ke liye taiyar hota hai.</p>')};
  var hl=document.getElementById('hLogo');
  if(hl&&S.rcp&&S.rcp.logo){hl.innerHTML='<img src="'+S.rcp.logo+'" style="width:32px;height:32px;border-radius:9px;object-fit:cover;display:block">'}
  document.getElementById('sub').textContent=staffMode?'Staff Mode Active':dlabel(date);
  var sbBtn=document.getElementById('staffBtn');
  sbBtn.textContent=staffMode?'Staff':'Owner';
  sbBtn.className='hbtn'+(staffMode?' staff-on':'');
  document.querySelectorAll('#nav [data-t]').forEach(function(b){b.className=b.dataset.t===tab?'on':''});
  document.getElementById('app').innerHTML=tab==='today'?vToday():tab==='leads'?vLeads():tab==='acc'?vAcc():vSet();
  if(document.getElementById('wizOv').className==='s')renderWiz();

  }catch(errRender){
    var appBox=document.getElementById('app');
    if(appBox){
      appBox.innerHTML='<div class="card"><h2>View Recovery</h2><p class="hint">Kuch data format alag tha, isliye safe view khula hai: '+esc(errRender&&errRender.message||String(errRender))+'</p><button type="button" class="pri" onclick="S=emptyState(\'My Cafe\');ensure();render();">Load Clean View</button></div>';
    }
  }
}

document.addEventListener('input',function(e){
  var id=e.target.id;
  if(id==='f_total'||id==='f_disc'||id==='f_adv')updNet();
  else if(id.indexOf('t_')===0&&S.tpl){S.tpl[id.slice(2)]=e.target.value;updWaPrev(id,e.target.value)}
  else if(id==='f_phone')custHint();
  else if(id==='q'){
    var v=e.target.value.trim().toLowerCase(),d=digits(v),r=document.getElementById('qres');
    if(v.length<2){r.innerHTML='';return}
    var m=function(o){return String(o.name).toLowerCase().indexOf(v)>=0||(d.length>=3&&digits(o.phone).indexOf(d)>=0)};
    var B=S.bookings.filter(m).slice(0,6),L=S.leads.filter(m).slice(0,4);
    r.innerHTML=(B.length||L.length)?'<div class="card">'+B.map(function(b){return '<div class="li"><span><b>'+esc(b.name)+'</b><br><small>'+dlabel(b.date)+' · '+t12(b.start)+'</small></span><button data-a="gq" data-i="'+b.id+'">View</button></div>'}).join('')+L.map(function(l){return '<div class="li"><span><b>'+esc(l.name)+'</b> (Lead)</span><button data-t="leads">Lead</button></div>'}).join('')+'</div>':'<p class="hint">No match found.</p>';
  }
});

document.addEventListener('change',function(e){
  var t=e.target,id=t.id||'',R=S.rcp,C=S.cat;
  if(id==='dt'&&t.value){date=t.value;render()}
  else if(id==='f_date'||id==='f_room'||id==='f_time'||id==='f_dur')checkSlotUI();
  else if(id==='f_pkg'){var p=pkg(t.value);if(p){document.getElementById('f_total').value=p.price;if(p.dur){var fd=document.getElementById('f_dur');if(fd)fd.value=String(p.dur);checkSlotUI()}updNet()}}
  else if(id==='s_cafe'){S.cafe=t.value.trim()||'Mera Cafe';save();render()}
  else if(id==='s_loc'){S.loc=t.value.trim();save();toast('Saved')}
  else if(id==='s_state'){S.state=t.value;save();toast('State saved')}
  else if(id==='s_city'){S.city=t.value;save();toast('City saved')}
  else if(id==='s_area'){S.area=t.value.trim()||'Vesu';save();toast('Area saved')}
  else if(id==='s_gap'){S.gap=Math.max(0,+t.value||0);save();toast('Saved')}
  else if(id==='s_open'){var pv=parseClockVal(t.value);if(pv!==null){S.openM=pv;save();render();toast('Opening time updated')}}
  else if(id==='s_close'){var pv2=parseClockVal(t.value);if(pv2!==null){S.closeM=pv2;save();render();toast('Closing time updated')}}
  else if(id==='s_upi'){S.upi=t.value.trim();save();toast('Saved')}
  else if(id==='s_rev'){S.rev=t.value.trim();save();toast('Saved')}
  else if(id==='s_own'){S.owner=t.value.trim();save();toast('Saved')}
  else if(id==='s_rfp'){S.refund=Math.min(100,Math.max(0,+t.value||0));save();toast('Saved')}
  else if(id==='s_pin'){S.pin=t.value.trim();save();toast('PIN Saved')}
  else if(id==='s_rules'){markAct('Updated booking rules','settings');S.rules=t.value.trim();save();toast('Booking rules saved')}
  else if(id==='bc_txt'){S.bc=t.value;save()}
  else if(id.indexOf('t_')===0&&S.tpl){S.tpl[id.slice(2)]=t.value;save();toast('Template Saved')}
  else if(id.indexOf('rs_')===0){R.show[id.slice(3)]=t.checked?1:0;save()}
  else if(/^rc_(addr|ph|foot|terms|col)$/.test(id)){R[id==='rc_col'?'color':id.slice(3)]=t.value;save();toast('Saved')}
  else if(id==='rc_logo'&&t.files[0]){var fr=new FileReader(),im=new Image();fr.onload=function(){im.onload=function(){var k=Math.min(1,260/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);R.logo=c.toDataURL('image/png');save();render();toast('Logo saved')};im.src=fr.result};fr.readAsDataURL(t.files[0])}
  else if(t.dataset.pkd){var pk0=pkg(t.dataset.pkd);if(pk0){pk0.desc=t.value.trim();save()}}
  else if(t.dataset.pkdur){var pkd0=pkg(t.dataset.pkdur);if(pkd0){pkd0.dur=+t.value||120;save();render();toast('Package hours updated')}}
  else if(t.dataset.pki&&t.files[0]){var pk1=pkg(t.dataset.pki);if(pk1){var fp=new FileReader(),ip=new Image();fp.onload=function(){ip.onload=function(){var k=Math.min(1,720/Math.max(ip.width,ip.height)),c=document.createElement('canvas');c.width=ip.width*k;c.height=ip.height*k;c.getContext('2d').drawImage(ip,0,0,c.width,c.height);pk1.img=c.toDataURL('image/jpeg',.72);save();render();toast('Package photo saved')};ip.src=fp.result};fp.readAsDataURL(t.files[0])}}
  else if(id==='gal_add'&&t.files[0]){var fg=new FileReader(),ig=new Image();fg.onload=function(){ig.onload=function(){var k=Math.min(1,800/Math.max(ig.width,ig.height)),c=document.createElement('canvas');c.width=ig.width*k;c.height=ig.height*k;c.getContext('2d').drawImage(ig,0,0,c.width,c.height);S.gallery=S.gallery||[];S.gallery.push(c.toDataURL('image/jpeg',.72));save();render();toast('Gallery photo added')};ig.src=fg.result};fg.readAsDataURL(t.files[0])}
  else if(id==='ct_title'||id==='ct_intro'){C[id.slice(3)]=t.value.trim();save()}
  else{
    var cm=id.match(/^ci_(name|price|desc|img)_(\d+)$/);
    if(cm&&C.items[+cm[2]]){
      var it=C.items[+cm[2]];
      if(cm[1]==='img'&&t.files[0]){var fr2=new FileReader(),im2=new Image();fr2.onload=function(){im2.onload=function(){var k=Math.min(1,640/Math.max(im2.width,im2.height)),c=document.createElement('canvas');c.width=im2.width*k;c.height=im2.height*k;c.getContext('2d').drawImage(im2,0,0,c.width,c.height);it.img=c.toDataURL('image/jpeg',.7);save();render()};im2.src=fr2.result};fr2.readAsDataURL(t.files[0])}
      else{it[cm[1]]=t.value.trim();save()}
    }
  }
});

document.addEventListener('click',function(e){
  var t=e.target.closest('[data-t]');
  if(t){if(navigator.vibrate)try{navigator.vibrate(12)}catch(er){};tab=t.dataset.t;if(tab==='set')setSub=null;curLead=null;render();window.scrollTo(0,0);return}
  var el=e.target.closest('[data-a]');if(!el)return;
  if(navigator.vibrate)try{navigator.vibrate(15)}catch(er){}
  var a=el.dataset.a,i=el.dataset.i,b=i?find(i):null;

  if(a==='pv'){date=shift(date,-1);render()}
  else if(a==='nx'){date=shift(date,1);render()}
  else if(a==='td'){date=ymd(new Date());render()}
  else if(a==='openCal'){calm=date.slice(0,7);openCalendarSheet()}
  else if(a==='openTL'){openTimelineSheet()}
  else if(a==='cmp'){calm=mshift(calm,-1);openCalendarSheet()}
  else if(a==='cmn'){calm=mshift(calm,1);openCalendarSheet()}
  else if(a==='cd'){date=i;closeSh();render()}
  else if(a==='gq'&&b){date=b.date;tab='today';render()}
  else if(a==='theme'){var cur=document.documentElement.getAttribute('data-theme'),nx=cur==='dark'?'light':'dark';document.documentElement.setAttribute('data-theme',nx);localStorage.setItem('pr_theme',nx)}
  else if(a==='samaan'){sendSamaanList()}
  else if(a==='fsw'){window.open('https://wa.me/?text='+encodeURIComponent(freeText()),'_blank')}
  else if(a==='sm'){var tx=sumText();if(digits(S.owner))sendWA(S.owner,tx);else window.open('https://wa.me/?text='+encodeURIComponent(tx),'_blank')}
  else if(a==='setSub'){setSub=i;render();window.scrollTo(0,0)}
  else if(a==='setBack'){setSub=null;render();window.scrollTo(0,0)}
  else if(a==='togPubGap'){S.pubGap=S.pubGap?0:1;save();render();toast(S.pubGap?'Public page par gap ON':'Public page par back-to-back ON')}
  else if(a==='togMarket'){S.marketplace=(S.marketplace===false)?true:false;save();render();toast(S.marketplace?'Marketplace listing ON':'Direct-only mode ON')}
  else if(a==='togFeatured'){S.featured=S.featured?0:1;save();render();toast(S.featured?'Featured Top Pick ON':'Featured OFF')}
  else if(a==='staffToggle'){
    if(!staffMode){
      if(!S.pin){toast('Pehle Settings > Payment & Security me Owner PIN set karo');tab='set';setSub='pay';render();return}
      staffMode=true;if(tab==='acc'||tab==='set')tab='today';render();toast('Staff Mode ON');
    }else{
      var p=prompt('Enter Owner PIN:');
      if(p===S.pin){staffMode=false;render();toast('Owner Mode ON')}else if(p!==null)toast('Wrong PIN');
    }
  }
  else if(a==='fab'){openSh('<h2>Quick Add</h2><div class="g2"><button class="pri" style="margin:0" data-a="newBk">New Booking</button><button style="padding:13px" data-a="newLd">New Lead</button></div>')}
  else if(a==='newBk'){editId=null;openBookingForm()}
  else if(a==='newLd'){closeSh();tab='leads';render()}
  else if(a==='fs'){editId=null;openBookingForm({date:date,room:el.dataset.r,start:+el.dataset.m})}
  else if(a==='voice'){startVoice()}
  else if(a==='slot'){document.getElementById('f_time').value=hm(+i);checkSlotUI()}
  else if(a==='pickSug'){document.getElementById('f_room').value=el.dataset.r;document.getElementById('f_time').value=hm(+el.dataset.m);checkSlotUI();toast('Slot selected')}
  else if(a==='ao'){var ad=S.addons.find(function(x){return x.id===i});if(ad){var ft=document.getElementById('f_total'),fn=document.getElementById('f_note');ft.value=(+ft.value||0)+ad.price;fn.value+=(fn.value?', ':'')+ad.name;el.classList.toggle('on',true);if(navigator.vibrate)try{navigator.vibrate(25)}catch(e){};updNet();toast('+ '+ad.name+' (₹'+ad.price+') added')}}
  else if(a==='cu'&&b){document.getElementById('f_occ').value=b.occ||'Birthday';document.getElementById('f_pkg').value=b.pkg||'';document.getElementById('f_dur').value=b.dur;document.getElementById('f_total').value=b.total;updNet();toast('Filled previous details')}
  else if(a==='cp'){
    var code=val('f_cpn').trim().toUpperCase(),c2=S.coupons.find(function(x){return x.code===code});
    if(!c2){toast('Invalid coupon');return}
    var cur=+val('f_total')||0,dsc=c2.val.slice(-1)==='%'?Math.round(cur*parseFloat(c2.val)/100):Math.round(parseFloat(c2.val));
    document.getElementById('f_disc').value=(+val('f_disc')||0)+dsc;
    var nn=document.getElementById('f_note');nn.value+=(nn.value?', ':'')+'[Coupon '+code+']';updNet();toast('₹'+dsc+' discount applied');
  }
  else if(a==='sv'){markAct('Saved booking','bookings');
    var nm=val('f_name').trim();if(!nm){toast('Customer name likho');return}
    var d=val('f_date'),rm=val('f_room'),st=tmin(val('f_time')),du=+val('f_dur')||120;
    if(hardClashOf(d,rm,st,du,editId)){toast('Slot conflict — select a free slot');return}
    var gross=+val('f_total')||0,disc=Math.min(Math.max(0,+val('f_disc')||0),gross);
    var nb={id:editId||uid(),name:nm,phone:val('f_phone').trim(),guests:val('f_guests').trim(),date:d,room:rm,start:st,dur:du,pkg:val('f_pkg'),occ:val('f_occ'),gross:gross,disc:disc,total:Math.max(0,gross-disc),adv:+val('f_adv')||0,payMode:val('f_mode')||'UPI',note:val('f_note').trim(),status:'confirmed'};
    if(editId){var old=find(editId);if(old)S.bookings[S.bookings.indexOf(old)]=Object.assign({},old,nb)}
    else S.bookings.push(nb);
    if(curLead){var l2=S.leads.find(function(x){return x.id===curLead});if(l2)l2.won=1;curLead=null}
    save();date=d;editId=null;closeSh();render();toast('Booking saved');
  }
  else if(a==='vip'&&b){
    var vis=custVisits(b),totSpent=vis.reduce(function(s,x){return s+recd(x)},0);
    openSh('<h2>VIP History: '+esc(b.name)+'</h2><p class="hint">'+vis.length+' visits · Total Paid ₹'+totSpent+'</p><div class="card">'+
      vis.map(function(x){return '<div class="li"><span><b>'+dlabel(x.date)+'</b> · '+esc(x.occ||'Party')+'<br><small>'+esc(room(x.room).name)+(x.note?' · '+esc(x.note):'')+'</small></span><b>₹'+x.total+'</b></div>'}).join('')+'</div>');
  }
  else if(a==='more'&&b){
    var x=b.status==='cancelled';
    openSh('<h2>'+esc(b.name)+'</h2><div class="g2">'+
      (!x&&!b.t0?'<button class="pri" style="margin:0" data-a="ps" data-i="'+b.id+'">Start Party Timer</button>':'')+
      '<button data-a="ed" data-i="'+b.id+'">Edit Booking</button>'+
      (!x?'<button class="wa" data-a="wr" data-i="'+b.id+'">Reminder WA</button><button class="wa" data-a="wp" data-i="'+b.id+'">Payment UPI WA</button><button data-a="rpdf" data-i="'+b.id+'">Receipt PDF</button><button class="wa" data-a="wv" data-i="'+b.id+'">Review WA</button>':'')+
      (b.phone?'<button data-a="sc" data-i="'+b.id+'">Save Contact</button>':'')+
      (!x?'<button style="color:var(--red)" data-a="cx" data-i="'+b.id+'">Cancel Booking</button>':'<button data-a="re" data-i="'+b.id+'">Restore Booking</button>')+
      '</div>');
  }
  else if(a==='ed'&&b){editId=b.id;openBookingForm()}
  else if(a==='wc'&&b){
    markAct('Sent WA confirm','waSent');
    var info=ensureBookingOtpAndLink(b);save();
    var msg=fillTpl(S.tpl.c,b);
    if(msg.indexOf(info.otp)===-1)msg+='\nTracking OTP: *'+info.otp+'*';
    if(msg.indexOf(info.link)===-1)msg+='\nTrack Booking & Bill:\n'+info.link;
    sendWA(b.phone,msg);
  }
  else if(a==='wr'&&b){sendWA(b.phone,fillTpl(S.tpl.r,b));closeSh()}
  else if(a==='wp'&&b){sendWA(b.phone,fillTpl(S.tpl.p,b));closeSh()}
  else if(a==='wv'&&b){sendWA(b.phone,fillTpl(S.tpl.v,b));closeSh()}
  else if(a==='rpdf'&&b){markAct('Generated receipt PDF','pdfs');closeSh();sendReceipt(b)}
  else if(a==='inv'&&b){openInviteStudio(b)}
  else if(a==='sc'&&b){saveContact(b.name,b.phone)}
  else if(a==='bill'&&b){
    var bal=Math.max(0,b.total-(b.adv||0)-fin(b));
    openSh('<h2><span><button type="button" data-a="closeSheetSafe" style="padding:5px 10px;font-size:12px;margin-right:6px">← Back</button>Bill: '+esc(b.name)+'</span></h2><div class="card"><div class="li"><span>Total</span><b>₹'+b.total+'</b></div><div class="li"><span>Advance</span><b>₹'+(b.adv||0)+'</b></div><div class="li"><span>Balance Due</span><b style="color:var(--blue)">₹'+bal+'</b></div></div>'+
      (S.addons.length?'<label>Add Extra (1-tap)</label><div class="chips">'+S.addons.map(function(ad){return '<button data-a="bxa" data-b="'+b.id+'" data-i="'+ad.id+'">+ '+esc(ad.name)+' ₹'+ad.price+'</button>'}).join('')+'</div>':'')+
      '<label>Payment Mode</label><select id="bx_mode"><option'+(b.payMode==='UPI'?' selected':'')+'>UPI</option><option'+(b.payMode==='Cash'?' selected':'')+'>Cash</option></select>'+
      '<button class="pri" data-a="markPaid" data-i="'+b.id+'">'+(bal>0?'Mark ₹'+bal+' Paid':'Complete Party')+'</button>');
  }
  else if(a==='bxa'){
    var bk=find(el.dataset.b),ad2=S.addons.find(function(q){return q.id===i});
    if(bk&&ad2){bk.extras=bk.extras||[];bk.extras.push({n:ad2.name,p:ad2.price,q:1});bk.total+=ad2.price;save();render();toast('+ '+ad2.name);document.querySelector('[data-a="bill"][data-i="'+bk.id+'"]').click()}
  }
  else if(a==='markPaid'&&b){b.payMode=val('bx_mode')||b.payMode||'UPI';b.fin=Math.max(0,b.total-(b.adv||0));b.status='done';if(b.t0&&!b.tend)b.tend=Date.now();save();closeSh();render();toast('Payment completed')}
  else if(a==='ps'&&b){b.t0=Date.now();b.t1=b.t0+b.dur*6e4;delete b.tend;save();closeSh();render();toast('Party timer started')}
  else if(a==='pe'&&b){b.tend=Date.now();save();render();toast('Party ended')}
  else if(a==='px'&&b){b.t1+=15*6e4;save();render();toast('+15 min added')}
  else if(a==='pl'&&b){sendWA(b.phone,'Namaste '+b.name+' ji! Live party timer: '+tlink(b))}
  else if(a==='po'&&b){window.open(tlink(b),'_blank')}
  else if(a==='cx'&&b){b.status='cancelled';if(b.ref===undefined)b.ref=Math.round((b.adv||0)*rfp()/100);save();closeSh();render();toast('Booking cancelled')}
  else if(a==='re'&&b){if(hardClashOf(b.date,b.room,b.start,b.dur,b.id)){toast('Slot already booked');return}b.status='confirmed';delete b.ref;save();closeSh();render();toast('Booking restored')}
  else if(a==='rfa'&&b){b.ref=b.adv||0;save();render()}
  else if(a==='rfk'&&b){b.ref=0;save();render()}
  /* Leads */
  else if(a==='lp'){lper=i;render()}
  else if(a==='lf'){lf=i;render()}
  else if(a==='la'||a==='las'){markAct('Added lead','leads');
    var ln=val('l_name').trim();if(!ln){toast('Name likho');return}
    var nl={id:uid(),name:ln,phone:val('l_phone').trim(),occ:val('l_occ'),src:val('l_src'),date:ymd(new Date()),sent:0};
    S.leads.push(nl);if(a==='las'){nl.sent=1;nl.last=nl.date;sendWA(nl.phone,lmsg(nl))}save();render();toast('Lead saved');
  }
  else if(a==='lb'){var l=S.leads.find(function(x){return x.id===i});if(l){curLead=i;editId=null;openBookingForm({name:l.name,phone:l.phone,occ:l.occ})}}
  else if(a==='lm'){var l2=S.leads.find(function(x){return x.id===i});if(l2){l2.sent=(l2.sent||0)+1;l2.last=ymd(new Date());save();sendWA(l2.phone,lmsg(l2));render()}}
  else if(a==='lcat'){var l3=S.leads.find(function(x){return x.id===i});if(l3){l3.sent=(l3.sent||0)+1;l3.last=ymd(new Date());save();makeCatPdf(lmsg(l3),function(){sendWA(l3.phone,lmsg(l3))});render()}}
  else if(a==='qr'){
    var l4=S.leads.find(function(x){return x.id===i});if(!l4)return;
    openSh('<h2>Quick Reply: '+esc(l4.name)+'</h2>'+S.qr.map(function(q,idx){var txt=q.m.replace(/\{n\}/g,l4.name).replace(/\{c\}/g,S.cafe).replace(/\{o\}/g,l4.occ||'party');return '<button data-a="qrs" data-l="'+l4.id+'" data-i="'+idx+'" style="display:block;width:100%;text-align:left;margin-bottom:8px;background:var(--sf)"><b>'+esc(q.t)+'</b><br><small style="color:var(--mut)">'+esc(txt).slice(0,85)+'…</small></button>'}).join(''));
  }
  else if(a==='qrs'){var l5=S.leads.find(function(x){return x.id===el.dataset.l}),q2=S.qr[+i];if(l5&&q2){l5.sent=(l5.sent||0)+1;l5.last=ymd(new Date());save();sendWA(l5.phone,q2.m.replace(/\{n\}/g,l5.name).replace(/\{c\}/g,S.cafe).replace(/\{o\}/g,l5.occ||'party'));closeSh();render()}}
  else if(a==='ll'){var l6=S.leads.find(function(x){return x.id===i});if(l6){l6.lost=1;save();render()}}
  else if(a==='lsc'){var l7=S.leads.find(function(x){return x.id===i});if(l7)saveContact(l7.name,l7.phone)}
  else if(a==='led'){
    var lx=S.leads.find(function(x){return x.id===i});if(!lx)return;
    var occOpts=['Birthday','Anniversary','Kitty / Get-together','Baby shower','Proposal','Dusra'];
    openSh('<h2>Edit Lead</h2><div class="card">'+
      '<label style="margin-top:0">Name *</label><input id="el_name" value="'+esc(lx.name)+'">'+
      '<label>WhatsApp Number</label><input id="el_phone" type="tel" value="'+esc(lx.phone||'')+'">'+
      '<div class="g2"><div><label>Occasion</label><select id="el_occ">'+occOpts.map(function(o){return '<option'+(o===lx.occ?' selected':'')+'>'+o+'</option>'}).join('')+'</select></div>'+
      '<div><label>Source</label><select id="el_src">'+SRC.map(function(o){return '<option'+(o===lx.src?' selected':'')+'>'+o+'</option>'}).join('')+'</select></div></div>'+
      '<label>Status</label><select id="el_st"><option value="open"'+(!lx.lost&&!lwon(lx)?' selected':'')+'>Open / Active</option><option value="won"'+(lwon(lx)?' selected':'')+'>Booked (Won)</option><option value="lost"'+(lx.lost?' selected':'')+'>Lost</option></select>'+
      '<label>Note</label><input id="el_note" value="'+esc(lx.note||'')+'" placeholder="Optional note">'+
      '<button class="pri" data-a="lsv" data-i="'+lx.id+'">Save Lead Changes</button></div>');
  }
  else if(a==='lsv'){
    var ly=S.leads.find(function(x){return x.id===i});if(!ly)return;
    var enm=val('el_name').trim();if(!enm){toast('Name likho');return}
    ly.name=enm;
    ly.phone=val('el_phone').trim();
    ly.occ=val('el_occ');
    ly.src=val('el_src');
    ly.note=val('el_note').trim();
    var est=val('el_st');
    if(est==='won'){ly.won=1;delete ly.lost}
    else if(est==='lost'){ly.lost=1;delete ly.won}
    else{delete ly.lost;delete ly.won}
    markAct('Edited lead','leads');
    save();closeSh();render();toast('Lead updated');
  }
  else if(a==='ld'){snapUndo();S.leads=S.leads.filter(function(x){return x.id!==i});save();render()}
  /* Hisaab & Growth */
  else if(a==='at'){accTab=i;render()}
  else if(a==='mp'){acm=mshift(acm,-1);render()}
  else if(a==='mn'){acm=mshift(acm,1);render()}
  else if(a==='rep'){markAct('Generated monthly PDF','pdfs');makeReportPdf(acm)}
  else if(a==='ex'){var am=+val('x_amt');if(!(am>0)){toast('Amount likho');return}var d2=val('x_date')||ymd(new Date());S.exp.push({id:uid(),date:d2,cat:val('x_cat'),amt:am,mode:val('x_mode')||'Cash',note:val('x_note').trim()});acm=d2.slice(0,7);save();render();toast('Expense added')}
  else if(a==='xd'){snapUndo();S.exp=S.exp.filter(function(x){return x.id!==i});save();render()}
  else if(a==='rad'){var ra=+val('r_amt');if(!(ra>0)){toast('Amount likho');return}S.rec.push({id:uid(),cat:val('r_cat'),amt:ra,mode:val('r_mode')||'UPI',note:val('r_note').trim()});save();render();toast('Fixed expense added')}
  else if(a==='rpau'){var r0=S.rec.find(function(x){return x.id===i});if(r0){r0.paused=!r0.paused;save();render()}}
  else if(a==='rrm'){snapUndo();S.rec=S.rec.filter(function(x){return x.id!==i});save();render()}
  else if(a==='fo'){S.bc='Namaste {naam} ji! '+decodeURIComponent(el.dataset.n)+' ke liye {cafe} me special party offer chal raha hai. Book karne ke liye reply karein.';save();render();toast('Offer ready below')}
  else if(a==='wm'&&b){S.sent[el.dataset.k]=1;save();sendWA(b.phone,fillTpl(S.tpl.w,b));render()}
  else if(a==='bw'&&b){sendWA(b.phone,val('bc_txt').split('{naam}').join(b.name).split('{cafe}').join(S.cafe))}
  /* Settings */
  else if(a==='ar'){var rn=val('n_room').trim();if(rn){S.rooms.push({id:uid(),name:rn});save();render()}}
  else if(a==='rr'){snapUndo();S.rooms=S.rooms.filter(function(r){return r.id!==i});save();render()}
  else if(a==='ap'){var pn=val('n_pn').trim(),pp=+val('n_pp')||0,pdur=+val('n_pdur')||120;if(pn){S.packages.push({id:uid(),name:pn,price:pp,dur:pdur});save();render()}}
  else if(a==='rp'){snapUndo();S.packages=S.packages.filter(function(p){return p.id!==i});save();render()}
  else if(a==='aa'){var an=val('n_an').trim(),ap=+val('n_ap2')||0;if(an){S.addons.push({id:uid(),name:an,price:ap});save();render()}}
  else if(a==='ra'){snapUndo();S.addons=S.addons.filter(function(x){return x.id!==i});save();render()}
  else if(a==='qra'){var qt=val('qr_t').trim(),qm=val('qr_m').trim();if(qt&&qm){S.qr.push({t:qt,m:qm});save();render();toast('Added')}}
  else if(a==='qrd'){snapUndo();S.qr.splice(+i,1);save();render()}
  else if(a==='lgx'){S.rcp.logo='';save();render()}
  else if(a==='rpv'){rcpCanvas({id:'sample0',name:'Rohit Sharma',date:ymd(new Date()),start:1110,dur:120,room:(S.rooms[0]||{}).id,occ:'Birthday',pkg:(S.packages[0]||{}).id,total:4500,adv:1500,payMode:'UPI',status:'confirmed'},function(c){document.getElementById('rpv').innerHTML='<img style="width:100%;border-radius:14px;margin-bottom:14px;border:1px solid var(--sep)" src="'+c.toDataURL('image/png')+'">'})}
  else if(a==='cadd'){S.cat.items.push({name:'',price:'',desc:'',img:''});save();render()}
  else if(a==='cfill'){S.packages.slice(0,8-S.cat.items.length).forEach(function(p){S.cat.items.push({name:p.name,price:'Rs '+p.price,desc:'',img:''})});save();render()}
  else if(a==='cix'){S.cat.items[+i].img='';save();render()}
  else if(a==='cdel'){snapUndo();S.cat.items.splice(+i,1);save();render()}
  else if(a==='cpv'){makeCatPdf()}
  else if(a==='ca'){var cd=val('c_code').trim().toUpperCase(),cv=val('c_val').trim();if(cd&&cv){S.coupons.push({id:uid(),code:cd,val:cv,ref:val('c_ref').trim()});save();render();toast('Coupon created')}}
  else if(a==='cr'){snapUndo();S.coupons=S.coupons.filter(function(c){return c.id!==i});save();render()}
  else if(a==='af'){var fn=val('n_fn').trim(),fd=val('n_fd');if(fn&&fd){S.fest.push({id:uid(),name:fn,date:fd});save();render()}}
  else if(a==='rf'){snapUndo();S.fest=S.fest.filter(function(f){return f.id!==i});save();render()}
  else if(a==='im'){
    var cnt=0;val('imp').split('\n').forEach(function(l){
      var p=l.split(',').map(function(x){return x.trim()}),m=p[0].split(/[-\/]/);
      if(p.length<2||m.length<3)return;if(m[0].length<4)m=[m[2],m[1],m[0]];
      var dt=m[0]+'-'+('0'+m[1]).slice(-2)+'-'+('0'+m[2]).slice(-2);
      S.bookings.push({id:uid(),name:p[1],phone:p[2]||'',date:dt,start:1080,dur:120,room:(S.rooms[0]||{}).id||'',occ:p[3]||'Birthday',pkg:'',total:+p[4]||0,adv:+p[4]||0,payMode:'UPI',note:'Imported',status:'done'});cnt++;
    });save();render();toast(cnt+' bookings imported');
  }
  else if(a==='xl'){exportExcel()}
  else if(a==='bk'){fileOut(new Blob([JSON.stringify(S,null,2)],{type:'application/json'}),'Party-Diary-Backup-'+ymd(new Date())+'.json','application/json')}
  else if(a==='rs'){try{var d3=JSON.parse(val('bk_in'));if(!d3.rooms||!d3.bookings)throw 0;S=d3;save();render();toast('Restored')}catch(err){toast('Invalid JSON')}}
  else if(a==='resetData'){if(prompt('Type RESET to wipe all data:')==='RESET'){S=emptyState(S.cafe);save();setSub=null;render();toast('Data reset')}}
  else if(a==='openReqs'){openReqsSheet()}
  else if(a==='testNotif'){showIosNotif('New Booking Request · Rohit Sharma','Tomorrow 6:00 PM · Est ₹3,500 (Test)')}
  else if(a==='openWiz'){openWiz(1)}
  else if(a==='wizPrev'){if(wizStep>1){wizStep--;renderWiz()}}
  else if(a==='wizNext'){wizStep++;renderWiz()}
  else if(a==='wizSkip'||a==='wizDone'){S.setupDone=1;save();closeWiz();render();toast('Welcome to '+S.cafe+'!')}
  else if(a==='insKw'){
    var ta=document.getElementById(el.dataset.t),tag=el.dataset.v;
    if(ta){
      var s1=ta.selectionStart||ta.value.length,s2=ta.selectionEnd||ta.value.length;
      ta.value=ta.value.slice(0,s1)+tag+ta.value.slice(s2);
      ta.focus();ta.selectionStart=ta.selectionEnd=s1+tag.length;
      if(ta.id.indexOf('t_')===0){S.tpl[ta.id.slice(2)]=ta.value;save();updWaPrev(ta.id,ta.value)}
    }
  }
  else if(a==='openRems'){openRemsSheet()}
  else if(a==='remOne'&&b){b.remSent=1;save();sendWA(b.phone,fillTpl(S.tpl.r,b));openRemsSheet();render()}
  else if(a==='copyPub'){var u=pubUrl();if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){toast('Public Booking Link copied!')},function(){toast('Copy nahi hua — link: '+u)});else prompt('Copy Link:',u)}
  else if(a==='qrStandee'){downloadStandee()}
  else if(a==='gdel'){S.gallery.splice(+i,1);save();render()}
  else if(a==='pkix'){var pk2=pkg(i);if(pk2){pk2.img='';save();render()}}
  else if(a==='reqOk'){
    var rq=REQS.find(function(x){return x.id===i});if(!rq)return;
    if(hardClashOf(rq.date,rq.room,rq.start,rq.dur)){toast('Slot clash! Please check timeline first');return}
    var newId=uid();
    var seedStr=String(UID||'')+':'+String(newId);
    var hVal=0;for(var hi=0;hi<seedStr.length;hi++){hVal=((hVal<<5)-hVal+seedStr.charCodeAt(hi))|0}
    var mReqOtp=String(rq.note||'').match(/OTP[:\s#-]*(\d{4})/i);
    var otpCode=mReqOtp?mReqOtp[1]:String((Math.abs(hVal)%9000)+1000);
    var nb={id:newId,otp:otpCode,name:rq.name,phone:rq.phone,guests:rq.guests||'',date:rq.date,room:rq.room,start:rq.start,dur:rq.dur,pkg:rq.pkg||'',occ:rq.occ||'Birthday',extras:rq.addons||[],total:+rq.est_total||0,adv:0,payMode:'UPI',note:rq.note||'',status:'confirmed'};
    S.bookings.push(nb);save();
    if(sb)sb.from('booking_requests').update({status:'approved'}).eq('id',rq.id).then(function(){});
    REQS=REQS.filter(function(x){return x.id!==rq.id});
    var info2=ensureBookingOtpAndLink(nb);
    var baseConfirmMsg=fillTpl(S.tpl.c,nb);
    var waConfirmMsg=baseConfirmMsg+
      '\n\nBooking Confirmed!'+
      '\nTracking OTP: *'+info2.otp+'*'+
      '\nStatus, Bill aur Invitation Card yahan dekhein:\n'+info2.link;
    date=nb.date;closeSh();render();toast('Approved! OTP '+otpCode+' & link ready on WhatsApp…');
    sendWA(nb.phone,waConfirmMsg);
  }
  else if(a==='reqNo'){
    if(sb)sb.from('booking_requests').update({status:'rejected'}).eq('id',i).then(function(){});
    REQS=REQS.filter(function(x){return x.id!==i});
    openReqsSheet();render();toast('Request rejected');
  }
  else if(a==='pubOpen'){
    var u2=pubUrl();
    openSh('<h2>Public Booking Page</h2><p class="hint">Is link ko Instagram bio ya WhatsApp me share karo — clients live slots, package photos aur price estimate dekh kar request bhej sakte hain.</p><div class="g2"><button class="pri" style="margin:0" data-a="copyPub">Copy Link</button><a class="pri wa" style="margin:0;text-align:center;text-decoration:none" href="'+u2+'" target="_blank" rel="noopener">Open Page</a></div><button style="width:100%;margin-top:10px" data-a="qrStandee">Download Reception QR Standee</button>');
  }
  else if(a==='pubOpenLegacy'){
    var L=S.bookings.filter(function(b){return b.date===date&&b.status!=='cancelled'});
    openSh('<h2>Public Slots ('+dlabel(date)+')</h2><p class="hint">Customers sirf available/booked slots dekhte hain.</p>'+
      S.rooms.map(function(r){
        var RB=L.filter(function(b){return b.room===r.id});
        return '<div class="card"><b>'+esc(r.name)+'</b><div class="chips">'+[660,780,900,1020,1140,1260].map(function(m){
          var busy=RB.some(function(b){return m<b.start+b.dur&&b.start<m+120});
          return '<button style="background:'+(busy?'rgba(255,59,48,.13);color:var(--red)':'rgba(52,199,89,.13);color:var(--green)')+'">'+fr(m)+(busy?' Booked':' Free')+'</button>';
        }).join('')+'</div></div>';
      }).join(''));
  }
  else if(a==='closeSheetSafe'){closeSh()}
  else if(a==='logout'){if(confirm('Logout karna hai?'))sb.auth.signOut().then(function(){location.href='index.html'})}
  else if(a==='bcx'){localStorage.setItem('bc_seen',i);document.getElementById('bc').innerHTML=''}
});



