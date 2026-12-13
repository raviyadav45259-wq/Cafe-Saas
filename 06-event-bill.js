function evCurYm(){return ymd(new Date()).slice(0,7)}
function evShiftMonth(d){var p=(evMonth||evCurYm()).split('-'),y=+p[0],m=+p[1]-1+d;y+=Math.floor(m/12);m=((m%12)+12)%12;evMonth=y+'-'+String(m+1).padStart(2,'0');evMonthAuto=(evMonth===evCurYm());renderEventMode()}
function renderEventMode(){
  if(!S){var w0=document.getElementById('eventModeWrap');if(w0)w0.innerHTML='<div class="skel" style="height:56px;margin-bottom:10px"></div><div class="skel" style="height:110px;margin-bottom:10px"></div><div class="skel" style="height:150px"></div>';return}
  if(evMonthAuto&&evMonth&&evMonth!==evCurYm())evMonth=evCurYm();
  var wrap=document.getElementById('eventModeWrap');
  if(!wrap)return;
  var br=getEvBrand();
  var allEvs=Array.isArray(S.events)?S.events:[];
  var _otpChg=false;allEvs.forEach(function(x){if(x&&!x.otp&&evEnsureOtp(x,true))_otpChg=true});if(_otpChg)save();
  var pendingReqs=allEvs.filter(evIsPendingReq);
  var mEvs=allEvs.filter(function(x){
    if(evIsPendingReq(x)||x.status==='rejected')return false;
    var ed=String(x.eventDate||'');
    var mOk=!evMonth || ed.indexOf(evMonth)===0;
    if(!mOk)return false;
    var mm=calcEvMetrics(x);
    if(evPayFilter==='due')return mm.due>0;
    if(evPayFilter==='paid')return mm.due<=0;
    return true;
  }).slice().sort(function(a,b){return String(a.eventDate||'').localeCompare(String(b.eventDate||''))});

  var totB=0,totC=0,totP=0,totD=0;
  mEvs.forEach(function(x){var m=calcEvMetrics(x);totB+=m.budget;totC+=m.costing;totP+=m.paid;totD+=m.due;});
  var margin=totB-totC;
  var maxVal=Math.max(totB,totC,totP,1);
  var bPct=Math.min(100,Math.round((totB/maxVal)*100));
  var cPct=Math.min(100,Math.round((totC/maxVal)*100));
  var pPct=Math.min(100,Math.round((totP/maxVal)*100));

  var shareEvUrl=getClientEventLink();
  var subTabs=[
    ['orders','Orders'],
    ['budget','Budget'],
    ['quotations','Quotations'],
    ['billing','Billing'],
    ['growth','Growth']
  ];
  var subTabBar='<div style="display:flex;gap:5px;overflow-x:auto;padding-bottom:4px;margin-bottom:12px">'+
    subTabs.map(function(st){
      var act=(evSubTab===st[0]);
      return '<button type="button" data-evtab="'+st[0]+'" style="padding:8px 12px;border-radius:10px;border:1px solid var(--sep);font-size:12px;font-weight:800;white-space:nowrap;cursor:pointer;'+(act?'background:var(--purple);color:#fff;border-color:var(--purple)':'background:var(--sf);color:var(--tx)')+'">'+st[1]+'</button>';
    }).join('')+
  '</div>';

  var dayBarsHtml=mEvs.length
    ?mEvs.map(function(ev){
      var m=calcEvMetrics(ev);
      var w=Math.max(12,Math.min(100,Math.round(((m.budget||m.costing||1)/maxVal)*100)));
      var dayTag=ev.eventDate?ev.eventDate.slice(8,10):'--';
      return '<div style="margin-bottom:8px">'+
        '<div style="display:flex;justify-content:space-between;font-size:12px;font-weight:700;margin-bottom:3px">'+
          '<span>'+esc(dayTag)+' · '+esc(ev.clientName||'Client')+' <span style="color:var(--mut);font-weight:500">('+(ev.decorSummary?esc(ev.decorSummary.replace(/\s*\n+\s*/g,' ').slice(0,26)):'Decor')+')</span></span>'+
          '<span>₹'+m.budget.toLocaleString('en-IN')+'</span>'+
        '</div>'+
        '<div style="height:8px;border-radius:99px;background:var(--bg);overflow:hidden">'+
          '<div style="height:100%;width:'+w+'%;border-radius:99px;background:linear-gradient(90deg,var(--purple),var(--blue))"></div>'+
        '</div>'+
      '</div>';
    }).join('')
    :'<div style="font-size:12.5px;color:var(--mut);padding:6px 0">Is month ke liye koi event chart data nahi hai.</div>';

  var listHtml=mEvs.length?mEvs.map(function(ev){
    var m=calcEvMetrics(ev);
    var itList=(Array.isArray(ev.items)?ev.items:[]).filter(function(x){return x&&(String(x.name||'').trim()||+(x.price||0)>0)});
    return '<div style="border-top:1px dashed var(--sep);padding:10px 0;font-size:13px">'+
      '<div style="display:flex;justify-content:space-between;gap:8px"><b>'+esc(ev.eventDate||'No Date')+' · '+esc(ev.clientName||'Client')+'</b><b>₹'+m.budget.toLocaleString('en-IN')+'</b></div>'+
      (ev.clientAddr?'<div style="color:var(--mut);font-size:12px;margin-top:2px">Address: '+esc(ev.clientAddr)+'</div>':'')+
      (ev.decorSummary?'<div style="margin-top:3px;white-space:pre-line">Decor: '+esc(ev.decorSummary)+'</div>':'')+
      (ev.balloonNote?'<div style="color:var(--mut);font-size:12px;white-space:pre-line">Balloons: '+esc(ev.balloonNote)+'</div>':'')+
      (itList.length?'<div style="margin-top:4px;font-size:12px;color:var(--mut)">Items: '+itList.map(function(x){return esc(x.name)+' ₹'+(+(x.price||0)||0)}).join(' · ')+'</div>':'')+
      (ev.costNotes?'<div style="color:var(--mut);font-size:12px">Cost Breakup: '+esc(ev.costNotes)+'</div>':'')+
      (ev.revNote?'<div style="color:var(--blue);font-size:12px">Revision: '+esc(ev.revNote)+'</div>':'')+
      '<div style="margin-top:4px;font-size:12px">Costing: <b>₹'+m.costing.toLocaleString('en-IN')+'</b> · Margin: <b style="color:'+(m.profit>=0?'var(--green)':'var(--red)')+'">₹'+m.profit.toLocaleString('en-IN')+'</b> · Paid: <b style="color:var(--green)">₹'+m.paid.toLocaleString('en-IN')+'</b> · Due: <b style="color:var(--red)">₹'+m.due.toLocaleString('en-IN')+'</b></div>'+
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">'+
        '<button type="button" data-evquote="'+esc(ev.id)+'" style="padding:6px 10px;border-radius:9px;font-size:12px">Quote / Edit</button>'+
        '<button type="button" data-evbill="'+esc(ev.id)+'" style="padding:6px 10px;border-radius:9px;font-size:12px;background:var(--green);color:#fff;border:0">Final Bill</button>'+
        '<button type="button" data-evpaid="'+esc(ev.id)+'" style="padding:6px 10px;border-radius:9px;font-size:12px">+ Paid</button>'+
        '<button type="button" data-evdel="'+esc(ev.id)+'" style="padding:6px 10px;border-radius:9px;font-size:12px;color:var(--red)">Delete</button>'+
      '</div>'+
    '</div>';
  }).join(''):'<p class="empty">Is month me koi event record nahi hai.</p>';

  ensureEvExp();
  var mExp=S.evExpenses.filter(function(x){return !evMonth||String(x.date||'').indexOf(evMonth)===0}).slice().sort(function(a,b){return String(b.date||'').localeCompare(String(a.date||''))});
  var totExp=mExp.reduce(function(a,x){return a+(+x.amount||0)},0);
  var expHtml='<div class="card">'+
    '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h2 style="margin:0">Expenses ('+mExp.length+')</h2>'+
    '<button type="button" class="pri" style="margin:0;padding:9px 14px;width:auto" data-evaddexp="1">+ Add Expense</button></div>'+
    '<div class="g2" style="margin-top:10px">'+
      '<div style="background:var(--bg);padding:10px;border-radius:12px"><small style="color:var(--mut)">Total Expenses</small><div style="font-size:17px;font-weight:800;color:var(--red)">₹'+totExp.toLocaleString('en-IN')+'</div></div>'+
      '<div style="background:var(--bg);padding:10px;border-radius:12px"><small style="color:var(--mut)">Profit after Expenses</small><div style="font-size:17px;font-weight:800;color:'+((margin-totExp)>=0?'var(--green)':'var(--red)')+'">₹'+(margin-totExp).toLocaleString('en-IN')+'</div></div>'+
    '</div>'+
    (mExp.length?mExp.map(function(x){
      var evn=x.evId?S.events.find(function(e){return String(e.id)===String(x.evId)}):null;
      return '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;border-top:1px dashed var(--sep);padding:9px 0;font-size:13px">'+
        '<div><b>'+esc(x.title)+'</b><div style="color:var(--mut);font-size:11.5px">'+esc(x.date||'')+' · '+esc(x.cat||'Other')+(evn?' · '+esc(evn.clientName||'Event'):'')+(x.note?' · '+esc(x.note):'')+'</div></div>'+
        '<div style="display:flex;align-items:center;gap:8px"><b>₹'+(+x.amount||0).toLocaleString('en-IN')+'</b><button type="button" data-evexpdel="'+esc(x.id)+'" style="padding:4px 9px;border-radius:8px;font-size:11.5px;color:var(--red)">✕</button></div>'+
      '</div>';
    }).join(''):'<p class="empty" style="margin-top:10px">Is month me koi alag expense add nahi hua. "+ Add Expense" dabayein.</p>')+
  '</div>';
  var reqHtml=pendingReqs.length?'<div class="card" style="border:1.5px solid var(--orange)">'+
    '<h2>🔔 New Client Requests ('+pendingReqs.length+')</h2>'+
    '<p class="hint">Client ne form bhara hai. Quotation submit hone tak client ko <b>Pending</b> dikhega.</p>'+
    pendingReqs.map(function(rq){
      return '<div style="border-top:1px dashed var(--sep);padding:10px 0;font-size:13px">'+
        '<b>'+esc(rq.clientName||'Client')+'</b>'+(rq.clientPhone?' <span style="color:var(--mut);font-size:12px">('+esc(rq.clientPhone)+')</span>':'')+
        '<div style="margin-top:3px">'+(rq.eventDate?'<b>Date:</b> '+esc(rq.eventDate)+' · ':'')+(rq.balloonNote?'<b>Event:</b> '+esc(rq.balloonNote):'')+'</div>'+
        (rq.clientAddr?'<div style="color:var(--mut);font-size:12px">Location: '+esc(rq.clientAddr)+'</div>':'')+
        (rq.decorSummary?'<div style="white-space:pre-line">Details: '+esc(rq.decorSummary)+'</div>':'')+
        (rq.otp?'<div style="color:var(--mut);font-size:12px">Tracking OTP: <b>'+esc(rq.otp)+'</b></div>':'')+
        (+rq.budget>0?'<div style="color:var(--mut);font-size:12px">Client budget: ₹'+(+rq.budget).toLocaleString('en-IN')+'</div>':'')+
        '<div class="g2" style="margin-top:8px">'+
          '<button type="button" class="pri" style="margin:0" data-rqquote="'+esc(rq.id)+'">Make Quotation</button>'+
          '<button type="button" style="margin:0;background:var(--green);color:#fff;border:0" data-rqok="'+esc(rq.id)+'">✓ Approve</button>'+
        '</div>'+
        '<button type="button" style="margin:8px 0 0;width:100%;color:var(--red)" data-rqno="'+esc(rq.id)+'">✕ Reject</button>'+
      '</div>';
    }).join('')+
  '</div>':'';
  var wkHtml='';
  (function(){
    var t0=new Date();t0.setHours(0,0,0,0);var t1=new Date(t0.getTime()+7*86400000);
    var tk=ymd(t0),wk=ymd(t1);
    var live=allEvs.filter(function(x){return x&&!evIsPendingReq(x)&&x.status!=='rejected'&&x.eventDate});
    var cnt={};live.forEach(function(x){cnt[x.eventDate]=(cnt[x.eventDate]||0)+1});
    var soon=live.filter(function(x){return x.eventDate>=tk&&x.eventDate<=wk}).sort(function(a,b){return String(a.eventDate).localeCompare(String(b.eventDate))});
    if(!allEvs.length){
      wkHtml='<div class="card" style="text-align:center;padding:22px 14px"><div style="font-size:14px;margin-bottom:10px">Abhi koi event nahi hai</div><button type="button" class="pri" id="evFirstBtn" style="margin:0;min-height:48px">+ Pehla event jodein</button></div>';
      return;
    }
    wkHtml='<div class="card"><h2 style="margin:0 0 6px">Aaj aur is hafte ke events ('+soon.length+')</h2>'+
      (soon.length?soon.map(function(ev){
        var m=calcEvMetrics(ev),isT=ev.eventDate===tk;
        return '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;padding:9px 0;border-top:1px dashed var(--sep);font-size:13.5px">'+
          '<div><b>'+(isT?'<span style="color:var(--red)">AAJ</span> · ':'')+esc(ev.eventDate.slice(5).split('-').reverse().join('/'))+' · '+esc(ev.clientName||'Client')+'</b>'+
          (cnt[ev.eventDate]>1?'<div style="font-size:12px;font-weight:700;color:#92400E">⚠ Is tareekh par '+cnt[ev.eventDate]+' events</div>':'')+'</div>'+
          '<span style="font-size:12px;font-weight:700;color:'+(m.due>0?'var(--red)':'var(--green)')+'">'+(m.due>0?'Due ₹'+m.due.toLocaleString('en-IN'):'Paid ✓')+'</span></div>';
      }).join(''):'<div style="font-size:12.5px;color:var(--mut);padding:6px 0">Is hafte koi event nahi.</div>')+'</div>';
  })();
  var bodyHtml='';
  if(evSubTab==='orders'){
    bodyHtml=
      reqHtml+wkHtml+
      '<div class="card">'+
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">'+
          '<h2 style="margin:0">Monthly Chart &amp; Orders</h2>'+
          '<div style="display:flex;gap:5px">'+
            '<button type="button" data-evpf="all" style="padding:5px 9px;border-radius:8px;font-size:11.5px;font-weight:700;'+(evPayFilter==='all'?'background:var(--blue);color:#fff;border:0':'')+'">All</button>'+
            '<button type="button" data-evpf="due" style="padding:5px 9px;border-radius:8px;font-size:11.5px;font-weight:700;'+(evPayFilter==='due'?'background:var(--blue);color:#fff;border:0':'')+'">Due</button>'+
            '<button type="button" data-evpf="paid" style="padding:5px 9px;border-radius:8px;font-size:11.5px;font-weight:700;'+(evPayFilter==='paid'?'background:var(--blue);color:#fff;border:0':'')+'">Paid</button>'+
          '</div>'+
        '</div>'+
        '<div style="margin-top:10px;background:var(--bg);border-radius:14px;padding:12px">'+dayBarsHtml+'</div>'+
      '</div>'+
      '<div class="card"><h2>Date-Wise Events ('+mEvs.length+')</h2>'+listHtml+'</div>';
  }else if(evSubTab==='budget'){
    bodyHtml=
      expHtml+
      '<div class="card">'+
        '<h2>Event Budget, Costing &amp; Margin</h2>'+
        '<div class="g2">'+
          '<div style="background:var(--bg);padding:10px;border-radius:12px"><small style="color:var(--mut)">Budget</small><div style="font-size:17px;font-weight:800">₹'+totB.toLocaleString('en-IN')+'</div></div>'+
          '<div style="background:var(--bg);padding:10px;border-radius:12px"><small style="color:var(--mut)">Costing</small><div style="font-size:17px;font-weight:800;color:var(--amber)">₹'+totC.toLocaleString('en-IN')+'</div></div>'+
          '<div style="background:var(--bg);padding:10px;border-radius:12px"><small style="color:var(--mut)">Received</small><div style="font-size:17px;font-weight:800;color:var(--green)">₹'+totP.toLocaleString('en-IN')+'</div></div>'+
          '<div style="background:var(--bg);padding:10px;border-radius:12px"><small style="color:var(--mut)">Net Margin</small><div style="font-size:17px;font-weight:800;color:'+(margin>=0?'var(--green)':'var(--red)')+'">₹'+margin.toLocaleString('en-IN')+'</div></div>'+
        '</div>'+
        '<div style="margin-top:12px;background:var(--bg);border-radius:14px;padding:12px">'+
          '<div style="font-size:11.5px;display:flex;justify-content:space-between;margin-bottom:3px"><span>Budget</span><b>₹'+totB.toLocaleString('en-IN')+'</b></div>'+
          '<div style="height:7px;border-radius:99px;background:var(--sf);margin-bottom:8px"><div style="height:100%;width:'+bPct+'%;border-radius:99px;background:var(--blue)"></div></div>'+
          '<div style="font-size:11.5px;display:flex;justify-content:space-between;margin-bottom:3px"><span>Costing</span><b>₹'+totC.toLocaleString('en-IN')+'</b></div>'+
          '<div style="height:7px;border-radius:99px;background:var(--sf);margin-bottom:8px"><div style="height:100%;width:'+cPct+'%;border-radius:99px;background:var(--amber)"></div></div>'+
          '<div style="font-size:11.5px;display:flex;justify-content:space-between;margin-bottom:3px"><span>Received</span><b>₹'+totP.toLocaleString('en-IN')+'</b></div>'+
          '<div style="height:7px;border-radius:99px;background:var(--sf)"><div style="height:100%;width:'+pPct+'%;border-radius:99px;background:var(--green)"></div></div>'+
        '</div>'+
      '</div>'+
      '<div class="card"><h2>Event-Wise Cost &amp; Due</h2>'+listHtml+'</div>';
  }else if(evSubTab==='quotations'){
    bodyHtml='<div class="card"><h2>Quotations &amp; Revisions ('+mEvs.length+')</h2><p class="hint">Kisi bhi event par "Quote / Edit" dabakar items, revision note aur WhatsApp quotation bhejein.</p>'+listHtml+'</div>';
  }else if(evSubTab==='billing'){
    bodyHtml='<div class="card"><h2>Event Final Billing ('+mEvs.length+')</h2><p class="hint">"Final Bill" dabakar kaun-se fields bill me rakhne hain chunein aur WhatsApp ya Print karein.</p>'+listHtml+'</div>';
  }else{
    var fbs=Array.isArray(S.feedbacks)?S.feedbacks:[];
    bodyHtml=
      '<div class="card">'+
        '<h2>Event Business Profile &amp; Client Link</h2>'+
        '<p class="hint">Client Link upar header ke "Client Link" button se copy karein.</p>'+
        '<div class="g2">'+
          '<div><label>Event Brand Name</label><input id="ep_name" value="'+esc((S.evProfile&&S.evProfile.name)||'')+'" placeholder="'+esc(S.cafe||'Event Decor')+'"></div>'+
          '<div><label>Event Contact / WA</label><input id="ep_phone" value="'+esc((S.evProfile&&S.evProfile.phone)||'')+'" placeholder="Optional"></div>'+
        '</div>'+
        '<div class="g2">'+
          '<div><label>Event Office / Address</label><input id="ep_addr" value="'+esc((S.evProfile&&S.evProfile.addr)||'')+'" placeholder="Optional"></div>'+
          '<div><label>Bill Footer Line</label><input id="ep_foot" value="'+esc((S.evProfile&&S.evProfile.footer)||'Thank you!')+'"></div>'+
        '</div>'+
        '<label style="margin-top:10px">Event Logo (Optional — alag event brand logo)</label>'+
        '<input id="ep_logo" type="file" accept="image/*" style="padding:6px;font-size:12px">'+
        ((S.evProfile&&S.evProfile.logo)?'<div style="display:flex;align-items:center;gap:10px;margin-top:8px"><img src="'+S.evProfile.logo+'" style="width:48px;height:48px;border-radius:11px;object-fit:cover;border:1px solid var(--sep)"><button type="button" id="epRemoveLogoBtn" style="padding:6px 10px;font-size:12px;color:var(--red)">Remove Logo</button></div>':'')+
        '<button type="button" class="pri" id="epSaveBtn">Save Event Profile</button>'+
      '</div>'+
      '<div class="card"><h2>Client Feedbacks ('+fbs.length+')</h2>'+(fbs.length?fbs.map(function(fb){return '<div class="li"><span><b>'+esc(fb.customerName||'Guest')+' · ★'+(fb.rating||5)+'</b><br><small>'+esc(fb.comment||'')+'</small></span></div>'}).join(''):'<p class="empty">Abhi koi feedback nahi aaya.</p>')+'</div>';
  }

  wrap.innerHTML=
    '<div class="card" style="padding:12px 14px">'+
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">'+
        '<div><b style="font-size:16px">'+esc(br.name)+' · Event Business</b><div style="font-size:11.5px;color:var(--mut)">Month: '+esc(evMonth||'All')+'</div></div>'+
        '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">'+
          '<button type="button" id="evMonthPrev" style="margin:0;padding:7px 10px;font-size:14px;border-radius:10px">‹</button>'+
          '<input type="month" id="evMonthPick" value="'+esc(evMonth)+'" style="width:auto;padding:6px 9px;font-size:12px">'+
          '<button type="button" id="evMonthNext" style="margin:0;padding:7px 10px;font-size:14px;border-radius:10px">›</button>'+
          '<button type="button" class="pri" style="margin:0;padding:7px 11px;font-size:12px" id="copyEvLinkBtn">Client Link</button>'+
        '</div>'+
      '</div>'+
    '</div>'+
    bodyHtml;

  var fb=document.getElementById('evFirstBtn');if(fb)fb.onclick=function(){openEvNewForm()};
  var mp=document.getElementById('evMonthPick');
  if(mp)mp.onchange=function(){if(!this.value)return;evMonth=this.value;evMonthAuto=(evMonth===evCurYm());renderEventMode()};
  var mPrev=document.getElementById('evMonthPrev'),mNext=document.getElementById('evMonthNext');
  if(mPrev)mPrev.onclick=function(){evShiftMonth(-1)};
  if(mNext)mNext.onclick=function(){evShiftMonth(1)};
  var copyBtn=document.getElementById('copyEvLinkBtn');
  if(copyBtn)copyBtn.onclick=function(){
    var url=getClientEventLink();
    if(navigator.clipboard)navigator.clipboard.writeText(url).catch(function(){});
    toast('Client Event Link copied!');
  };
  var epRemLogo=document.getElementById('epRemoveLogoBtn');
  if(epRemLogo)epRemLogo.onclick=function(){
    S.evProfile=Object.assign({},S.evProfile||{},{logo:''});
    save();renderEventMode();toast('Event logo removed');
  };
  var epSave=document.getElementById('epSaveBtn');
  if(epSave)epSave.onclick=function(){
    var curLogo=(S.evProfile&&S.evProfile.logo)||'';
    var fInp=document.getElementById('ep_logo');
    var finishEp=function(logoData){
      S.evProfile={
        name:(document.getElementById('ep_name').value||'').trim(),
        phone:(document.getElementById('ep_phone').value||'').trim(),
        addr:(document.getElementById('ep_addr').value||'').trim(),
        footer:(document.getElementById('ep_foot').value||'').trim()||'Thank you!',
        logo:logoData||''
      };
      save();renderEventMode();toast('Event profile & logo saved');
    };
    if(fInp&&fInp.files&&fInp.files[0]){
      var rd=new FileReader(),im=new Image();
      rd.onload=function(){
        im.onload=function(){
          var k=Math.min(1,260/Math.max(im.width,im.height));
          var cv=document.createElement('canvas');
          cv.width=Math.max(1,Math.round(im.width*k));
          cv.height=Math.max(1,Math.round(im.height*k));
          cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);
          finishEp(cv.toDataURL('image/png'));
        };
        im.onerror=function(){finishEp(curLogo);};
        im.src=rd.result;
      };
      rd.readAsDataURL(fInp.files[0]);
    }else{
      finishEp(curLogo);
    }
  };
  wrap.onclick=async function(e){
    var xa=e.target.closest('[data-evaddexp]');
    if(xa){openEvExpenseForm();return;}
    var xd=e.target.closest('[data-evexpdel]');
    if(xd){S.evExpenses=S.evExpenses.filter(function(x){return String(x.id)!==String(xd.dataset.evexpdel)});save();renderEventMode();toast('Expense removed');return;}
    var rq1=e.target.closest('[data-rqquote]'),rq2=e.target.closest('[data-rqok]'),rq3=e.target.closest('[data-rqno]');
    if(rq1||rq2||rq3){
      var rid=(rq1||rq2||rq3).dataset[rq1?'rqquote':rq2?'rqok':'rqno'];
      var rt=S.events.find(function(x){return String(x.id)===String(rid)});
      if(!rt)return;
      rt.reviewedByOwner=true;
      if(rq3){rt.status='rejected';rt.rejectedAt=Date.now();save();renderEventMode();toast('Request reject ho gayi — client ko Rejected dikhega');return;}
      rt.status='approved';save();renderEventMode();
      if(rq1){openEventBillModal(rt.id,'quote');}
      else toast('Approved — ab Quote/Bill se quotation bhejein (tab tak client ko Pending dikhega)');
      return;
    }
    var et=e.target.closest('[data-evtab]');
    if(et){evSubTab=et.dataset.evtab;renderEventMode();return;}
    var pf=e.target.closest('[data-evpf]');
    if(pf){evPayFilter=pf.dataset.evpf;renderEventMode();return;}
    var eq=e.target.closest('[data-evquote]');
    if(eq){openEventBillModal(eq.dataset.evquote,'quote');return;}
    var eb=e.target.closest('[data-evbill]');
    if(eb){openEventBillModal(eb.dataset.evbill,'bill');return;}
    var dp=e.target.closest('[data-evpaid]');
    if(dp){
      var v=await ask({t:'Add Received Amount',p:'Kitna paisa aur mila? (₹)',f:'number',v:'500',ok:'Add'});
      if(v===null)return;
      var target=S.events.find(function(x){return x.id===dp.dataset.evpaid});
      if(target){target.paid=(+(target.paid||0)||0)+(+v||0);save();renderEventMode();toast('Payment updated');}
      return;
    }
    var dd=e.target.closest('[data-evdel]');
    if(dd){
      snapUndo();
      S.events=S.events.filter(function(x){return x.id!==dd.dataset.evdel});
      save();renderEventMode();
    }
  };
}

