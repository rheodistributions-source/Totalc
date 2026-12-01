/* TCS alerts service worker (build 112).
   - push: shows the alert the server sends (works with TCS closed and the phone locked) and rings any open dashboard.
   - notificationclick: opens the right dashboard (CEO / CFO / Master Control).
   - pushsubscriptionchange: signs the phone up again if the browser renews its alert address.
   - periodicsync: old fallback check for phones that have not turned on push yet. */
var KEY="/api/kv?key=klb-ops-state-v2",CACHE="tcs-push-v1";
self.addEventListener("install",function(e){self.skipWaiting()});
self.addEventListener("activate",function(e){e.waitUntil(self.clients.claim())});
function store(k,v){return caches.open(CACHE).then(function(c){return c.put("/__"+k,new Response(JSON.stringify(v)))})}
function load(k){return caches.open(CACHE).then(function(c){return c.match("/__"+k)}).then(function(r){return r?r.json():null}).catch(function(){return null})}
self.addEventListener("message",function(e){var d=e.data||{},w=[];
  if(d.mode)w.push(store("mode",d.mode));
  if(d.role)w.push(load("push").then(function(p){p=p||{roles:[],codes:{}};
    if(p.roles.indexOf(d.role)<0)p.roles.push(d.role);if(d.key)p.key=d.key;
    if(d.codes)Object.keys(d.codes).forEach(function(k){if(d.codes[k])p.codes[k]=d.codes[k]});
    if(d.on!=null)p.on=!!d.on;return store("push",p)}));
  if(w.length)e.waitUntil(Promise.all(w))});

/* ---- server push ---- */
self.addEventListener("push",function(e){
  var d={};try{d=e.data?e.data.json():{}}catch(x){try{d={body:e.data.text()}}catch(y){}}
  var tag=d.tag||("tcs-"+Date.now());
  var opts={body:d.body||"New item in TCS",tag:tag,renotify:true,requireInteraction:true,icon:"/icon-192.png",badge:"/icon-192.png",
    vibrate:[800,300,800,300,800,300,800,300,800],silent:false,timestamp:d.t||Date.now(),data:{url:d.url||"/",tag:tag}};
  if(d.image)opts.image=d.image;   /* picture sent to the CEO shows inside the alert (Android) */
  var jobs=[self.registration.showNotification(d.title||"TCS",opts),
    self.clients.matchAll({type:"window",includeUncontrolled:true}).then(function(l){l.forEach(function(c){c.postMessage({type:"tcs-alert",tag:tag,title:d.title,body:d.body})})})];
  if(typeof d.badge==="number"&&self.navigator&&self.navigator.setAppBadge){try{jobs.push(Promise.resolve(self.navigator.setAppBadge(d.badge)).catch(function(){}))}catch(x){}}
  e.waitUntil(Promise.all(jobs));
});
function ack(tags){return self.registration.pushManager.getSubscription().then(function(s){if(!s)return;
  return fetch("/api/push",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({op:"ack",endpoint:s.endpoint,tags:tags})})}).catch(function(){})}
self.addEventListener("notificationclose",function(e){var t=e.notification.tag;if(t)e.waitUntil(ack([t]))});
self.addEventListener("notificationclick",function(e){
  e.notification.close();if(e.notification.tag)e.waitUntil(ack([e.notification.tag]));
  var url=(e.notification.data&&e.notification.data.url)||"/",want=url.toLowerCase().replace(/\.html$/,"");
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(function(l){
    for(var i=0;i<l.length;i++){try{if(new URL(l[i].url).pathname.toLowerCase().indexOf(want)===0&&"focus" in l[i])return l[i].focus()}catch(x){}}
    return self.clients.openWindow(url)}));
});
function u8(b){b=String(b).replace(/-/g,"+").replace(/_/g,"/");b+="===".slice((b.length+3)%4);var r=atob(b),a=new Uint8Array(r.length);for(var i=0;i<r.length;i++)a[i]=r.charCodeAt(i);return a}
self.addEventListener("pushsubscriptionchange",function(e){
  e.waitUntil(load("push").then(function(p){if(!p||!p.key||!p.roles||!p.roles.length)return;
    return self.registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(p.key)}).then(function(s){
      return fetch("/api/push",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({op:"subscribe",roles:p.roles,codes:p.codes||{},
        sub:s.toJSON(),old:e.oldSubscription&&e.oldSubscription.endpoint,device:"renewed by phone"})})})}).catch(function(){}));
});

/* ---- fallback: periodic check (Android Chrome only, and only while push is not on) ---- */
/* TCS ALERT TYPES (build 114) - one list used by the server, the phones (service worker) and the open dashboards.
   role: "ceo" | "cfo" | "ops" (Master Control). Each event: [id, title, body, category, keepRinging, picture] */
var TCS_ALERT_CATS=[
  ["docs","Quotes & invoices sent to Top Management (approve / decline)",{ceo:1,cfo:1,ops:1}],
  ["decision","Approved / declined by the CEO or CFO",{ceo:1,cfo:1,ops:1}],
  ["parts","Urgent parts (new requests and money needed)",{ceo:1,cfo:1,ops:1}],
  ["safety","Injuries and broken tools",{ceo:1,cfo:1,ops:1}],
  ["issues","Issues reported by staff",{ceo:1,cfo:1,ops:1}],
  ["suggest","Suggestion box",{ceo:1,cfo:1,ops:1}],
  ["claims","Reward claims from staff",{ceo:1,cfo:1,ops:1}],
  ["notes","Daily notes from the admins",{ceo:0,cfo:0,ops:1}],
  ["voice","Voice messages sent to Top Management",{ceo:1,cfo:1,ops:1}],
  ["photos","Pictures sent to the CEO from the terminals",{ceo:1,cfo:0,ops:1}],
  ["reports","Reports sent to the CEO by Operations",{ceo:1,cfo:1,ops:0}],
  ["rewards","Rewards to collect / best company",{ceo:1,cfo:1,ops:1}],
  ["security","Blocked logins (devices)",{ceo:1,cfo:1,ops:1}]
];
function tcsAlertCfg(o){
  var c=(o&&o.alertCfg)||{},out={cats:{},repeatMin:Number(c.repeatMin)>0?Number(c.repeatMin):2,repeatTimes:c.repeatTimes!=null&&Number(c.repeatTimes)>=0?Number(c.repeatTimes):5};
  TCS_ALERT_CATS.forEach(function(k){var d=k[2],u=(c.cats||{})[k[0]]||{};out.cats[k[0]]={ceo:u.ceo!=null?!!u.ceo:!!d.ceo,cfo:u.cfo!=null?!!u.cfo:!!d.cfo,ops:u.ops!=null?!!u.ops:!!d.ops}});
  return out}
function tcsEvents(o,role){
  var ev=[],top=role==="ceo"||role==="cfo",me=role==="ceo"?"CEO":role==="cfo"?"CFO":"",m=function(x){return"R "+Number(x||0).toLocaleString("en-ZA")};
  if(!o)return ev;
  var kindOf=function(x){return x.kind==="invoice"?"invoice":"quotation"};
  (o.opsInbox||[]).forEach(function(x){if(top&&x.approvalId)return;   /* the approve/decline alert below covers it */
    ev.push(["i:"+x.id,"New "+(x.kind==="invoice"?"invoice ":"quote ")+(x.docNumber||""),(x.client||"")+" - "+m(x.total)+" (sent by "+(x.by||"reception")+")","docs",0])});
  (o.docApprovals||[]).forEach(function(x){
    if(x.status==="pending"){if(top)ev.push(["da:"+x.id,"Approve or decline "+kindOf(x)+" "+(x.docNumber||""),(x.client||"")+" - "+m(x.total)+" (sent by "+(x.by||"reception")+")","docs",1]);return}
    if((x.status==="approved"||x.status==="declined")&&x.decidedBy!==me)
      ev.push(["dd:"+x.id+":"+x.status,(x.status==="approved"?"✅ APPROVED":"❌ DECLINED")+" by "+(x.decidedBy||"Top Management")+": "+kindOf(x)+" "+(x.docNumber||""),(x.client||"")+" - "+m(x.total)+" (sent by "+(x.by||"reception")+")","decision",0])});
  (o.quotes||[]).forEach(function(x){
    if(x.status==="pending"){if(top)ev.push(["q:"+x.id,"Approval needed",(x.note||"Quote / invoice")+" - "+m(x.amount),"docs",1]);return}
    if(x.status==="approved"||x.status==="declined")ev.push(["qd:"+x.id+":"+x.status,(x.status==="approved"?"✅ Quote APPROVED":"❌ Quote DECLINED"),(x.note||"Quote / invoice")+" - "+m(x.amount),"decision",0])});
  (o.urgentParts||[]).forEach(function(x){var d=x.desc||x.part||x.title||"Urgent part",by=((x.log||[]).slice(-1)[0]||{}).by||"";
    ev.push([(top?"pr:":"p:")+x.id,"Urgent part request",d+(x.by?" (by "+x.by+")":""),"parts",top?0:1]);
    if(top&&x.status==="awaiting_ceo")ev.push(["p:"+x.id,"Urgent part - money needed",d+(x.fundsAmount?" - "+m(x.fundsAmount):""),"parts",1]);
    if((x.status==="approved"||x.status==="declined")&&x.ceoDecidedAt&&by!==me)ev.push(["pd:"+x.id+":"+x.status,(x.status==="approved"?"✅ Money APPROVED for part":"❌ Money DECLINED for part"),d+(x.fundsAmount?" - "+m(x.fundsAmount):"")+(by?" ("+by+")":""),"decision",0])});
  (o.issues||[]).filter(function(x){return x.status!=="resolved"}).forEach(function(x){ev.push(["s:"+x.id,"New issue reported",(x.worker?x.worker+": ":"")+(x.text||x.title||x.note||(x.categories||[]).join(", ")||"Issue"),"issues",0])});
  (o.jobReports||[]).forEach(function(r){if(r.injury)ev.push(["j:"+r.id,"INJURY reported",(r.worker||"")+" - "+(r.injuryNote||""),"safety",1]);else if(r.brokenTool)ev.push(["j:"+r.id,"Broken tool",r.brokenTool+" ("+(r.worker||"")+")","safety",0])});
  (o.suggestions||[]).forEach(function(x){ev.push(["sg:"+(x.id||x.createdAt),"New suggestion",(x.author||"Anonymous")+": "+String(x.text||"").slice(0,140),"suggest",0])});
  (o.lbClaims||[]).filter(function(x){return x.status==="pending"}).forEach(function(x){ev.push(["cl:"+x.id,"Reward claim: "+x.name,(x.reward||"")+" ("+(x.pts||0)+" pts)","claims",0])});
  (o.voiceNotes||[]).filter(function(x){return x.sent&&x.audioId&&!(x.heard||{})[role]}).forEach(function(x){ev.push(["vn:"+x.id,"\uD83C\uDF99 Voice message from "+(x.name||"staff")+(x.company?" ("+x.company+")":""),(x.title?x.title+" - ":"")+"Open the dashboard and press play","voice",1])});
  (o.photos||[]).filter(function(x){return x.photoId&&!(x.seen||{})[role]}).forEach(function(x){ev.push(["ph:"+x.id,"\uD83D\uDCF7 Picture from "+(x.name||"staff")+(x.company?" ("+x.company+")":""),(x.caption?x.caption+" - ":"")+"Open the dashboard to see it","photos",role==="ceo"?1:0,"/api/photo?id="+x.photoId+"&t=1"])});
  (o.dailyNotes||[]).forEach(function(x){ev.push(["dn:"+x.id,"Daily note: "+x.name+(x.company?" ("+x.company+")":""),String(x.text||"").slice(0,160),"notes",0])});
  if(top)(((o.compliance||{}).hist)||[]).filter(function(x){return x.sent}).forEach(function(x){ev.push(["cr:"+x.id,"Report from Operations: "+x.name,"Open the War Room to read the PDF","reports",0])});
  (o.rewardNotices||[]).filter(function(x){return x.status==="open"}).forEach(function(x){ev.push(["rw:"+x.id,"Reward to collect: "+x.name,x.name+" ("+String(x.team||"").toUpperCase()+") must come and collect their reward","rewards",0])});
  if(top)(o.companyAwards||[]).filter(function(x){return !x.seen}).forEach(function(x){ev.push(["aw:"+x.key,"Best company of the "+x.kind,x.text||"","rewards",0])});
  (o.devBlocks||[]).forEach(function(x){ev.push(["db:"+x.id,"Login blocked: "+x.name+" ("+(x.company||"")+")","Tried "+(x.label||"another device")+". Saved device: "+((x.saved||[]).join(", ")||"-"),"security",0])});
  return ev}
/* only the alert types this role has switched on */
function tcsEventsFor(o,role){var c=tcsAlertCfg(o).cats;return tcsEvents(o,role).filter(function(e){return c[e[3]]&&c[e[3]][role]})}

function events(o,M){return tcsEventsFor(o,M)}
function check(){return Promise.all([load("mode"),load("push")]).then(function(a){var M=a[0],p=a[1];if(!M||(p&&p.on))return;
  return fetch(KEY,{cache:"no-store"}).then(function(r){return r.json()}).then(function(d){var o=typeof d.value==="string"?JSON.parse(d.value):d.value;if(!o)return;
    var R=M==="ceo"&&p&&p.roles&&p.roles.indexOf("cfo")>=0&&p.roles.indexOf("ceo")<0?"cfo":M,ev=events(o,R),now=Date.now(),cur={};ev.forEach(function(x){cur[x[0]]=1});
    return load("seen-"+M).then(function(seen){
      if(Array.isArray(seen)){var mm={};seen.forEach(function(id){mm[id]=now});seen=mm}
      if(!seen){seen={};ev.forEach(function(x){seen[x[0]]=now});return store("seen-"+M,seen)}
      var fresh=ev.filter(function(x){return !(x[0] in seen)});fresh.forEach(function(x){seen[x[0]]=now});
      Object.keys(seen).forEach(function(k){if(!cur[k]&&now-seen[k]>30*864e5)delete seen[k]});
      return Promise.all(fresh.slice(0,3).map(function(x){return self.registration.showNotification(x[1],{body:x[2],tag:x[0],icon:"/icon-192.png",badge:"/icon-192.png",vibrate:[200,100,200],requireInteraction:true,renotify:true})}))
        .then(function(){return store("seen-"+M,seen)})})})})}
self.addEventListener("periodicsync",function(e){if(e.tag==="tcs-check")e.waitUntil(check())});
