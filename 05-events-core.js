var evSubTab='orders';
function calcEvMetrics(ev){
  var b=+(ev.budget||0)||0, c=+(ev.costing||0)||0, p=+(ev.paid||0)||0;
  return {budget:b,costing:c,paid:p,due:Math.max(0,b-p),profit:b-c};
}
function calcEvItemsSum(ev){
  var arr=Array.isArray(ev.items)?ev.items:[];
  var sum=0;
  arr.forEach(function(it){sum+=(+(it&&it.price)||0)||0});
  return sum;
}
function getEvBrand(){
  var ep=S.evProfile||{};
  return {
    name:(ep.name&&ep.name.trim())||(S.cafe||'Event Decor'),
    phone:(ep.phone&&ep.phone.trim())||(S.owner||(S.rcp&&S.rcp.ph)||''),
    addr:(ep.addr&&ep.addr.trim())||((S.rcp&&S.rcp.addr)||S.area||''),
    footer:(ep.footer&&ep.footer.trim())||'Thank you!'
  };
}
function getClientEventLink(){
  var base=location.href.split('?')[0].replace(/app\.html.*$/,'');
  return base+'index.html?event=1&c='+encodeURIComponent(UID||'');
}
function evInvNo(ev){
  if(!ev)return '';
  if(!ev.invNo){S.invSeq=(+S.invSeq||0)+1;ev.invNo='INV-'+String(S.invSeq).padStart(3,'0');try{save()}catch(e){}}
  return ev.invNo;
}
function buildEventDocText(ev, kind){
  var br=getEvBrand(), m=calcEvMetrics(ev);
  var opt=ev.billOpts||{name:true,phone:true,addr:true,date:true,decor:true,balloon:true,items:true,budget:true,paid:true,due:true,note:true};
  var lines=[];
  lines.push('*'+br.name+'* — '+(kind==='quote'?'*QUOTATION / ESTIMATE*':'*FINAL BILL / INVOICE*'));
  if(kind!=='quote')lines.push('Invoice No: '+evInvNo(ev));
  if(br.addr)lines.push('From: '+br.addr);
  if(br.phone)lines.push('Contact: '+br.phone);
  lines.push('--------------------------------');
  if(opt.name!==false&&ev.clientName)lines.push('Client: '+ev.clientName);
  if(opt.phone!==false&&ev.clientPhone)lines.push('Phone: '+ev.clientPhone);
  if(opt.addr!==false&&ev.clientAddr)lines.push('Venue/Address: '+ev.clientAddr);
  if(opt.date!==false&&ev.eventDate)lines.push('Event Date: '+ev.eventDate);
  if(opt.decor!==false&&ev.decorSummary)lines.push('Decoration: '+ev.decorSummary);
  if(opt.balloon!==false&&ev.balloonNote)lines.push('Balloon Decor: '+ev.balloonNote);
  var validItems=(Array.isArray(ev.items)?ev.items:[]).filter(function(it){
    return it&&(String(it.name||'').trim()||+(it.price||0)>0);
  });
  if(opt.items!==false&&validItems.length){
    lines.push('Items:');
    validItems.forEach(function(it){
      lines.push('• '+(String(it.name||'Item').trim())+': ₹'+(+(it.price||0)||0).toLocaleString('en-IN'));
    });
  }
  if(opt.budget!==false)lines.push((kind==='quote'?'Quoted Budget':'Total Bill')+': ₹'+m.budget.toLocaleString('en-IN'));
  if(kind!=='quote'&&opt.paid!==false)lines.push('Advance / Paid: ₹'+m.paid.toLocaleString('en-IN'));
  if(kind!=='quote'&&opt.due!==false)lines.push('Balance Due: ₹'+m.due.toLocaleString('en-IN'));
  if(opt.note!==false&&ev.billNote)lines.push('Note: '+ev.billNote);
  lines.push('--------------------------------');
  lines.push(br.footer);
  return lines.join('\n');
}
function evPhone10(p){var d=String(p||'').replace(/\D/g,'');return d.slice(-10)}
function evEnsureOtp(ev,noGen){
  if(!ev)return '';
  if(/^\d{4}$/.test(String(ev.otp||'')))return String(ev.otp);
  var fs=['decorSummary','balloonNote','clientAddr','note'];
  for(var i=0;i<fs.length;i++){
    var v=String(ev[fs[i]]||''),m=v.match(/\s*\[?OTP[:\s#-]*(\d{4})\]?/i);
    if(m){ev.otp=m[1];ev[fs[i]]=v.replace(m[0],'').trim();return ev.otp;}
  }
  if(noGen)return '';
  ev.otp=String(Math.floor(1000+Math.random()*9000));
  return ev.otp;
}
function evTrackLink(ev){var p=evPhone10(ev&&ev.clientPhone),o=evEnsureOtp(ev);return getClientEventLink()+(p?'&p='+p:'')+'&otp='+o}
function evIsPendingReq(x){return !!x&&!x.reviewedByOwner&&(x.status==='new'||x.status==='pending'||x.source==='client_link')}
function evWaToClient(ev,kind){
  var ph=evPhone10(ev.clientPhone);
  var lnk=evTrackLink(ev);save();
  var txt=buildEventDocText(ev,kind)+'\n\n*Tracking OTP: '+ev.otp+'*\nTrack status / quotation / bill: '+lnk;
  if(ph.length<10){
    toast('Client ka number save nahi hai — WhatsApp me contact chunna padega');
    window.open('https://wa.me/?text='+encodeURIComponent(txt),'_blank');
    return;
  }
  window.open('https://wa.me/91'+ph+'?text='+encodeURIComponent(txt),'_blank');
}
function evMarkQuoteSent(ev){
  ev.quoteSent=true;ev.quoteSentAt=Date.now();ev.reviewedByOwner=true;
  if(ev.status!=='rejected')ev.status='quoted';
}
function openEvExpenseForm(){
  ensureEvExp();
  var _d=(typeof date==='string'&&date)?date:new Date().toISOString().slice(0,10);
  var evOpts='<option value="">General / No specific event</option>'+(Array.isArray(S.events)?S.events:[]).filter(function(x){return x&&!evIsPendingReq(x)&&x.status!=='rejected'}).map(function(x){return '<option value="'+esc(x.id)+'">'+esc((x.eventDate||'')+' · '+(x.clientName||'Client'))+'</option>'}).join('');
  openSh(
    '<h2>Add Expense</h2>'+
    '<label>Expense Title *</label><input id="ex_t" placeholder="e.g. Balloons purchase, Labour, Petrol">'+
    '<div class="g2"><div><label>Amount (₹) *</label><input id="ex_a" type="number" inputmode="decimal" placeholder="0"></div>'+
    '<div><label>Date</label><input id="ex_d" type="date" value="'+esc(_d)+'"></div></div>'+
    '<div class="g2"><div><label>Category</label><select id="ex_c"><option>Material</option><option>Labour</option><option>Transport</option><option>Rent</option><option>Marketing</option><option>Other</option></select></div>'+
    '<div><label>Event (optional)</label><select id="ex_e">'+evOpts+'</select></div></div>'+
    '<label>Note</label><input id="ex_n" placeholder="Optional">'+
    '<button type="button" class="pri" id="exSaveBtn">Save Expense</button>'
  );
  var b=document.getElementById('exSaveBtn');
  if(b)b.onclick=function(){
    var t=(document.getElementById('ex_t').value||'').trim();
    var a=+(document.getElementById('ex_a').value||0)||0;
    if(!t||a<=0){toast('Title aur amount daalein');return;}
    S.evExpenses.unshift({
      id:uid(),title:t,amount:a,
      date:(document.getElementById('ex_d').value||_d),
      cat:document.getElementById('ex_c').value,
      evId:document.getElementById('ex_e').value||'',
      note:(document.getElementById('ex_n').value||'').trim()
    });
    save();closeSh();renderEventMode();toast('Expense added');
  };
  var f=document.getElementById('ex_t');if(f)setTimeout(function(){f.focus()},250);
}
var _evPoll=false;
async function refreshEvLeads(){
  if(_evPoll||typeof sb==='undefined'||!sb||typeof UID==='undefined'||!UID||!S)return;
  _evPoll=true;
  try{
    var r=await sb.from('cafe_data').select('data').eq('cafe_id',UID).maybeSingle();
    var d=r&&r.data&&r.data.data;
    if(d&&typeof d==='object'){
      var nm=(d.modes==='cafe'||d.modes==='event')?d.modes:'both',cm=ownerModes();
      if(nm!==cm){
        S.modes=nm;
        try{localStorage.setItem(K+(UID||''),JSON.stringify(S))}catch(e){}
        enforceModes();
        toast('Aapka plan access update hua: '+(nm==='both'?'Cafe + Event':nm==='cafe'?'Sirf Cafe Mode':'Sirf Event Mode'));
      }
    }
    if(!d||!Array.isArray(d.events))return;
    var have={};(S.events||[]).forEach(function(x){have[String(x.id)]=1});
    var add=d.events.filter(function(x){return x&&!have[String(x.id)]});
    if(!add.length)return;
    S.events=add.concat(S.events||[]);
    try{localStorage.setItem(K+(UID||''),JSON.stringify(S))}catch(e){}
    if(typeof renderEventMode==='function')renderEventMode();
    toast('🔔 Naya client request aaya hai');
  }catch(e){}finally{_evPoll=false}
}
setInterval(refreshEvLeads,20000);
document.addEventListener('visibilitychange',function(){if(!document.hidden)refreshEvLeads()});
function openEventBillModal(evId, initialMode){
  var ev=(S.events||[]).find(function(x){return x.id===evId});
  if(!ev)return;
  if(!Array.isArray(ev.items))ev.items=[];
  if(!ev.billOpts)ev.billOpts={name:true,phone:true,addr:true,date:true,decor:true,balloon:true,items:true,budget:true,paid:true,due:true,note:true};
  var o=ev.billOpts;
  var chk=function(k,lbl){
    return '<label style="display:flex;align-items:center;gap:6px;font-size:12.5px;margin:0;cursor:pointer"><input type="checkbox" data-bopt="'+k+'" '+(o[k]!==false?'checked':'')+' style="width:auto"> '+lbl+'</label>';
  };
  var quickTags=['Sticker','Banner','Photo','Balloon Arch','Lights','Backdrop'];
  var renderRows=function(){
    var box=document.getElementById('ebItemsList');
    if(!box)return;
    if(!ev.items.length){
      box.innerHTML='<div style="font-size:12px;color:var(--mut);padding:4px 0">Koi item nahi hai — tag tap karein ya "+ Custom Item" dabayein.</div>';
      return;
    }
    box.innerHTML=ev.items.map(function(it,idx){
      return '<div style="display:grid;grid-template-columns:1fr 96px 32px;gap:6px;margin-bottom:6px;align-items:center">'+
        '<input type="text" data-itn="'+idx+'" value="'+esc(it.name||'')+'" placeholder="Item naam likhein" style="padding:8px 10px;font-size:13px">'+
        '<input type="number" data-itp="'+idx+'" value="'+(+(it.price||0)||0)+'" placeholder="₹" style="padding:8px 10px;font-size:13px">'+
        '<button type="button" data-itdel="'+idx+'" style="padding:6px 0;border-radius:8px;color:var(--red);font-weight:800">×</button>'+
      '</div>';
    }).join('');
  };
  openSh(
    '<h2>'+(initialMode==='quote'?'Quotation &amp; Share':'Final Bill Builder')+'</h2>'+
    '<p class="hint">Har item ka naam aur price khud likhein — quick tags se turant row add karein.</p>'+
    '<div class="g2">'+
      '<div><label style="margin-top:0">Client Name</label><input id="eb_name" value="'+esc(ev.clientName||'')+'" placeholder="Optional"></div>'+
      '<div><label style="margin-top:0">Phone</label><input id="eb_phone" value="'+esc(ev.clientPhone||'')+'" placeholder="Optional"></div>'+
    '</div>'+
    '<div class="g2">'+
      '<div><label>Event Address</label><input id="eb_addr" value="'+esc(ev.clientAddr||'')+'" placeholder="Optional"></div>'+
      '<div><label>Event Date</label><input id="eb_date" type="date" value="'+esc(ev.eventDate||'')+'"></div>'+
    '</div>'+
    '<label>Decoration Summary</label><textarea id="eb_decor" rows="3" style="resize:vertical;min-height:76px" placeholder="Optional — poori detail likh sakte hain, nayi line ke liye Enter dabayein">'+esc(ev.decorSummary||'')+'</textarea>'+
    '<label>Balloon Decoration</label><textarea id="eb_balloon" rows="2" style="resize:vertical;min-height:56px" placeholder="Optional">'+esc(ev.balloonNote||'')+'</textarea>'+
    '<div style="background:var(--bg);padding:10px;border-radius:12px;margin-top:10px">'+
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:8px">'+
        '<b style="font-size:12.5px">Bill / Quote Items (Custom Naam + Price)</b>'+
        '<button type="button" id="ebAddCustomRowBtn" style="padding:5px 10px;border-radius:8px;font-size:12px;font-weight:700">+ Custom Item</button>'+
      '</div>'+
      '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px">'+
        quickTags.map(function(qt){
          return '<button type="button" data-qtag="'+esc(qt)+'" style="padding:4px 9px;border-radius:99px;font-size:11.5px;font-weight:700;background:var(--sf);border:1px solid var(--sep)">+ '+esc(qt)+'</button>';
        }).join('')+
      '</div>'+
      '<div id="ebItemsList"></div>'+
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;font-size:12px">'+
        '<span>Items Total: <b id="ebItemsSumLbl">₹'+calcEvItemsSum(ev).toLocaleString('en-IN')+'</b></span>'+
        '<button type="button" id="ebApplySumBtn" style="padding:4px 9px;border-radius:8px;font-size:11.5px">Set as Total</button>'+
      '</div>'+
    '</div>'+
    '<div class="g2">'+
      '<div><label>Budget / Total (₹)</label><input id="eb_bud" type="number" value="'+(+(ev.budget||0)||0)+'"></div>'+
      '<div><label>Costing (₹)</label><input id="eb_cst" type="number" value="'+(+(ev.costing||0)||0)+'"></div>'+
    '</div>'+
    '<div class="g2">'+
      '<div><label>Received / Paid (₹)</label><input id="eb_paid" type="number" value="'+(+(ev.paid||0)||0)+'"></div>'+
      '<div><label>Bill / Revision Note</label><input id="eb_note" value="'+esc(ev.billNote||'')+'" placeholder="Optional note"></div>'+
    '</div>'+
    '<div style="background:var(--bg);padding:10px;border-radius:12px;margin-top:10px">'+
      '<div style="font-size:12px;font-weight:800;margin-bottom:6px">Bill Fields Toggle (Kya-Kya Bill Me Rakhein)</div>'+
      '<div class="g2">'+
        chk('name','Client Name')+chk('phone','Phone')+
        chk('addr','Event Address')+chk('date','Event Date')+
        chk('decor','Decor Summary')+chk('balloon','Balloon Decor')+
        chk('items','Items List')+chk('budget','Budget / Total')+
        chk('paid','Advance / Paid')+chk('due','Balance Due')+chk('note','Bill Note')+
      '</div>'+
    '</div>'+
    '<div class="g2" style="margin-top:12px">'+
      '<button type="button" id="ebSaveOnlyBtn">Save Changes</button>'+
      '<button type="button" class="pri" style="margin:0" id="ebSendQuoteBtn">Send Quotation → Client WA</button>'+
    '</div>'+
    '<div class="g2" style="margin-top:8px">'+
      '<button type="button" class="pri wa" style="margin:0" id="ebSendBillBtn">Send Final Bill → Client WA</button>'+
      '<button type="button" style="margin:0" id="ebImgBtn">🖼 Save / Share Image</button>'+
    '</div>'+
    '<div style="margin-top:8px"><button type="button" class="pri" style="margin:0;width:100%;background:var(--green)" id="ebSubmitQuoteBtn">✓ Submit Quotation to Client (status update)</button></div>'+
    '<p class="hint" style="margin-top:6px">Jab tak quotation submit/send nahi hogi, client ko tracking me <b>Pending</b> dikhega.</p>'
  );
  renderRows();
  function readRowsFromDom(){
    var nextItems=[];
    document.querySelectorAll('#ebItemsList [data-itn]').forEach(function(inp){
      var idx=+inp.dataset.itn;
      var pEl=document.querySelector('#ebItemsList [data-itp="'+idx+'"]');
      nextItems.push({name:inp.value||'',price:+(pEl&&pEl.value)||0});
    });
    ev.items=nextItems;
    var sEl=document.getElementById('ebItemsSumLbl');
    if(sEl)sEl.textContent='₹'+calcEvItemsSum(ev).toLocaleString('en-IN');
  }
  var shEl=document.getElementById('sh');
  if(shEl){
    shEl.addEventListener('input',function(e){
      if(e.target&&(e.target.hasAttribute('data-itn')||e.target.hasAttribute('data-itp')))readRowsFromDom();
    });
  }
  document.getElementById('ebAddCustomRowBtn').onclick=function(){
    readRowsFromDom();ev.items.push({name:'',price:0});renderRows();
  };
  document.querySelectorAll('#sh [data-qtag]').forEach(function(qb){
    qb.onclick=function(){
      readRowsFromDom();ev.items.push({name:qb.dataset.qtag,price:0});renderRows();
    };
  });
  var applySumBtn=document.getElementById('ebApplySumBtn');
  if(applySumBtn)applySumBtn.onclick=function(){
    readRowsFromDom();
    var bEl=document.getElementById('eb_bud');
    if(bEl)bEl.value=String(calcEvItemsSum(ev));
  };
  var itListEl=document.getElementById('ebItemsList');
  if(itListEl)itListEl.onclick=function(e){
    var del=e.target.closest('[data-itdel]');
    if(!del)return;
    readRowsFromDom();
    ev.items.splice(+del.dataset.itdel,1);
    renderRows();
  };
  function syncFromModal(){
    readRowsFromDom();
    ev.clientName=(document.getElementById('eb_name').value||'').trim();
    ev.clientPhone=(document.getElementById('eb_phone').value||'').trim();
    ev.clientAddr=(document.getElementById('eb_addr').value||'').trim();
    ev.eventDate=(document.getElementById('eb_date').value||'').trim();
    ev.decorSummary=(document.getElementById('eb_decor').value||'').trim();
    ev.balloonNote=(document.getElementById('eb_balloon').value||'').trim();
    ev.budget=+(document.getElementById('eb_bud').value||0)||0;
    ev.costing=+(document.getElementById('eb_cst').value||0)||0;
    ev.paid=+(document.getElementById('eb_paid').value||0)||0;
    ev.billNote=(document.getElementById('eb_note').value||'').trim();
    document.querySelectorAll('#sh [data-bopt]').forEach(function(cb){
      ev.billOpts[cb.dataset.bopt]=cb.checked;
    });
    save();renderEventMode();
  }
  document.getElementById('ebSaveOnlyBtn').onclick=function(){syncFromModal();closeSh();toast('Event / Quotation updated');};
  document.getElementById('ebSendQuoteBtn').onclick=function(){syncFromModal();evMarkQuoteSent(ev);save();renderEventMode();evWaToClient(ev,'quote');};
  document.getElementById('ebSendBillBtn').onclick=function(){syncFromModal();ev.billSent=true;ev.billSentAt=Date.now();evInvNo(ev);if(ev.status!=='rejected')ev.status='billed';save();renderEventMode();evWaToClient(ev,'bill');};
  document.getElementById('ebImgBtn').onclick=function(){syncFromModal();sendStyledEventImageDirect(ev,initialMode==='bill'?'bill':'quote');};
  document.getElementById('ebSubmitQuoteBtn').onclick=function(){syncFromModal();evMarkQuoteSent(ev);save();renderEventMode();closeSh();toast('Quotation client ko submit ho gayi — tracking me status update hoga');};
}
function openEvNewForm(){
  var _d=(typeof date==='string'&&date)?date:new Date().toISOString().slice(0,10);
  var IDS=['ev_n','ev_p','ev_d','ev_a','ev_dec','ev_bal','ev_bud','ev_cst','ev_pd','ev_nt','ev_cnotes','ev_rev'];
  var DK='evDraft_'+(typeof UID!=='undefined'&&UID?UID:'x');
  var STEPS=['Client','Date & Place','Decor & Money'];
  var cur=0;
  function ld(){try{return JSON.parse(localStorage.getItem(DK)||'null')}catch(e){return null}}
  function sv(){try{var o={step:cur,v:{}};IDS.forEach(function(k){var e=document.getElementById(k);if(e)o.v[k]=e.value});localStorage.setItem(DK,JSON.stringify(o))}catch(e){}}
  function clr(){try{localStorage.removeItem(DK)}catch(e){}}
  var html=
    '<div class="card">'+
      '<h2>New Event</h2>'+
      '<div id="evStepBar" style="display:flex;gap:6px;margin:4px 0 12px"></div>'+
      '<div id="evStepLbl" style="font-size:13px;font-weight:700;margin-bottom:6px"></div>'+
      '<div id="evDraftNote" style="display:none;font-size:12px;color:#1D4ED8;margin-bottom:6px">Adhura draft wapas aaya. <a href="#" id="evDiscard" style="font-weight:700">Naya shuru karo</a></div>'+
      '<div class="evStep" data-s="0">'+
        '<label style="margin-top:0">Client / Bhai Name</label><input id="ev_n" placeholder="Optional" style="min-height:48px">'+
        '<label>Phone / WhatsApp</label><input id="ev_p" type="tel" placeholder="Optional" style="min-height:48px">'+
      '</div>'+
      '<div class="evStep" data-s="1" style="display:none">'+
        '<label style="margin-top:0">Event Date</label><input id="ev_d" type="date" style="min-height:48px" value="'+esc(evMonth&&evMonth!==_d.slice(0,7)?evMonth+'-15':_d)+'">'+
        '<label>Event Address</label><input id="ev_a" placeholder="Venue / address (optional)" style="min-height:48px">'+
        '<div id="evClash" style="display:none;margin-top:8px;padding:8px 10px;border-radius:10px;background:#FEF3C7;color:#92400E;font-size:12.5px;font-weight:600"></div>'+
      '</div>'+
      '<div class="evStep" data-s="2" style="display:none">'+
        '<label style="margin-top:0">Decoration Summary</label><textarea id="ev_dec" rows="3" style="resize:vertical;min-height:76px" placeholder="Theme, backdrop, stage, lights…"></textarea>'+
        '<label>Balloon Decoration</label><textarea id="ev_bal" rows="2" style="resize:vertical;min-height:56px" placeholder="Arch, garland, helium, colors…"></textarea>'+
        '<div class="g2">'+
          '<div><label>Budget / Quote (₹)</label><input id="ev_bud" type="number" placeholder="0"></div>'+
          '<div><label>Costing (₹)</label><input id="ev_cst" type="number" placeholder="0"></div>'+
        '</div>'+
        '<div class="g2">'+
          '<div><label>Received / Advance (₹)</label><input id="ev_pd" type="number" placeholder="0"></div>'+
          '<div><label>Note</label><input id="ev_nt" placeholder="Optional note"></div>'+
        '</div>'+
        '<div class="g2">'+
          '<div><label>Cost Breakup Note</label><input id="ev_cnotes" placeholder="Balloons, stand, lights…"></div>'+
          '<div><label>Revision Note</label><input id="ev_rev" placeholder="v1 / call note…"></div>'+
        '</div>'+
      '</div>'+
      '<div style="display:flex;gap:8px;margin-top:12px">'+
        '<button type="button" id="evBack" style="flex:1;padding:14px;font-size:15px;border-radius:13px;font-weight:700;background:var(--bg);color:var(--tx);border:1.5px solid var(--tx)">Back</button>'+
        '<button type="button" class="pri" id="evNext" style="flex:2;margin-top:0;padding:14px">Next</button>'+
      '</div>'+
    '</div>';
  openSh(html);
  function g(id){var e=document.getElementById(id);return e?e.value.trim():''}
  function clash(){
    var box=document.getElementById('evClash'),d=g('ev_d');if(!box)return;
    var n=(S.events||[]).filter(function(x){return x.eventDate===d&&d}).length;
    if(n){box.style.display='block';box.textContent='Dhyan dein: is tareekh par pehle se '+n+' event hai.'}else box.style.display='none';
  }
  function show(){
    document.querySelectorAll('.evStep').forEach(function(s){s.style.display=(+s.dataset.s===cur)?'block':'none'});
    var bar=document.getElementById('evStepBar');
    bar.innerHTML=STEPS.map(function(_,i){return '<div style="flex:1;height:6px;border-radius:99px;background:'+(i<=cur?'var(--blue)':'#CBD5E1')+'"></div>'}).join('');
    document.getElementById('evStepLbl').textContent='Step '+(cur+1)+' of '+STEPS.length+' · '+STEPS[cur];
    document.getElementById('evBack').style.display=cur?'block':'none';
    document.getElementById('evNext').textContent=(cur===STEPS.length-1)?'Save Event':'Next';
    if(cur===1)clash();
    sv();
  }
  var dr=ld();
  if(dr&&dr.v){
    var any=false;IDS.forEach(function(k){var e=document.getElementById(k);if(e&&dr.v[k]!=null&&dr.v[k]!==''){e.value=dr.v[k];if(k!=='ev_d')any=true}});
    if(any){cur=Math.min(dr.step||0,STEPS.length-1);document.getElementById('evDraftNote').style.display='block'}
  }
  document.getElementById('evDiscard').onclick=function(ev){ev.preventDefault();clr();closeSh();openEvNewForm()};
  IDS.forEach(function(k){var e=document.getElementById(k);if(e)e.addEventListener('input',function(){sv();if(k==='ev_d')clash()})});
  document.getElementById('evBack').onclick=function(){if(cur>0){cur--;show()}};
  document.getElementById('evNext').onclick=function(){
    if(cur<STEPS.length-1){cur++;show();return}
    var item={
      id:uid(),
      clientName:g('ev_n')||'Event Client',
      clientPhone:g('ev_p'),
      clientAddr:g('ev_a'),
      eventDate:g('ev_d'),
      decorSummary:g('ev_dec'),
      balloonNote:g('ev_bal'),
      budget:+g('ev_bud')||0,
      costing:+g('ev_cst')||0,
      paid:+g('ev_pd')||0,
      billNote:g('ev_nt'),
      costNotes:g('ev_cnotes'),
      revNote:g('ev_rev'),
      items:[],
      billOpts:{name:true,phone:true,addr:true,date:true,decor:true,balloon:true,items:true,budget:true,paid:true,due:true,note:true}
    };
    S.events.unshift(item);save();clr();closeSh();renderEventMode();toast('Event saved');
  };
  show();
  if(cur===0){var f=document.getElementById('ev_n');if(f)setTimeout(function(){f.focus()},250)}
}


