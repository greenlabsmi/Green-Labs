(()=>{
'use strict';
const TZ='America/Detroit', startDate='2026-12-12', endDate='2026-12-23', msDay=86400000;
const grid=document.getElementById('christmas-grid');
if(!grid)return;
let schedule=Array.from({length:12},(_,i)=>({day:i+1,date:'2026-12-'+String(i+12).padStart(2,'0'),title:'Day '+(i+1),description:'A new Christmas surprise is on its way.',image:null,postUrl:null}));
let selected=0, clockHandle;
const profile='https://www.instagram.com/greenlabsmi/';
function safeUrl(value){try{const u=new URL(value,location.href);return (u.protocol==='https:'||u.protocol==='http:')?u.href:null}catch{return null}}
function safeImage(value){if(typeof value!=='string'||!value.trim())return null;const u=safeUrl(value);if(!u)return null;const parsed=new URL(u);if(parsed.origin===location.origin)return u;return parsed.protocol==='https:'?u:null}
function nowET(){const parts=new Intl.DateTimeFormat('en-US',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date());return Object.fromEntries(parts.map(p=>[p.type,Number(p.value)||p.value]))}
function statusFor(item){const t=nowET();const d=Number(item.date.slice(-2)),currentKey= t.year*10000+t.month*100+t.day,dayKey=20261200+d;const scheduled= item.revealAt||item.date+'T21:00:00-05:00';return Date.now()>=Date.parse(scheduled)&&currentKey>=dayKey?'available':'upcoming'}
function create(tag,cls,content){const x=document.createElement(tag);if(cls)x.className=cls;if(content!==undefined)x.textContent=content;return x}
function renderGrid(){grid.replaceChildren();schedule.forEach((item,i)=>{const ready=statusFor(item)==='available',hasImage=ready&&!!safeImage(item.image);
const btn=create('button','day-tile'+(hasImage?' revealed':''));btn.type='button';btn.setAttribute('aria-pressed',String(i===selected));btn.setAttribute('aria-label','Day '+item.day+', December '+(11+item.day)+', '+(ready?'reveal day':'coming soon'));btn.append(create('span','tile-day','DEC '+(11+item.day)));
const art=create('span','tile-art');if(hasImage){const img=document.createElement('img');img.loading='lazy';img.src=safeImage(item.image);img.alt=item.imageAlt||'Green Labs Christmas day '+item.day+' artwork';art.append(img)}else{const gift=create('span','gift');gift.setAttribute('aria-hidden','true');gift.append(create('span','gift-bow'));art.append(gift)}btn.append(art,create('span','tile-label','DAY '+item.day),create('span','tile-status',hasImage?'View artwork':ready?'Reveal day':'Coming soon'));btn.addEventListener('click',()=>{selected=i;renderGrid();renderFeature();});grid.append(btn)})}
function renderFeature(){const item=schedule[selected],ready=statusFor(item)==='available',image=ready?safeImage(item.image):null;const media=document.getElementById('feature-media');media.replaceChildren();if(image){const img=document.createElement('img');img.src=image;img.alt=item.imageAlt||'Green Labs Christmas day '+item.day+' artwork';media.append(img)}else{media.append(create('span','mystery-icon','✦'),create('span','',ready?'REVEAL DAY':'MYSTERY DAY'))}
document.getElementById('feature-kicker').textContent='DECEMBER '+(11+item.day)+' · 2026';
document.getElementById('feature-title').textContent=ready?(item.title||'Day '+item.day):'Day '+item.day+' — Coming soon';
document.getElementById('feature-description').textContent=ready?(item.description||'Visit our Instagram for today’s update.'):'This present is still wrapped! Come back December '+(11+item.day)+' after 9 PM Eastern to explore the day’s artwork.';
const link=document.getElementById('feature-link');const url=ready&&item.postUrl?safeUrl(item.postUrl):null;link.href=url||profile;link.textContent=url?'View Day '+item.day+' Instagram post ↗':'Visit @greenlabsmi ↗';
document.getElementById('feature-note').textContent=ready&&!image?'Daily post image has not been added yet. Check Instagram for the latest updates.':'Each day may feature unique artwork and a linked Instagram post.'}
function updateClock(){const now=Date.now(),first=Date.parse('2026-12-12T21:00:00-05:00'),last=Date.parse('2026-12-23T21:00:00-05:00');let target=first;
if(now>first){const nowE=nowET(),day=nowE.month===12&&nowE.year===2026?nowE.day:0;if(day>=12&&day<=23){const today=Date.parse('2026-12-'+String(day).padStart(2,'0')+'T21:00:00-05:00');target=now<today?today:today+msDay}else target=now>last?last:first;}
if(now>last){document.getElementById('count-title').textContent='That’s a wrap!';document.getElementById('count-subtitle').textContent='Thanks for celebrating Christmas with Green Labs.';target=now}
else{document.getElementById('count-title').textContent=now<first?'The first reveal is coming':'Next Christmas reveal';document.getElementById('count-subtitle').textContent='9 PM Eastern · December 12–23';}
let secs=Math.max(0,Math.floor((target-now)/1000));const parts=[Math.floor(secs/86400),Math.floor(secs/3600)%24,Math.floor(secs/60)%60,secs%60];['days','hours','minutes','seconds'].forEach((k,i)=>document.getElementById('cd-'+k).textContent=String(parts[i]).padStart(2,'0'))}
async function load(){try{const response=await fetch('../assets/data/christmas-2026.json',{cache:'no-store'});if(!response.ok)throw Error('Data not found');const data=await response.json();if(Array.isArray(data.days)){data.days.forEach((d,i)=>{if(i<12&&d&&typeof d==='object'){schedule[i]={...schedule[i],...d,day:i+1,date:'2026-12-'+String(i+12).padStart(2,'0')}}})}}catch(e){console.warn('Christmas calendar using default placeholders',e)}renderGrid();renderFeature();updateClock();clockHandle=setInterval(()=>{updateClock();const current=Math.floor(Date.now()/60000);if(current!==load.lastMinute){load.lastMinute=current;renderGrid();renderFeature()}},1000)}
load();
})();