import { create } from 'zustand'
import type { ReadingMaterial, Review, TrainingState, StageType } from '@/types'

interface TrainingStore extends TrainingState {
  setReadingMaterial: (material: ReadingMaterial) => void
  setResponse: (stage: StageType, response: string) => void
  nextStage: () => void
  setSessionId: (id: number) => void
  setTimeRemaining: (time: number) => void
  completeTraining: (review: Review) => void
  resetTraining: () => void
}

const initialState: TrainingState = {
  currentStage: 1,
  responses: {},
  readingMaterial: null,
  sessionId: null,
  timeRemaining: 720,
  isCompleted: false,
  review: null
}

export const useTrainingStore = create<TrainingStore>((set) => ({
  ...initialState,

  setReadingMaterial: (material) => set({ readingMaterial: material }),

  setResponse: (stage, response) => set((state) => ({
    responses: { ...state.responses, [stage]: response }
  })),

  nextStage: () => set((state) => ({
    currentStage: Math.min(state.currentStage + 1, 4) as StageType
  })),

  setSessionId: (id) => set({ sessionId: id }),

  setTimeRemaining: (time) => set({ timeRemaining: time }),

  completeTraining: (review) => set({ isCompleted: true, review }),

  resetTraining: () => set({ ...initialState })
}))