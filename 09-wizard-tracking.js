var wizStep=1;
function openWiz(step){wizStep=step||1;document.getElementById('wizOv').className='s';renderWiz();window.scrollTo(0,0)}
function closeWiz(){document.getElementById('wizOv').className=''}
function renderWiz(){
  var el=document.getElementById('wizIn');if(!el)return;
  var pct=Math.min(100,wizStep*25),R=S.rcp;
  if(wizStep===5){
    var u=pubUrl();
    el.innerHTML='<div class="card celeb"><div class="celeb-ic">✓</div><h2 style="font-size:24px;margin-bottom:6px">Your Cafe is Live!</h2><p class="hint" style="font-size:14px;margin-bottom:18px"><b>'+esc(S.cafe)+'</b> ka poora setup ready hai. Ab aap bookings, public page aur live notifications use kar sakte hain.</p>'+
      '<div class="g2" style="margin-bottom:10px"><button class="pri" style="margin:0" data-a="copyPub">Copy Public Link</button><a class="pri wa" style="margin:0;text-align:center;text-decoration:none" href="'+u+'" target="_blank" rel="noopener">Open Public Page</a></div>'+
      '<button style="width:100%;margin-bottom:10px" data-a="testNotif">Send Test Notification</button>'+
      '<button class="pri" style="background:var(--tx);color:var(--bg)" data-a="wizDone">Open Dashboard →</button></div>';
    return;
  }
  var hd='<div class="wiz-hd"><b>Setup Wizard</b><small>Step '+wizStep+' of 4</small></div><div class="wiz-prog"><i style="width:'+pct+'%"></i></div>';
  var body='';
  if(wizStep===1){
    body='<div class="card"><h2>1. Cafe Profile &amp; Logo</h2><p class="hint">Ye details aapke App, Public Page aur Receipt PDF par dikhengi.</p>'+
      '<label>Cafe Logo</label>'+(R.logo?'<div class="lg" style="margin-bottom:8px"><img src="'+R.logo+'" style="width:52px;height:52px;object-fit:cover;border-radius:12px"><button data-a="lgx">Remove</button></div>':'<input id="rc_logo" type="file" accept="image/*">')+
      '<label>Cafe Name *</label><input id="s_cafe" value="'+esc(S.cafe)+'" placeholder="e.g. Party Palace">'+
      '<label>Owner WhatsApp Number</label><input id="s_own" type="tel" value="'+esc(S.owner||'')+'" placeholder="10-digit number">'+
      '<label>Google Maps Link (Optional)</label><input id="s_loc" type="url" value="'+esc(S.loc||'')+'" placeholder="https://maps.app.goo.gl/..."></div>';
  }else if(wizStep===2){
    body='<div class="card"><h2>2. Rooms &amp; Packages</h2><p class="hint">Apne party rooms aur decoration packages set karein.</p>'+
      '<label>Rooms</label>'+S.rooms.map(function(r){return '<div class="li"><span>'+esc(r.name)+'</span><button style="color:var(--red);padding:5px 9px;font-size:12px" data-a="rr" data-i="'+r.id+'">Remove</button></div>'}).join('')+
      '<div class="row" style="margin-top:6px"><input id="n_room" placeholder="New room name"><button data-a="ar">Add</button></div>'+
      '<label style="margin-top:14px">Decoration Packages</label>'+S.packages.map(function(p){return '<div class="li"><span>'+esc(p.name)+' — ₹'+p.price+'</span><button style="color:var(--red);padding:5px 9px;font-size:12px" data-a="rp" data-i="'+p.id+'">Remove</button></div>'}).join('')+
      '<div class="row" style="margin-top:6px"><input id="n_pn" placeholder="Package"><input id="n_pp" type="number" placeholder="Rs" style="max-width:90px"><button data-a="ap">Add</button></div></div>';
  }else if(wizStep===3){
    body='<div class="card"><h2>3. Payment &amp; Security</h2><p class="hint">Receipt UPI QR aur Staff Mode lock ke liye.</p>'+
      '<label>UPI ID (Optional)</label><input id="s_upi" value="'+esc(S.upi||'')+'" placeholder="cafe@upi">'+
      '<label>Safai Gap between parties (Minutes)</label><input id="s_gap" type="number" value="'+gp()+'">'+
      '<label>Owner PIN (4–6 digits for Staff Mode)</label><input id="s_pin" type="password" inputmode="numeric" maxlength="6" value="'+esc(S.pin||'')+'" placeholder="e.g. 1234"></div>';
  }else if(wizStep===4){
    body='<div class="card"><h2>4. WhatsApp Messages</h2><p class="hint">Keywords tap karke apna message customize karein aur neeche live preview dekhein.</p>'+
      tplField('Booking Confirm Message','t_c',S.tpl.c,4)+
      tplField('Lead Inquiry Message','t_q',S.tpl.q,4)+'</div>';
  }
  var nav='<div class="g2" style="margin-top:12px">'+(wizStep>1?'<button data-a="wizPrev">← Back</button>':'<button data-a="wizSkip" style="color:var(--mut)">Skip for now</button>')+'<button class="pri" style="margin:0" data-a="wizNext">'+(wizStep===4?'Finish Setup ✓':'Next →')+'</button></div>';
  el.innerHTML=hd+body+nav;
}

var savedTheme=localStorage.getItem('pr_theme');if(savedTheme)document.documentElement.setAttribute('data-theme',savedTheme);


/* Client Activity & Telemetry Tracker (v24) */
var TEL_KEY='pr_tel_v24_';
var TEL={
  lastSeenAt:0,lastActionAt:0,lastAction:'Opened App',
  todayDate:ymd(new Date()),todayActiveSec:0,totalActiveSec:0,sessionsCount:1,
  counts:{bookings:0,leads:0,waSent:0,pdfs:0,settings:0}
};
function loadTel(){
  try{
    var raw=JSON.parse(localStorage.getItem(TEL_KEY+(UID||'local'))||'null');
    if(raw&&typeof raw==='object'){
      TEL=Object.assign({},TEL,raw);
      TEL.counts=Object.assign({bookings:0,leads:0,waSent:0,pdfs:0,settings:0},raw.counts||{});
      var td=ymd(new Date());
      if(TEL.todayDate!==td){TEL.todayDate=td;TEL.todayActiveSec=0}
      TEL.sessionsCount=(+TEL.sessionsCount||0)+1;
    }
  }catch(e){}
  TEL.lastSeenAt=Date.now();
  persistTel(false);
}
function persistTel(pushRemote){
  try{localStorage.setItem(TEL_KEY+(UID||'local'),JSON.stringify(TEL))}catch(e){}
  if(S){S.telemetry=Object.assign({},TEL,{counts:Object.assign({},TEL.counts)})}
  if(pushRemote&&sb&&UID){
    sb.from('cafe_data').upsert({
      cafe_id:UID,
      data:Object.assign({},S,{openM:whOpen(),closeM:whClose(),telemetry:S.telemetry}),
      updated_at:new Date().toISOString()
    }).then(function(){}).catch(function(){});
  }
}
function markAct(label,cat){
  var now=Date.now(),td=ymd(new Date());
  if(TEL.todayDate!==td){TEL.todayDate=td;TEL.todayActiveSec=0}
  TEL.lastSeenAt=now;TEL.lastActionAt=now;
  if(label)TEL.lastAction=label;
  if(cat&&TEL.counts[cat]!==undefined)TEL.counts[cat]=(+TEL.counts[cat]||0)+1;
  persistTel(false);
}
setInterval(function(){
  if(document.visibilityState!=='visible')return;
  var now=Date.now(),td=ymd(new Date());
  if(TEL.todayDate!==td){TEL.todayDate=td;TEL.todayActiveSec=0}
  if(now-(TEL.lastSeenAt||now)<=120000){
    TEL.todayActiveSec=(+TEL.todayActiveSec||0)+5;
    TEL.totalActiveSec=(+TEL.totalActiveSec||0)+5;
    TEL.lastSeenAt=now;
    persistTel(false);
  }
},5000);
document.addEventListener('visibilitychange',function(){
  var now=Date.now();
  TEL.lastSeenAt=now;
  if(document.visibilityState==='hidden')persistTel(true);
});
window.addEventListener('pagehide',function(){
  TEL.lastSeenAt=Date.now();
  persistTel(true);
});

function withTimeout(prom, ms, fallbackVal){
  return Promise.race([
    Promise.resolve(prom).catch(function(){return fallbackVal}),
    new Promise(function(resolve){setTimeout(function(){resolve(fallbackVal)}, ms)})
  ]);
}
async function boot(){
  var wOv=document.getElementById('wizOv');
  if(wOv)wOv.className='';
  if(typeof CFG==='undefined'||typeof supabase==='undefined'){
    document.getElementById('trial').innerHTML='<span>Local Preview Mode (Live Supabase connects on GitHub)</span>';
    try{S=JSON.parse(localStorage.getItem(K+'local'))}catch(e){}
    if(!S||!S.rooms)S=emptyState('My Cafe');
    ensure();loadTel();render();return;
  }
  try{
    sb=supabase.createClient(CFG.url,CFG.key);
    var sRes=await withTimeout(sb.auth.getSession(), 8000, {data:{session:null}});
    var s=sRes&&sRes.data?sRes.data.session:null;
    if(!s){location.href='index.html';return}
    UID=s.user.id;
    try{S=JSON.parse(localStorage.getItem(K+UID))}catch(e){}

    var admChk=await withTimeout(sb.from('admins').select('user_id').eq('user_id',UID).maybeSingle(), 4000, {data:null});
    if(admChk&&admChk.data&&admChk.data.user_id){
      location.href='admin.html';
      return;
    }

    var cRes=await withTimeout(sb.from('cafes').select('*').eq('id',UID).maybeSingle(), 6000, {data:null});
    var c=cRes&&cRes.data?cRes.data:null;
    if(c){
      var expDt=new Date(c.paid_until||c.trial_ends);
      var left=Math.ceil((expDt-new Date())/864e5);
      if(isNaN(left))left=30;
      var trEl=document.getElementById('trial');
      if(trEl)trEl.innerHTML='<span>'+(c.status==='active'?'Plan Active: ':'Free Demo: ')+Math.max(left,0)+' days left</span><button data-a="logout">Logout</button>';
      var ok=['trial','active'].indexOf(c.status)>=0&&left>0;
      if(!ok){
        document.getElementById('app').innerHTML='<div class="card empty"><h2>Plan Expired</h2><p>Aapka data surakshit hai. Renew karne ke liye WhatsApp karein.</p><a class="pri" style="display:block;text-decoration:none" href="https://wa.me/'+(CFG.wa||'')+'">Renew on WhatsApp</a></div>';
        document.getElementById('nav').style.display='none';return;
      }
    }else{
      var trEl2=document.getElementById('trial');
      if(trEl2)trEl2.innerHTML='<span>Cafe Session Active</span><button data-a="logout">Logout</button>';
    }

    var dRes=await withTimeout(sb.from('cafe_data').select('data').eq('cafe_id',UID).maybeSingle(), 6000, {data:null});
    var d=dRes&&dRes.data?dRes.data:null;
    if(d&&d.data){
      if(typeof d.data==='string'){try{S=JSON.parse(d.data);}catch(pe){}}
      else if(typeof d.data==='object'){S=d.data;}
    }
    else if(!S||!Array.isArray(S.rooms)){S=emptyState((c&&c.name)||'My Cafe');save()}
    ensure();render();
    loadRequests(false);
    try{
      sb.channel('req_'+UID).on('postgres_changes',{event:'INSERT',schema:'public',table:'booking_requests',filter:'cafe_id=eq.'+UID},function(payload){
        var nr=payload.new;if(!nr||nr.status!=='pending')return;
        if(!REQS.some(function(x){return x.id===nr.id}))REQS.unshift(nr);
        showIosNotif('New Booking Request · '+nr.name,dlabel(nr.date)+' '+t12(nr.start)+' · Est ₹'+(nr.est_total||0));
        if(tab==='today')render();
      }).subscribe();
    }catch(e){}
    clearInterval(reqT);reqT=setInterval(function(){loadRequests(true)},30000);
    withTimeout(sb.rpc('get_broadcast'), 5000, {data:[]}).then(function(r){
      var m=r&&r.data&&r.data[0],e=document.getElementById('bc');
      if(!e||!m||!m.msg||localStorage.getItem('bc_seen')===m.updated_at)return;
      e.innerHTML='<span>'+esc(m.msg)+'</span><button data-a="bcx" data-i="'+esc(m.updated_at)+'">OK</button>';
    }).catch(function(){});
  }catch(err){
    try{S=JSON.parse(localStorage.getItem(K+(UID||'local')))}catch(e){}
    if(!S||!Array.isArray(S.rooms))S=emptyState('My Cafe');
    ensure();render();toast('Loaded from local cache');
  }
}

(function initModeBarImmediate(){
  var mc=document.getElementById('modeCafeBtn'),me=document.getElementById('modeEventBtn'),qg=document.getElementById('quickGuideBtn');
  if(mc)mc.onclick=function(){dashMode='cafe';if(typeof applyDashMode==='function')applyDashMode();};
  if(me)me.onclick=function(){dashMode='event';if(typeof applyDashMode==='function')applyDashMode();};
  if(qg)qg.onclick=function(){
    if(typeof openSh==='function'){
      openSh('<h2>Easy Guide</h2><p class="hint"><b>Cafe Mode:</b> Room slots, packages aur bookings chalayein.<br><b>Event Mode:</b> Monthly chart, date-wise events, budget, costing, advance/due aur shareable client link.<br><b>Approve Request:</b> Approve karte hi 4-digit OTP aur tracking link WhatsApp ke liye taiyar hota hai.</p>');
    }
  };
})();

(function bindEvRequestSheetActions(){
  document.addEventListener('click',function(e){
    var qBtn=e.target.closest('#sh [data-evreqquote]');
    if(qBtn&&typeof S!=='undefined'&&S&&Array.isArray(S.events)){
      var targetEv=S.events.find(function(x){return String(x.id)===String(qBtn.dataset.evreqquote)});
      if(targetEv){
        targetEv.reviewedByOwner=true;
        targetEv.status='quoted';
        if(typeof save==='function')save();
        if(typeof openEventBillModal==='function')openEventBillModal(targetEv.id,'quote');
      }
      return;
    }
    var dBtn=e.target.closest('#sh [data-evreqdone]');
    if(dBtn&&typeof S!=='undefined'&&S&&Array.isArray(S.events)){
      var targetEv2=S.events.find(function(x){return String(x.id)===String(dBtn.dataset.evreqdone)});
      if(targetEv2){
        targetEv2.reviewedByOwner=true;
        if(typeof save==='function')save();
        if(typeof openEventClientRequestsSheet==='function')openEventClientRequestsSheet();
        if(typeof toast==='function')toast('Marked reviewed');
      }
      return;
    }
  },true);
})();


(function bindEvBottomDockFinal(){
  document.addEventListener('click',function(e){
    var db=e.target.closest('#evBottomDock [data-evdock]');
    if(!db)return;
    var act=db.dataset.evdock;
    if(act==='new'){
      if(typeof openEvNewForm==='function')openEvNewForm();
      return;
    }
    evSubTab=act;
    if(typeof renderEventMode==='function')renderEventMode();
    syncEvDock();
    window.scrollTo({top:0,behavior:'smooth'});
  });
  setInterval(syncEvDock,400);
})();


window.addEventListener('error',function(){
  try{
    var m=document.getElementById('app');
    if(m&&(!m.innerHTML||m.innerHTML.indexOf('Live data load ho raha hai')!==-1)&&typeof render==='function'){
      if(!S||!Array.isArray(S.rooms))S=emptyState('My Cafe');
      ensure();render();
    }
  }catch(e){}
});
(function ensureImmediateShell(){
  try{
    if((!S||!Array.isArray(S.rooms))&&typeof emptyState==='function'){
      S=emptyState('My Cafe');
      if(typeof ensure==='function')ensure();
      if(typeof render==='function')render();
    }
  }catch(e){}
})();


(function installIphoneOnscreenDiag(){
  function showDiag(msg){
    try{
      var box=document.getElementById('iphoneDiagBox');
      if(!box){
        box=document.createElement('div');
        box.id='iphoneDiagBox';
        box.style.cssText='position:fixed;left:10px;right:10px;bottom:84px;z-index:999;background:#1C1C1E;color:#FFD60A;border:1px solid #FF453A;border-radius:14px;padding:10px 12px;font-size:12px;box-shadow:0 10px 28px rgba(0,0,0,.45)';
        document.body.appendChild(box);
      }
      box.innerHTML='<div><b>iPhone Debug Alert:</b> '+String(msg||'')+'</div>'+
        '<div style="display:flex;gap:8px;margin-top:8px">'+
          '<button type="button" id="ipForceRenderBtn" style="padding:5px 10px;border-radius:8px;font-size:11px;background:#0A84FF;color:#fff">Force Render</button>'+
          '<button type="button" id="ipClearSwBtn" style="padding:5px 10px;border-radius:8px;font-size:11px;background:#FF453A;color:#fff">Reset Cache</button>'+
        '</div>';
      var fr=document.getElementById('ipForceRenderBtn');
      if(fr)fr.onclick=function(){
        try{if(!S||!Array.isArray(S.rooms))S=emptyState('My Cafe');ensure();render();}catch(e){}
      };
      var cs=document.getElementById('ipClearSwBtn');
      if(cs)cs.onclick=async function(){
        try{
          if('caches' in window){var ks=await caches.keys();await Promise.all(ks.map(function(k){return caches.delete(k);}));}
          if('serviceWorker' in navigator){var regs=await navigator.serviceWorker.getRegistrations();await Promise.all(regs.map(function(r){return r.unregister();}));}
        }catch(e){}
        location.reload();
      };
    }catch(e){}
  }
  window.addEventListener('error',function(ev){
    showDiag((ev&&ev.message)||'Script error');
  });
  window.addEventListener('unhandledrejection',function(ev){
    var r=ev&&ev.reason;
    showDiag((r&&(r.message||String(r)))||'Promise error');
  });
})();

boot();

if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(function(){});
