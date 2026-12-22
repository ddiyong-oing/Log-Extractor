// Both Puppy themes set their palette on ChatView. Overlays live under body.
function syncPalette(host,chatView){
 const style=chatView && getComputedStyle(chatView)
 for(const key of ['page','card','ink','body','faint','line','copper']){
   const color=style?.getPropertyValue('--ky-'+key).trim()
   const name='--puppy-'+key
   if(color && CSS.supports('color',color))host.style.setProperty(name,color)
   else host.style.removeProperty(name)
 }
}
const labels={character:'캐릭터 프롬프트',cardBooks:'캐릭터 로어북',roomBooks:'채팅방 로어북',persona:'페르소나 프롬프트',note:'작가노트',lumi:'루미북스 요약'}
const paths={doc:'M14 2H5v20h14V7z M14 2v6h5 M9 12h6 M9 16h6',close:'M5 5l14 14M19 5L5 19',save:'M12 3v12m-5-5 5 5 5-5 M4 16v5h16v-5',edit:'M4 16 17 3l4 4L8 20l-5 1z M14 6l4 4',json:'M9 3Q5 3 6 8Q6 12 3 12Q6 12 6 16Q5 21 9 21M15 3Q19 3 18 8Q18 12 21 12Q18 12 18 16Q19 21 15 21'}
const icon=k=>'<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
const skin=`
:host{all:initial;font:15px/1.45 system-ui,sans-serif;color:var(--puppy-ink,#29231f);--accent:var(--puppy-copper,#934c30);--line:var(--puppy-line,#e8ded7);--paper:var(--puppy-page,#fffdfa)}
*{box-sizing:border-box} [hidden]{display:none!important}
button,input{font:inherit;color:inherit;background:none;border:0;min-width:0;padding:0}
button{cursor:pointer;touch-action:manipulation;min-height:42px;display:flex;align-items:center;justify-content:center;gap:8px;border-radius:12px}
button:disabled{opacity:.46;cursor:default}
button:focus-visible,input:focus-visible{outline:2px solid var(--accent)}
#veil{position:fixed;inset-inline:0;top:0;height:100dvh;display:flex;align-items:flex-end;justify-content:center;background:color-mix(in srgb,var(--puppy-ink,#24170f) 33%,transparent);z-index:2147483645;overscroll-behavior:contain}
section{width:min(100%,490px);max-height:98%;overflow:auto;overscroll-behavior:contain;background:var(--paper);border-radius:24px 24px 0 0;padding:10px 20px max(10px,env(safe-area-inset-bottom));box-shadow:0 -4px 40px #00000012}
section:before{content:'';display:block;width:39px;height:4px;margin:0 auto 6px;background:var(--line);border-radius:5px}
header,.pair,label,.name,#pick{display:flex;align-items:center;gap:10px}
header{font-size:21px;font-weight:700}header>svg{color:var(--accent);width:23px;height:23px}
#close{margin-left:auto;width:42px;margin-right:-8px}
#sub,#info{font-size:13px;color:var(--puppy-faint,#75665e);overflow-wrap:anywhere}
#info:not(:empty){padding-top:7px}
.group{border-top:1px solid var(--line);margin-top:13px;padding-top:12px}
#extras{border-top:none}#extras+.group{margin-top:0}
h2{font-size:17px;line-height:1.4;font-weight:700;margin:0 0 9px}
.pair>button{flex:1;border:1px solid var(--line);font-weight:550}
.pair [aria-pressed=true]{background:var(--puppy-card,#fae7db);color:var(--accent);border-color:color-mix(in srgb,var(--accent) 48%,var(--paper));font-weight:700}
#range{gap:6px}#range button{gap:4px;font-size:14px;white-space:nowrap}
#range [aria-pressed=true]:before{content:'✓'}
label{min-height:41px;justify-content:space-between;cursor:pointer}
label+label{border-top:1px solid var(--line)}
input[type=checkbox]{appearance:none;-webkit-appearance:none;width:43px;height:24px;background:var(--line);border-radius:18px;margin:0;cursor:pointer}
input[type=checkbox]:before{content:'';display:block;width:18px;height:18px;margin:3px;border-radius:100%;background:white;box-shadow:0 1px 3px #00000022}
input:checked{background:var(--accent)}
input:checked:before{transform:translateX(19px)}
.name{margin:13px 0}.name h2{margin:0 8px 0 0;flex:none}
.name div{display:flex;flex:1;min-width:0;align-items:center;border-bottom:1px solid var(--line);gap:5px}
#name{flex:1;height:40px;width:0}#suffix{color:var(--puppy-faint,#76685e)}
#pen{width:32px}
#save{width:100%;background:var(--accent);color:white;min-height:48px;font-weight:700;font-size:17px}
#notice{font-size:13px;color:var(--accent);white-space:pre-wrap;overflow-wrap:anywhere}
#notice:not(:empty){margin-bottom:9px}
#pick{position:fixed;bottom:max(15px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:2147483646;width:min(94%,470px);background:var(--paper);padding:9px 15px;border-radius:19px;box-shadow:0 3px 25px #00000036;border:1px solid var(--line)}
#hint{flex:1;font-weight:600;font-size:14px}#cancel{color:var(--accent);padding:0 9px;background:var(--puppy-card,#faeee6)}
@media(max-height:740px){section{padding-top:7px}.group{margin-top:9px;padding-top:9px}label{min-height:38px}h2{margin-bottom:5px}.name{margin:9px 0}}
`
const markup=`<style>${skin}</style><div id="veil" hidden><section role="dialog" aria-modal="true" aria-label="로그 추출기">
<header>${icon('doc')}로그 추출기<button id="close" aria-label="닫기">${icon('close')}</button></header>
<div id="sub"></div>
<div class="group"><h2>추출 범위</h2><div class="pair" id="range"><button id="all">전체</button><button id="direct">직접 선택</button><button id="only">백업만</button></div><div id="info"></div></div>
<div class="group" id="extras"><h2>추가 백업</h2>${Object.entries(labels).map(([k,v])=>'<label>'+v+'<input type="checkbox" role="switch" value="'+k+'"></label>').join('')}</div>
<div class="group"><h2>저장 형식</h2><div class="pair"><button id="txt">${icon('doc')}TXT</button><button id="json">${icon('json')}JSON</button></div></div>
<div class="name"><h2 id="title">파일명</h2><div><input id="name" maxlength="100" aria-labelledby="title"><span id="suffix"></span><button id="pen" aria-label="파일명 수정">${icon('edit')}</button></div></div>
<div id="notice" role="status"></div><button id="save">${icon('save')}로그 저장</button></section></div>
<div id="pick" hidden><span id="hint" role="status"></span><button id="cancel">취소</button></div>`
function asText(data){
  const blocks=[]
  for(const [label,value] of Object.entries(data.backup)){
    let text=''
    if(label==='루미북스 요약'){
      for(const [tier,items] of Object.entries(value))items.forEach((e,i)=>{text+='【'+tier+' '+(i+1)+'】 '+(e.title||'')+'\n'+e.content+'\n\n'})
    }else if(label==='로어북'){
      for(const book of value){
        text+='【'+book.linked.join(' · ')+'】 '+book.name+'\n'+(book.description||'')+'\n'
        for(const e of book.entries)text+='\n'+(e.comment||'')+'\n'+[e.key,e.keysecondary].flat().filter(Boolean).join(', ')+'\n'+(e.content??'')+'\n'
      }
    }else if(typeof value==='string')text=value
    else if(value)text=Object.entries(value).filter(([,v])=>v!==''&&v!=null).map(([k,v])=>k+'\n'+(typeof v==='object'?JSON.stringify(v,null,2):v)).join('\n\n')
    blocks.push('['+label+']\n'+(text||'(없음)'))
  }
  if(!data.messages)return blocks.join('\n\n')
  if(blocks.length)blocks.push('[채팅 기록]')
  return blocks.concat(data.messages.map(m=>m.content)).join('\n\n')
}
export function setup(ctx){
 const host=document.createElement('div'),root=host.attachShadow({mode:'open'})
 root.innerHTML=markup
 const $=id=>root.getElementById(id), boxes=[...root.querySelectorAll('input[type=checkbox]')]
 const sheet=$('veil'),tray=$('pick'),note=$('notice'),save=$('save')
 const style=document.createElement('style')
 style.textContent=`
 [data-component="ChatView"][data-cream-export] [data-message-id] [data-component="MessageContent"]{pointer-events:auto!important;cursor:crosshair;user-select:none!important;-webkit-user-select:none!important;touch-action:pan-y}
 [data-cream-export] [data-log-first]{outline:2px solid var(--ky-copper,#be7957)!important;outline-offset:-2px;background:color-mix(in srgb,var(--ky-copper,#98492f) 9%,transparent)!important}
 `
 document.head.append(style);document.body.append(host)
 const ctrl=new AbortController(),signal=ctrl.signal
 const action=ctx.ui.registerInputBarAction({id:'export-log',label:'로그 추출기',enabled:true,iconSvg:icon('doc')})
 const dock=()=>document.querySelector('[data-component="ChatView"] [data-spindle-mount="chat_top_dock"]')
 const chatId=()=>dock()?.dataset.spindleScope?.match(/^chat:(.+):top-dock$/)?.[1]
 let chat,view,messages=[],order=new Map(),range,first,format,job,backup={},down,debounce,ignoreClick=0
 const notice=t=>{note.textContent=t}
 function fit(){
   const vv=window.visualViewport
   sheet.style.top=(vv?.offsetTop||0)+'px'
   sheet.style.height=(vv?.height||innerHeight)+'px'
 }
 for(const obj of [window,window.visualViewport])obj?.addEventListener('resize',fit,{signal})
 window.visualViewport?.addEventListener('scroll',fit,{signal})
 function stopPick(){
   view?.removeAttribute('data-cream-export')
   view?.querySelectorAll('[data-log-first]').forEach(x=>x.removeAttribute('data-log-first'))
   tray.hidden=true;first=null;down=null
 }
 function clearJob(){clearTimeout(job?.timer);job=null;clearTimeout(debounce)}
 function close(){
   ready=false;clearJob();stopPick();sheet.hidden=true
   chat=null;view=null;messages=[];backup={};order.clear();range=null
   $('sub').textContent=$('name').value=$('info').textContent='';notice('')
 }
 const observer=new MutationObserver(()=>{
   if(chat&&(chatId()!==chat||!view.isConnected))close()
 })
 observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['data-spindle-scope']})
 const pressed=(id,v)=>$(id).setAttribute('aria-pressed',String(v))
 let only=false,ready=false
 function syncSave(){
   const empty=only&&!boxes.some(b=>b.checked)
   save.disabled=!ready||empty
   save.lastChild.textContent=only?'백업 저장':'로그 저장'
   if(only)$('info').textContent=empty?'백업할 항목을 하나 이상 선택해 주세요.':''
 }
 function setRange(pair,backupOnly=false){
   only=backupOnly;pressed('only',only)

   range=pair;pressed('all',!pair&&!only);pressed('direct',!!pair)
   $('info').textContent=pair?(pair[0]+1)+'번 ~ '+(pair[1]+1)+'번 · 메시지 '+(pair[1]-pair[0]+1)+'개':''
   syncSave()
 }
 function setFormat(f){
   format=f;pressed('txt',f==='txt');pressed('json',f==='json');$('suffix').textContent='.'+f
 }
 function fail(msg){
   clearJob();ready=false;save.disabled=true
   notice(msg+'\n다시 열거나 백업 선택을 확인해 주세요.')
 }
 function request(op,keys,done){
   clearJob();ready=false;save.disabled=true
   const key=Date.now()+'-'+Math.random()
   const reset=()=>{clearTimeout(job.timer);job.timer=setTimeout(()=>fail('응답 시간이 초과됐어요.'),60000)}
   job={key,parts:[],count:0,done,reset};reset()
   notice(op==='history'?'대화를 불러오는 중이에요':'추가 백업을 준비하고 있어요')
   try{Promise.resolve(ctx.sendToBackend({op,keys,key,chat})).catch(()=>{if(job?.key===key)fail('연결을 확인해 주세요.')})}
   catch{fail('확장 연결에 실패했어요.')}
 }
 const off=ctx.onBackendMessage(r=>{
   if(!job||job.key!==r?.key)return
   if(r.error)return fail(r.error)
   if(job.parts[r.i]!==undefined)return
   job.reset();job.parts[r.i]=r.part
   if(++job.count!==r.total){notice('자료 불러오는 중 · '+Math.floor(100*job.count/r.total)+'%');return}
   const prev=job;clearJob()
   try{prev.done(JSON.parse(prev.parts.join('')))}catch{fail('백업 데이터를 확인하지 못했어요.')}
 })
 function loadBackup(){
   clearJob();backup={};ready=false;syncSave()
   const keys=boxes.filter(b=>b.checked).map(b=>b.value)
   if(!keys.length){notice('');ready=true;syncSave();return}
   notice('추가 백업을 준비하고 있어요')
   debounce=setTimeout(()=>request('extras',keys,data=>{
     backup=data
     const missing=Object.entries(data).filter(([,v])=>!v||!Object.keys(v).length).map(([k])=>k)
     notice(missing.length?'저장된 내용 없음 · '+missing.join(', '):'')
     ready=true;syncSave()
   }),160)
 }
 const unsub=action.onClick(()=>{
   close();chat=chatId();view=dock()?.closest('[data-component="ChatView"]')
   if(!view||!chat){chat=null;sheet.hidden=false;fit();save.disabled=$('direct').disabled=true;notice('채팅방을 열고 다시 시도해 주세요.');return}
   syncPalette(host,view)
   setFormat('txt');setRange(null)
   for(const b of boxes){b.checked=false;b.disabled=true}
   $('direct').disabled=true;sheet.hidden=false;fit();root.querySelector('section').scrollTop=0
   const title=document.title.replace(/(?:^|\s+·\s+)Lumiverse$/i,'').trim()
   $('name').value=title||'채팅 기록'
   request('history',[],data=>{
     messages=data.messages
     const name=title||data.name||'채팅 기록'
     $('sub').textContent=name+' · 메시지 '+messages.length+'개'
     if(!title&&$('name').value==='채팅 기록')$('name').value=name
     messages.forEach((m,i)=>order.set(m.id,i))
     $('direct').disabled=!messages.length
     boxes.forEach(b=>b.disabled=false)
     loadBackup()
   })
 })
 boxes.forEach(b=>b.onchange=loadBackup)
 $('close').onclick=close
 sheet.onclick=e=>{if(e.target===sheet)close()}
 $('all').onclick=()=>setRange(null)
 $('only').onclick=()=>setRange(null,true)
 $('txt').onclick=()=>setFormat('txt')
 $('json').onclick=()=>setFormat('json')
 $('pen').onclick=()=>{$('name').focus();$('name').select()}
 $('direct').onclick=()=>{
   sheet.hidden=true;tray.hidden=false;view.setAttribute('data-cream-export','')
   $('hint').textContent='시작 메시지를 눌러 주세요'
 }
 function back(){stopPick();sheet.hidden=false;fit()}
 $('cancel').onclick=back
 function choose(card){
   const i=order.get(card.dataset.messageId)
   if(i===undefined){$('hint').textContent='새 메시지는 추출기를 다시 열어 선택해 주세요';return}
   if(first==null){
     first=i;card.setAttribute('data-log-first','')
     $('hint').textContent=(i+1)+'번 선택 · 끝 메시지를 눌러 주세요'
   }else{setRange([Math.min(i,first),Math.max(i,first)]);back()}
 }
 // Capture before native long-press and React handlers. Accept either a text hit
 // or the card underneath Cream Puppy's pointer-events:none message body.
 function hit(e){
   if(tray.hidden||!view||!(e.target instanceof Element))return
   const card=e.target.closest('[data-message-id]')
   if(!card||!view.contains(card)||card.dataset.part==='streaming')return
   const body=e.target.closest('[data-component="MessageContent"]')||card.querySelector('[data-component="MessageContent"]')
   if(!body||e.target.closest('textarea,input,select,video,audio,button,[contenteditable=true]'))return
   if(!body.contains(e.target)){
     const p=e.touches?.[0]||e,r=body.getBoundingClientRect()
     if(!r.height||p.clientY<r.top||p.clientY>r.bottom||p.clientX<r.left||p.clientX>r.right)return
   }
   return card
 }
 const capture={signal,capture:true}
 window.addEventListener('pointerdown',e=>{
   down=null
   const card=hit(e)
   if(!card||!e.isPrimary||e.button!==0)return
   e.stopImmediatePropagation()
   down={id:e.pointerId,x:e.clientX,y:e.clientY,card,msg:card.dataset.messageId}
 },capture)
 function moved(e){return Math.hypot(e.clientX-down.x,e.clientY-down.y)>10}
 window.addEventListener('pointermove',e=>{if(down?.id===e.pointerId&&moved(e))down.drag=true},capture)
 window.addEventListener('pointercancel',()=>{down=null},capture)
 window.addEventListener('pointerup',e=>{
   if(!down||down.id!==e.pointerId)return
   const d=down,tap=!d.drag&&!moved(e)
   down=null;ignoreClick=Date.now()+450
   e.stopImmediatePropagation()
   if(tap&&d.card.isConnected&&d.msg===d.card.dataset.messageId)choose(d.card)
 },capture)
 for(const type of ['touchstart','mousedown','contextmenu','click'])window.addEventListener(type,e=>{
   if(type==='click'&&Date.now()<ignoreClick&&e.target!==host&&view?.contains(e.target)){
     e.preventDefault();e.stopImmediatePropagation();return
   }
   const card=hit(e)
   if(!card)return
   e.stopImmediatePropagation()
   if(type==='contextmenu'||type==='click')e.preventDefault()
   if(type==='click'&&(!window.PointerEvent||e.detail===0))choose(card)
 },capture)
 root.addEventListener('keydown',e=>e.stopPropagation())
 window.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&(!sheet.hidden||!tray.hidden)){
     e.preventDefault();e.stopImmediatePropagation();tray.hidden?close():back()
   }
 },capture)
 save.onclick=()=>{
   if(!chat||chatId()!==chat||save.disabled)return
   const filename=$('name').value.trim().replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').replace(/\.(txt|json)$/i,'').replace(/[. ]+$/,'')
   if(!filename){notice('파일명을 입력해 주세요.');$('name').focus();return}
   const [a,b]=range||[0,messages.length-1]
   const data=only?{backup}:{chatId:chat,exportedAt:new Date().toISOString(),backup,messages:messages.slice(a,b+1).map((m,i)=>({number:a+i+1,...m}))}
   try{
     const json=format==='json'
     const blob=new Blob([json?JSON.stringify(data,null,2):asText(data)],{type:(json?'application/json':'text/plain')+';charset=utf-8'})
     const url=URL.createObjectURL(blob),link=document.createElement('a')
     link.href=url;link.download=filename+'.'+format;link.hidden=true
     document.body.append(link);link.click();link.remove()
     setTimeout(()=>URL.revokeObjectURL(url),60000)
     notice('다운로드 요청 · '+link.download)
   }catch{notice('파일을 만들지 못했어요. 범위를 줄여 다시 시도해 주세요.')}
 }
 return ()=>{close();observer.disconnect();ctrl.abort();off?.();unsub?.();action.destroy();host.remove();style.remove()}
}
