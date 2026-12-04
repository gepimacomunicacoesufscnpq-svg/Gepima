import { domainClient, assertNoError } from './client'

export interface ChatGroup { id:string; name:string; class_id:string; status:string|null; created_at:string }
export interface ChatRoom { id:string; name:string|null; class_id:string|null; group_id:string|null; room_type:string|null; status:string|null }
export interface ChatMessage { id:string; room_id:string; author_id:string; content:string; created_at:string }

const MESSAGE_LIMIT=100
const isArchived=(s:string|null)=>s==='archived'

export async function listChatGroups(classId:string):Promise<ChatGroup[]>{
 const {data,error}=await domainClient().from('groups').select('id,name,class_id,status,created_at').eq('class_id',classId).order('created_at')
 assertNoError(error);return ((data||[]) as ChatGroup[]).filter(g=>!isArchived(g.status))
}

export async function listGroupMemberIds(groupId:string):Promise<string[]>{
 const {data,error}=await domainClient().from('group_members').select('student_id').eq('group_id',groupId)
 assertNoError(error);return (data||[]).map((r:{student_id:string})=>r.student_id)
}

export async function listRooms(classId:string):Promise<ChatRoom[]>{
 const {data,error}=await domainClient().from('chat_rooms').select('id,name,class_id,group_id,room_type,status').eq('class_id',classId)
 assertNoError(error);return ((data||[]) as ChatRoom[]).filter(r=>!isArchived(r.status))
}

export async function ensureClassRoom(classId:string):Promise<void>{
 const {error}=await domainClient().rpc('chat_ensure_class_room',{p_class_id:classId})
 assertNoError(error)
}

export async function createChatGroup(classId:string,name:string,studentIds:string[]):Promise<void>{
 const {error}=await domainClient().rpc('chat_create_group',{p_class_id:classId,p_name:name.trim(),p_student_ids:studentIds})
 assertNoError(error)
}

export async function setChatGroupMembers(groupId:string,studentIds:string[]):Promise<void>{
 const {error}=await domainClient().rpc('chat_set_group_members',{p_group_id:groupId,p_student_ids:studentIds})
 assertNoError(error)
}

export async function archiveChatGroup(groupId:string):Promise<void>{
 const {error}=await domainClient().rpc('chat_archive_group',{p_group_id:groupId})
 assertNoError(error)
}

export async function listMessages(roomId:string):Promise<ChatMessage[]>{
 const {data,error}=await domainClient().from('messages').select('id,room_id,author_id,content,created_at')
  .eq('room_id',roomId).order('created_at',{ascending:false}).limit(MESSAGE_LIMIT)
 assertNoError(error);return ((data||[]) as ChatMessage[]).reverse()
}

export async function sendMessage(roomId:string,authorId:string,content:string):Promise<void>{
 const {error}=await domainClient().from('messages').insert({room_id:roomId,author_id:authorId,content:content.trim()})
 assertNoError(error)
}

export async function listProfileNames(ids:string[]):Promise<Record<string,string>>{
 if(!ids.length)return {}
 const {data}=await domainClient().from('profiles').select('id,full_name').in('id',ids)
 const out:Record<string,string>={}
 for(const p of (data||[]) as {id:string;full_name:string}[])out[p.id]=p.full_name
 return out
}

/** Realtime de novas mensagens; retorna função de cancelamento. onStatus recebe false se o canal falhar. */
export function subscribeRoomMessages(roomId:string,onInsert:(m:ChatMessage)=>void,onStatus:(ok:boolean)=>void):()=>void{
 const client=domainClient()
 const channel=client.channel(`messages:${roomId}`)
  .on('postgres_changes',{event:'INSERT',schema:'public',table:'messages',filter:`room_id=eq.${roomId}`},payload=>onInsert(payload.new as ChatMessage))
  .subscribe(status=>{
   if(status==='SUBSCRIBED')onStatus(true)
   else if(status==='CHANNEL_ERROR'||status==='TIMED_OUT'||status==='CLOSED')onStatus(false)
  })
 return ()=>{void client.removeChannel(channel)}
}
