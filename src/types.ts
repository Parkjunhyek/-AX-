export type MenuId = 'dashboard' | 'aiqx' | 'predictive' | 'genai4q'
export type Level = 'info' | 'warn' | 'critical'
export interface AlertItem { id: number; time: string; source: 'AIQX' | '예지보전' | 'GenAI4Q'; level: Level; message: string }
export interface ModuleStatus { aiqxAbnormal: boolean; pmAbnormal: boolean; genDone: number; genTotal: number; analyses: number }
