import { domainClient,assertNoError } from './client'
import type { DbVideo,VideoWriteInput } from '../../types/domain'

const VIDEO_FIELDS='id,title,description,category,theme,skill_code,youtube_url,sort_order,published,created_by,author_name,created_at,updated_at'

export async function listVisibleVideos():Promise<DbVideo[]>{
 const {data,error}=await domainClient()
  .from('videos')
  .select(VIDEO_FIELDS)
  .order('sort_order',{ascending:true})
  .order('created_at',{ascending:false})
 assertNoError(error)
 return (data||[]) as unknown as DbVideo[]
}

export async function createVideo(input:VideoWriteInput):Promise<DbVideo>{
 const client=domainClient()
 const {data:userData,error:userError}=await client.auth.getUser()
 assertNoError(userError)
 const userId=userData.user?.id
 if(!userId)throw new Error('Usuário não autenticado.')

 const {data,error}=await client
  .from('videos')
  .insert({...input,created_by:userId})
  .select(VIDEO_FIELDS)
  .single()
 assertNoError(error)
 return data as unknown as DbVideo
}

export async function updateVideo(id:string,input:Partial<VideoWriteInput>):Promise<DbVideo>{
 const {data,error}=await domainClient()
  .from('videos')
  .update(input)
  .eq('id',id)
  .select(VIDEO_FIELDS)
  .single()
 assertNoError(error)
 return data as unknown as DbVideo
}

export async function setVideoPublished(id:string,published:boolean):Promise<DbVideo>{
 return updateVideo(id,{published})
}

export async function deleteVideo(id:string):Promise<void>{
 const {error}=await domainClient().from('videos').delete().eq('id',id)
 assertNoError(error)
}

export async function countVisibleVideos():Promise<number>{
 const {count,error}=await domainClient()
  .from('videos')
  .select('id',{count:'exact',head:true})
 assertNoError(error)
 return count||0
}
