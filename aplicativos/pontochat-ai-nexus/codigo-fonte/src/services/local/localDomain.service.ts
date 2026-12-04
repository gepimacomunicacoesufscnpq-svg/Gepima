import type { AppStore } from '../../types/store'
import type { PerceptionAnswer, Video } from '../../types/content'
import type { Role, User } from '../../types/auth'

export function authenticateLocal(store:AppStore,email:string,password:string){return store.users.find(x=>x.active&&x.email.toLowerCase()===email.toLowerCase()&&x.password===password)||null}
export function getDemoUser(store:AppStore,role:Role){return store.users.find(x=>x.role===role&&x.active)||null}
export function addLocalUser(store:AppStore,user:User){store.users.push(user)}
export function toggleLocalUser(store:AppStore,userId:string){const u=store.users.find(x=>x.id===userId);if(u)u.active=!u.active}
export function addLocalClass(store:AppStore,name:string,teacherId:string){const id='c-'+Math.random().toString(36).slice(2,9);store.classes.push({id,name,teacherIds:teacherId?[teacherId]:[]});store.releases[id]=false}
export function deleteLocalClass(store:AppStore,classId:string){if(store.users.some(u=>u.role==='student'&&u.classId===classId&&u.active))return false;store.classes=store.classes.filter(c=>c.id!==classId);delete store.releases[classId];return true}
export function upsertLocalVideo(store:AppStore,video:Video){const i=store.videos.findIndex(v=>v.id===video.id);if(i>=0)store.videos[i]=video;else store.videos.push(video)}
export function deleteLocalVideo(store:AppStore,videoId:string){store.videos=store.videos.filter(v=>v.id!==videoId)}
export function saveLocalPerception(store:AppStore,userId:string,answer:PerceptionAnswer){store.perception[userId]=answer}
