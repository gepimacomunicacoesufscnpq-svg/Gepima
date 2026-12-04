import { useCallback,useEffect,useState } from 'react'
import { createVideo,deleteVideo,listVisibleVideos,setVideoPublished,updateVideo } from '../../../services/domain/videos.service'
import type { DbVideo,VideoWriteInput } from '../../../types/domain'

export function usePontoCastVideos(){
 const [videos,setVideos]=useState<DbVideo[]>([])
 const [loading,setLoading]=useState(true)
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState<string|null>(null)

 const refresh=useCallback(async()=>{
  setLoading(true);setError(null)
  try{setVideos(await listVisibleVideos())}
  catch(err){setError(err instanceof Error?err.message:'Não foi possível carregar os vídeos.')}
  finally{setLoading(false)}
 },[])

 useEffect(()=>{void refresh()},[refresh])

 const create=useCallback(async(input:VideoWriteInput)=>{
  setBusy(true);setError(null)
  try{const row=await createVideo(input);await refresh();return row}
  catch(err){const m=err instanceof Error?err.message:'Não foi possível criar o vídeo.';setError(m);throw err}
  finally{setBusy(false)}
 },[refresh])

 const update=useCallback(async(id:string,input:Partial<VideoWriteInput>)=>{
  setBusy(true);setError(null)
  try{const row=await updateVideo(id,input);await refresh();return row}
  catch(err){const m=err instanceof Error?err.message:'Não foi possível atualizar o vídeo.';setError(m);throw err}
  finally{setBusy(false)}
 },[refresh])

 const toggle=useCallback(async(id:string,published:boolean)=>{
  setBusy(true);setError(null)
  try{const row=await setVideoPublished(id,published);await refresh();return row}
  catch(err){const m=err instanceof Error?err.message:'Não foi possível alterar a publicação.';setError(m);throw err}
  finally{setBusy(false)}
 },[refresh])

 const remove=useCallback(async(id:string)=>{
  setBusy(true);setError(null)
  try{await deleteVideo(id);await refresh()}
  catch(err){const m=err instanceof Error?err.message:'Não foi possível excluir o vídeo.';setError(m);throw err}
  finally{setBusy(false)}
 },[refresh])

 return {videos,loading,busy,error,refresh,create,update,toggle,remove}
}
