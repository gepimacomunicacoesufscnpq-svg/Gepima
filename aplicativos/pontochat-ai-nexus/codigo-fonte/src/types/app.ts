// Compatibilidade temporária V6.2: novos módulos devem importar os tipos específicos.
export type { Role, User } from './auth'
export type { SchoolClass } from './classes'
export type { Question, DiagnosticAttempt } from './diagnostics'
export type { PerceptionAnswer, Creation, SimulatorRecord, Video, NinaMessage } from './content'
export type { AppStore } from './store'
