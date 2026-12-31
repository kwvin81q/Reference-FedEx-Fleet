/* Shared across MX App Center and independent apps. No names, notes, or calculation inputs are sent. */
(function(){
'use strict';
const END='https://aircraft-reference-usage.wgy9sy6b59.workers.dev/app-event';
const app=(document.currentScript?.dataset?.mxApp||'unknown').toLowerCase();
const fixed=(document.currentScript?.dataset?.mxPage||'').toLowerCase();
const clean=x=>String(x||'').toLowerCase().replace(/[^a-z0-9_./:-]/g,'-').slice(0,85)||'home';
function getVisitor(){try{let id=localStorage.getItem('acmx-reference-visitor-v1');if(!id){id=crypto.randomUUID();localStorage.setItem('acmx-reference-visitor-v1',id)}return id}catch{return crypto.randomUUID()}}
const visitor=getVisitor();let lastPage='';
function page(){return clean(fixed||(location.pathname.split('/').pop()||'home').replace(/\.html$/,'')+(location.hash||''))}
function send(event,p=page()){
 const payload={event,app:clean(app),page:clean(p),visitor,eventId:crypto.randomUUID()};
 try{fetch(END,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),keepalive:true,mode:'cors'}).catch(()=>{})}catch{}
}
function view(){const p=page();if(p!==lastPage){lastPage=p;send('page',p)}}
window.MXTrack={send,view};
send('open');view();
window.addEventListener('hashchange',view);
window.addEventListener('popstate',view);
const origPush=history.pushState,origReplace=history.replaceState;
history.pushState=function(){const ret=origPush.apply(this,arguments);view();return ret};
history.replaceState=function(){const ret=origReplace.apply(this,arguments);view();return ret};
const actionSelectors={
 'h10-run-taxi': {
  '#add':'add-employee', '#qualification':'add-qualification', '#remove':'open-remove-employee',
  '#deleteOne':'remove-qualification', '#deleteAll':'remove-employee', '#import':'open-import',
  '#export':'export-roster', '#change':'open-password-settings', '#lock':'lock-roster'
 },
 'station-ramp-maps': {
  '[data-type="airport"]':'airport-diagram', '[data-type="ramp"]':'ramp-map',
  '#map-preview':'open-full-screen', '#source':'open-map-source', '#out':'zoom-out',
  '#fit':'fit-map', '#in':'zoom-in', '#native-map':'open-native-zoom', '#close':'close-full-screen'
 },
 'engine-start-checklists': {'button.step':'toggle-checklist-step'}
};
const changeSelectors={
 'h10-run-taxi': {'#file':'select-roster-import', '#fleet':'filter-roster'},
 'station-ramp-maps': {'#station':'select-station'}
};
const submitSelectors={
 'h10-run-taxi': {'#form':'submit-roster-edit', '#remove-form':'confirm-remove-employee'}
};
function actionFrom(target,selectors){
 if(!selectors||!(target instanceof Element))return false;
 const match=Object.entries(selectors).find(([selector])=>target.closest(selector));
 if(!match)return false;
 send('action',match[1]);
 return true;
}
document.addEventListener('change',e=>actionFrom(e.target,changeSelectors[app]),true);
document.addEventListener('submit',e=>actionFrom(e.target,submitSelectors[app]),true);
document.addEventListener('click',e=>{
 const element=e.target.closest('[data-mx-track]');
 if(element)send('action',clean(element.dataset.mxTrack));
 else if(!actionFrom(e.target,actionSelectors[app])&&app==='engine-start-checklists'){
  const button=e.target.closest('button');
  if(button?.textContent.trim()==='Reset')send('action','reset-checklist');
  else if(button&&/^Next checklist/i.test(button.textContent.trim()))send('action','next-checklist');
 }
 const link=e.target.closest('a[href]');if(link&&link.hostname&&(link.dataset.mxApp||link.hostname!==location.hostname))send('launch',clean(link.getAttribute('data-mx-app')||'external'));
},true);
})();

