export interface Question {
  id:string
  skill:string
  q:string
  opts:string[]
  a:number
  why:string
}

export interface DiagnosticAttempt {
  type:'initial'|'final'
  answers:Record<string,number>
  score:number
  date:string
}
