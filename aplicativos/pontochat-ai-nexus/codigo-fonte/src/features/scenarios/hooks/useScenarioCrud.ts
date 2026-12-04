import { useCallback,useEffect,useState } from 'react'
import { createScenario,deleteScenario,listManageableScenarios,setScenarioPublished,updateScenario } from '../../../services/domain/scenarios.service'
import type { ScenarioWriteInput } from '../../../types/domain'

export function useScenarioCrud(){
 const [items,setItems]=useState<Awaited<ReturnType<typeof listManageableScenarios>>>([])
 const [loading,setLoading]=useState(true)
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')

 const refresh=useCallback(async()=>{
  setLoading(true);setError('')
  try{setItems(await listManageableScenarios())}
  catch(e){setError(e instanceof Error?e.message:'Não foi possível carregar os cenários.')}
  finally{setLoading(false)}
 },[])

 useEffect(()=>{void refresh()},[refresh])

 const create=useCallback(async(input:ScenarioWriteInput)=>{
  setBusy(true);setError('')
  try{await createScenario(input);await refresh()}
  catch(e){setError(e instanceof Error?e.message:'Não foi possível criar o cenário.');throw e}
  finally{setBusy(false)}
 },[refresh])

 const update=useCallback(async(id:string,input:ScenarioWriteInput)=>{
  setBusy(true);setError('')
  try{await updateScenario(id,input);await refresh()}
  catch(e){setError(e instanceof Error?e.message:'Não foi possível atualizar o cenário.');throw e}
  finally{setBusy(false)}
 },[refresh])

 const toggle=useCallback(async(id:string,published:boolean)=>{
  setBusy(true);setError('')
  try{await setScenarioPublished(id,published);await refresh()}
  catch(e){setError(e instanceof Error?e.message:'Não foi possível alterar a publicação.');throw e}
  finally{setBusy(false)}
 },[refresh])

 const remove=useCallback(async(id:string)=>{
  setBusy(true);setError('')
  try{await deleteScenario(id);await refresh()}
  catch(e){setError(e instanceof Error?e.message:'Não foi possível excluir o cenário.');throw e}
  finally{setBusy(false)}
 },[refresh])

 return {items,loading,busy,error,refresh,create,update,toggle,remove}
}
