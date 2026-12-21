// Read only. No writes to the host, no external requests, no persistent export cache.
const tiers=['챕터','아크','볼륨','시리즈','사가','라이브러리','유니버스']
const fields=(obj,names)=>Object.fromEntries(names.split(' ').filter(k=>obj?.[k]!=null).map(k=>[k,obj[k]]))
async function pages(read){
  const all=[]
  do {
    const {data,total}=await read(all.length)
    if(!data.length && total>all.length)throw Error('로어북을 끝까지 읽지 못했어요.')
    all.push(...data)
    if(!data.length||all.length>=total)return all
  }while(true)
}
async function extras(chat,uid,keys){
  const selected=k=>keys.includes(k)
  const meta=chat.metadata||{}, out={}, world=spindle.world_books
  let character
  if((selected('character')||selected('cardBooks'))&&chat.character_id){
    character=await spindle.characters.get(chat.character_id,uid)
    if(!character)throw Error('캐릭터를 읽지 못했어요.')
  }
  if(selected('character'))out['캐릭터 프롬프트']=character?fields(character,'name description personality scenario first_mes mes_example system_prompt post_history_instructions alternate_greetings') : null
  if(selected('persona')){
    const p=meta.temporary?null:await spindle.personas.getActive(uid)
    out['페르소나 프롬프트']=p?fields(p,'name title description'):null
  }
  if(selected('note'))out['작가노트']=meta.authors_note??null
  const sources=new Map()
  function attach(ids,label){
    if(!Array.isArray(ids))return
    for(const id of new Set(ids)){
      if(!sources.has(id))sources.set(id,[])
      sources.get(id).push(label)
    }
  }
  if(selected('cardBooks'))attach(character?.world_book_ids,'캐릭터')
  if(selected('roomBooks'))attach(meta.chat_world_book_ids,'채팅방')
  const entries=id=>pages(offset=>world.entries.list(id,{userId:uid,limit:200,offset}))
  if(selected('cardBooks')||selected('roomBooks')){
    const list=out['로어북']=[]
    for(const [id,linked] of sources){
      const book=await world.get(id,uid)
      if(!book)throw Error('연결된 로어북을 찾지 못했어요. 연결을 확인해 주세요.')
      if(id===meta.lumibooks_book_id||book.metadata?.lumibooks_chat_id||book.metadata?.lumibooks_codex_chat_id)continue
      const rows=await entries(id)
      list.push({linked,...fields(book,'id name description'),entries:rows.filter(e=>!e.extensions?.lumibooks&&!e.extensions?.lumibooks_codex)})
    }
  }
  if(selected('lumi')){
    const result=out['루미북스 요약']={}
    const belongs=b=>b?.metadata?.lumibooks_chat_id===chat.id
    let book=meta.lumibooks_book_id?await world.get(meta.lumibooks_book_id,uid):null
    if(!belongs(book))book=(await pages(offset=>world.list({userId:uid,offset,limit:200}))).find(belongs)
    if(book){
      for(const e of await entries(book.id)){
        const m=e.extensions?.lumibooks
        if(!m||m.chatId!==chat.id||m.ghost||!Number.isInteger(m.tier)||!tiers[m.tier-1])continue
        const k=tiers[m.tier-1]
        ;(result[k]??=[]).push({title:e.comment,content:e.content,...fields(m,'firstMsgIdx lastMsgIdx createdAt supersededByEntryId')})
      }
      for(const items of Object.values(result))items.sort((a,b)=>(a.firstMsgIdx??Infinity)-(b.firstMsgIdx??Infinity)||a.createdAt-b.createdAt)
      out['루미북스 요약']=Object.fromEntries(tiers.filter(k=>result[k]).map(k=>[k,result[k]]))
    }else if(meta.lumibooks_book_id)throw Error('현재 채팅의 루미북스 연결을 확인해 주세요.')
  }
  return out
}
spindle.onFrontendMessage(async (req,uid,session)=>{
  if(!uid||!session||!req||!['history','extras'].includes(req.op)||typeof req.chat!=='string'||typeof req.key!=='string')return
  const send=obj=>spindle.sendToFrontend({key:req.key,...obj},uid,{frontendSessionId:session})
  try{
    const chat=await spindle.chats.get(req.chat,uid)
    if(!chat||chat.id!==req.chat)throw Error('채팅방을 확인해 주세요.')
    let data
    if(req.op==='history'){
      const rows=await spindle.chat.getMessages(chat.id,{light:true,includeExtra:false,ownMetadataOnly:true})
      data={name:chat.name,messages:rows.map(({id,role,content})=>({id,role,content:content??''}))}
    }else data=await extras(chat,uid,req.keys)
    const json=JSON.stringify(data),width=16000,total=Math.ceil(json.length/width)
    for(let i=0;i<total;i++){
      send({i,total,part:json.slice(i*width,(i+1)*width)})
      if(i%8===7)await new Promise(resolve=>setTimeout(resolve,20))
    }
  }catch(err){send({error:err.message||'자료를 불러오지 못했어요.'})}
})
export function start(){return ()=>{}}
