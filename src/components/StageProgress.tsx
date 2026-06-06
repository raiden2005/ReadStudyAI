'use client'

import { useTrainingStore } from '@/store/trainingStore'
import { STAGES } from '@/types'
import { CheckCircle2, Circle, ChevronRight } from 'lucide-react'

export function StageProgress() {
  const { currentStage } = useTrainingStore()

  return (
    <div className="flex items-center justify-center gap-2 flex-wrap">
      {STAGES.map((stage, index) => {
        const isActive = currentStage === stage.stage
        const isCompleted = currentStage > stage.stage

        return (
          <div key={stage.stage} className="flex items-center gap-2">
            <div className={`flex flex-col items-center ${isActive ? 'scale-110' : ''}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                isCompleted ? 'bg-success-500 text-white' :
                isActive ? 'bg-primary-600 text-white' :
                'bg-gray-200 text-gray-400'
              }`}>
                {isCompleted ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : (
                  <span className="font-bold">{stage.stage}</span>
                )}
              </div>
              <span className={`text-xs mt-1 ${
                isActive ? 'text-primary-600 font-semibold' :
                isCompleted ? 'text-success-600' :
                'text-gray-400'
              }`}>
                {stage.title}
              </span>
            </div>
            {index < STAGES.length - 1 && (
              <ChevronRight className={`w-5 h-5 ${
                currentStage > stage.stage ? 'text-success-500' : 'text-gray-300'
              }`} />
            )}
          </div>
        )
      })}
    </div>
  )
}