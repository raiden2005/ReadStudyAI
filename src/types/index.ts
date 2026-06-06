export interface ReadingMaterial {
  id: number
  title: string
  content: string
  genre: string
  wordCount: number
  createdAt: Date
  updatedAt: Date
}

export interface TrainingSession {
  id: number
  studentId: string
  materialId: number
  stage: number
  startTime: Date
  endTime?: Date
  duration?: number
  createdAt: Date
  updatedAt: Date
}

export interface StudentResponse {
  id: number
  sessionId: number
  stage: number
  response: string
  createdAt: Date
}

export interface Review {
  id: number
  sessionId: number
  conciseSummary: string
  standardMainIdea: string
  standardEmotion: string
  redundantDetails: string[]
  missingMainPoints: string[]
  insufficientElevation: string[]
  improvementSuggestions: string
  nextTrainingFocus: string
  createdAt: Date
}

export interface TrainingState {
  currentStage: number
  responses: Record<number, string>
  readingMaterial: ReadingMaterial | null
  sessionId: number | null
  timeRemaining: number
  isCompleted: boolean
  review: Review | null
}

export type StageType = 1 | 2 | 3 | 4

export interface StageConfig {
  stage: StageType
  title: string
  description: string
  question: string
  hint: string
}

export const STAGES: StageConfig[] = [
  {
    stage: 1,
    title: '收集具象细节',
    description: '完整暴露"只会罗列表面细节"的思维习惯',
    question: '请自由口述全文所有看到的细节',
    hint: '你说的都是看得见的具体内容，我们先把相似细节归在一起，再往深层总结。'
  },
  {
    stage: 2,
    title: '同类细节打包归类',
    description: '强制从"零散罗列"转向"归纳整合"',
    question: '把文中做法、作用相近的细节分成一组，合并成一句话概括本组核心内容。',
    hint: '单个细节无答题价值，同类捆绑才能提炼核心。'
  },
  {
    stage: 3,
    title: '具象升抽象',
    description: '训练从行为/景物→品质/特征的抽象推导能力',
    question: '从这一组人物行为/景物描写里，可以提炼出什么样的人物品格、景物特征？',
    hint: '必须依托多组整合细节推导，禁止凭空主观猜测。'
  },
  {
    stage: 4,
    title: '情感与主旨拔高',
    description: '形成完整答题闭环，适配考试中心思想、情感体会题型',
    question: '作者反复描写这些内容，想要表达赞美、怀念、惋惜或是其他什么情感？本文想传达的道理、中心思想是什么？',
    hint: '结合前面归纳的核心内容，思考作者的写作目的。'
  }
]