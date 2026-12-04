export interface PerceptionAnswer { values:number[]; avg:number; updatedAt:string }
export interface Creation { date:string; raw:string; fixed:string; why:string }
export interface SimulatorRecord { date:string; exampleId:number; text:string; score:number; feedback?:string }
export interface Video {
  id:string
  title:string
  description:string
  category:string
  youtube:string
  published:boolean
  order:number
  createdBy:string
  createdByName:string
  updatedAt?:string
}
export interface NinaMessage { r:'user'|'ai'; t:string }
