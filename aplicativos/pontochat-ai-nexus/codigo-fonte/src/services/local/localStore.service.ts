import { freshStore } from '../../data/mockData'
import { LOCAL_SESSION_KEY, LOCAL_STORE_KEY } from '../../constants/storage'
import type { AppStore } from '../../types/store'

export function loadLocalStore():AppStore{
  if(typeof window==='undefined')return freshStore()
  try{const raw=localStorage.getItem(LOCAL_STORE_KEY);return raw?{...freshStore(),...JSON.parse(raw)}:freshStore()}catch{return freshStore()}
}
export function persistLocalStore(store:AppStore){if(typeof window==='undefined')return;localStorage.setItem(LOCAL_STORE_KEY,JSON.stringify(store))}
export function loadLocalSession(){if(typeof window==='undefined')return null;return localStorage.getItem(LOCAL_SESSION_KEY)}
export function persistLocalSession(sessionId:string|null){if(typeof window==='undefined')return;if(sessionId)localStorage.setItem(LOCAL_SESSION_KEY,sessionId);else localStorage.removeItem(LOCAL_SESSION_KEY)}
export function cloneStore(store:AppStore):AppStore{return structuredClone(store)}
export function diagnosticKey(userId:string,type:'initial'|'final'){return `${userId}::${type}`}
