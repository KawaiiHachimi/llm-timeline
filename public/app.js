'use strict';
async function start(){
const response=await fetch('./data/models.json',{cache:'no-cache'});
if(!response.ok)throw new Error('HTTP '+response.status);
const data=await response.json();
if(data.schemaVersion!==1||!Array.isArray(data.rows)||!data.brands||!data.sources)throw new Error('Invalid dataset');
const {brands,sources}=data, rows=data.rows.slice().sort((a,b)=>b.d.localeCompare(a.d)).map((r,i)=>({...r,i})), $=id=>document.getElementById(id), all=Object.keys(brands), usa=all.filter(k=>brands[k].r==='US'), china=all.filter(k=>brands[k].r==='CN'), overseas=all.filter(k=>brands[k].r!=='CN'), core=new Set('OAGMXDQKZ'), regionName={US:'美国',CN:'中国',FR:'法国',CA:'加拿大'};
const el=(tag,cls,txt)=>{let e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};const active=new Set(all);let lastFocus;
function makePresets(all,brands,core){
 return {all:new Set(all),core:new Set(all.filter(k=>core.has(k))),new:new Set(all.filter(k=>!core.has(k))),uscn:new Set(all.filter(k=>['US','CN'].includes(brands[k].r)))};
}
function presetFor(selection,presets){
 return Object.keys(presets).find(key=>presets[key].size===selection.size&&[...selection].every(k=>presets[key].has(k)))||'custom';
}
const presets=makePresets(all,brands,core);
const filterStorageKey='llm-timeline.filters.v1';
const filterIds=['access','period','group','layout'];
const filterPanel=document.querySelector('details.filters');
function normalizeFilterPrefs(saved,presets,all,choices){
 const defaults={values:Object.fromEntries(Object.entries(choices).map(([key,options])=>[key,options[0]])),brands:[...all],query:'',expanded:false};
 if(!saved||saved.version!==1||typeof saved!=='object')return defaults;
 for(const [key,options] of Object.entries(choices)){
   const value=saved.values?.[key];
   if(options.includes(value))defaults.values[key]=value;
 }
 if(Object.hasOwn(presets,saved.scope))defaults.brands=[...presets[saved.scope]];
 else if(saved.scope==='custom'&&Array.isArray(saved.brands)){
   const known=new Set(all);defaults.brands=[...new Set(saved.brands.filter(key=>known.has(key)))];
 }
 if(typeof saved.query==='string')defaults.query=saved.query;
 defaults.expanded=saved.expanded===true;
 return defaults;
}
function restoreFilterPrefs(){
 let saved;
 try{saved=JSON.parse(localStorage.getItem(filterStorageKey)||'null')}catch{}
 const choices=Object.fromEntries(filterIds.map(id=>[id,Array.from($(id).options,option=>option.value)]));
 const prefs=normalizeFilterPrefs(saved,presets,all,choices);
 for(const id of filterIds)$(id).value=prefs.values[id];
 active.clear();for(const key of prefs.brands)active.add(key);
 $('query').value=prefs.query;
 if(filterPanel)filterPanel.open=prefs.expanded;
}
function saveFilterPrefs(){
 try{
  const prefs={version:1,values:Object.fromEntries(filterIds.map(id=>[id,$(id).value])),scope:presetFor(active,presets),brands:[...active],query:$('query').value,expanded:filterPanel?.open===true};
  const serialized=JSON.stringify(prefs);
  if(localStorage.getItem(filterStorageKey)!==serialized)localStorage.setItem(filterStorageKey,serialized);
 }catch{}
}
function syncBrandFilters(){
 const scope=$('scope'),mode=presetFor(active,presets),custom=scope.querySelector('option[value="custom"]');
 custom.hidden=mode!=='custom';scope.value=mode;
 for(const button of $('brandfilters').children){
   const selected=active.has(button.dataset.brand);
   button.classList.toggle('off',!selected);
   button.setAttribute('aria-pressed',String(selected));
 }
}
function applyBrandScope(){
 const selection=presets[$('scope').value];
 if(!selection)return;
 active.clear();for(const key of selection)active.add(key);
 render();
}
const years=[...new Set(rows.map(r=>r.d.slice(0,4)))].sort().reverse();
$('brandCount').textContent=all.length; $('updatedAt').textContent=data.updatedAt.replaceAll('-','.'); $('updatedAt').dateTime=data.updatedAt;
$('period').replaceChildren(new Option('全部年份','all'),...years.map(y=>new Option(y,y)));
$('statAll').textContent=rows.length;
for(let k of all){let b=el('button','brandfilter',brands[k].n+(['FR','CA'].includes(brands[k].r)?' · '+brands[k].r:''));b.dataset.brand=k;b.style.setProperty('--accent',brands[k].c);b.setAttribute('aria-pressed','true');b.onclick=()=>{active.has(k)?active.delete(k):active.add(k);render()};$('brandfilters').append(b)}
for(let [key,[title,url]] of Object.entries(sources)){let a=el('a','',title+' ↗');if(/^https?:\/\//i.test(url))a.href=url;a.target='_blank';a.rel='noopener noreferrer';$('refs').append(a)}
function card(r){let b=el('button','model'+(r.a==='W'?' open':''));b.dataset.i=r.i;b.style.setProperty('--accent',brands[r.b].c);b.setAttribute('aria-label',r.d+' '+r.n+' '+(r.p==='—'?'参数未公开':r.p)+' '+(r.a==='W'?'开放权重':'闭源 / 未确认开放'));let meta=el('span','meta');meta.append(el('span','bn',brands[r.b].n+(['FR','CA'].includes(brands[r.b].r)?' · '+brands[r.b].r:'')),el('span','date',r.d.length===10?r.d.slice(5).replace('-','.'):'月内'),el('span','access',''));b.append(meta,el('span','mn',r.n),el('span','mp'+(r.p==='—'?' unknown':''),r.p==='—'?'—':r.p));return b}
function lane(items){let l=el('div','lane');for(let r of items)l.append(card(r));return l}
function render(){syncBrandFilters();saveFilterPrefs();let q=$('query').value.trim().toLowerCase(),a=$('access').value,y=$('period').value,g=$('group').value,layout=$('layout').value,compact=layout!=='lanes',eligible=k=>active.has(k),left=overseas.filter(eligible),right=china.filter(eligible),shown=[...left,...right],ln=Math.max(1,left.length),rn=Math.max(1,right.length);let filtered=rows.filter(r=>eligible(r.b)&&(a==='all'||r.a===a)&&(y==='all'||(y==='early'?r.d.slice(0,4)<='2022':r.d.startsWith(y)))&&(!q||q.split(/\s+/).every(word=>(r.n+' '+r.p+' '+r.d+' '+brands[r.b].n+' '+brands[r.b].s+' '+regionName[brands[r.b].r]+' '+r.note).toLowerCase().includes(word))));$('match').textContent=filtered.length===rows.length?'':`${filtered.length} / ${rows.length}`;
let board=$('board');board.className='board'+(compact?' countries':'');board.style.setProperty('--left-n',ln);board.style.setProperty('--right-n',rn);board.style.setProperty('--axis-col',ln+1);board.style.setProperty('--right-col',ln+2);board.style.setProperty('--end-col',ln+rn+2);board.style.setProperty('--board-min',(ln+rn)*126+70+'px');board.replaceChildren();let header=el('div','headrow');for(let [r,label,code] of [['us',left.some(k=>brands[k].r!=='US')?'海外':'美国',left.some(k=>brands[k].r!=='US')?'INTL':'US'],['cn','中国','CN']]){let c=el('div','countryhead '+r);c.append(el('span','',label));header.append(c)}header.append(el('div','axishead','时间'));for(let k of shown){let h=el('div','headcell',brands[k].n);h.style.setProperty('--accent',brands[k].c);h.style.gridColumn=String(left.includes(k)?left.indexOf(k)+1:ln+2+right.indexOf(k));h.style.gridRow='2';h.append(el('span','',brands[k].s));header.append(h)}board.append(header);
if(!filtered.length){board.append(el('div','empty','没有匹配的模型，请调整搜索或筛选条件。'));return}
let groups=new Map(),years={};for(let r of filtered){let key=g==='month'?r.d.slice(0,7):r.d;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r);let y=r.d.slice(0,4);years[y]??={US:0,CN:0};years[y][brands[r.b].r==='CN'?'CN':'US']++}let prev='';for(let [key,items] of groups){let yr=key.slice(0,4);if(yr!==prev){let year=el('div','year');year.append(el('div','leftcount',years[yr].US+' 条'),el('div','yr',yr),el('div','rightcount',years[yr].CN+' 条'));board.append(year);prev=yr}let row=el('div','row');let axis=el('div','axis');axis.append(el('b','',key.slice(5,7)+'月'));axis.append(el('small','',g==='day'?(key.length===10?key.slice(8)+'日':'日期未定'):items.length+' 条'));if(compact){row.append(lane(items.filter(r=>overseas.includes(r.b))),axis,lane(items.filter(r=>china.includes(r.b))))}else{if(!left.length)row.append(lane([]));for(let k of left)row.append(lane(items.filter(r=>r.b===k)));row.append(axis);if(!right.length)row.append(lane([]));for(let k of right)row.append(lane(items.filter(r=>r.b===k)))}board.append(row)}}
for(const id of filterIds)$(id).addEventListener('change',render);filterPanel?.addEventListener('toggle',saveFilterPrefs);$('scope').addEventListener('change',applyBrandScope);$('query').addEventListener('input',render);$('reset').onclick=()=>{active.clear();all.forEach(k=>active.add(k));for(let id of ['access','period','group','layout','scope'])$(id).selectedIndex=0;$('query').value='';if(filterPanel)filterPanel.open=false;render()};matchMedia('(max-width:999px)').addEventListener('change',()=>{if($('layout').value==='auto')render()});
$('board').addEventListener('click',ev=>{let b=ev.target.closest('button[data-i]');if(!b)return;let r=rows[Number(b.dataset.i)];lastFocus=b;$('modelBrand').textContent=brands[r.b].n+' / '+brands[r.b].s+' · '+regionName[brands[r.b].r];$('modelTitle').textContent=r.n;$('modelDate').textContent=r.d+(r.d.length===7?'（仅确认月份）':'');$('modelParams').textContent=r.p==='—'?'未公开或未核实':r.p;$('modelAccess').textContent=r.a==='W'?'开放权重（以许可为准）':'闭源 / 未确认开放';$('modelNote').textContent=r.note||'点击下方来源核查模型细节；参数使用标称口径。';$('modelLinks').replaceChildren();for(let key of r.s){let [title,url]=sources[key],a=el('a','',title+' ↗');if(/^https?:\/\//i.test(url))a.href=url;a.target='_blank';a.rel='noopener noreferrer';$('modelLinks').append(a)}$('modal').hidden=false;$('close').focus()});function close(){$('modal').hidden=true;lastFocus?.focus()}$('close').onclick=close;$('modal').onclick=e=>{if(e.target===$('modal'))close()};document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('modal').hidden)close()});$('top').onclick=()=>scrollTo({top:0,behavior:'smooth'});addEventListener('scroll',()=>$('top').hidden=scrollY<400,{passive:true});restoreFilterPrefs();render();
}
start().catch(error=>{ console.error(error); const board=document.getElementById('board'); const p=document.createElement('div');p.className='status-error';p.textContent='模型数据加载失败，请刷新重试。';const b=document.createElement('button');b.className='smallbtn';b.textContent='重新加载';b.onclick=()=>location.reload();p.append(document.createElement('br'),b);board.replaceChildren(p);});
