import type { User } from './auth'
import type { SchoolClass } from './classes'
import type { DiagnosticAttempt } from './diagnostics'
import type { Creation, NinaMessage, PerceptionAnswer, SimulatorRecord, Video } from './content'

export interface AppStore {
  users:User[]
  classes:SchoolClass[]
  releases:Record<string,boolean>
  attempts:Record<string,DiagnosticAttempt>
  perception:Record<string,PerceptionAnswer>
  created:Record<string,Creation[]>
  simulator:Record<string,SimulatorRecord[]>
  videos:Video[]
  ninaChats:Record<string,NinaMessage[]>
  settings:{perceptionOpen:boolean}
}
