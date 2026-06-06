'use client'

import { useTrainingStore } from '@/store/trainingStore'
import { STAGES } from '@/types'
import { Target, Lightbulb } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function StageQuestion() {
  const { currentStage } = useTrainingStore()
  const stage = STAGES.find(s => s.stage === currentStage)

  if (!stage) return null

  return (
    <Card className="bg-gradient-to-br from-primary-50 to-blue-50 border-primary-200">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
            <Target className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <CardTitle className="text-lg text-gray-800">
              第{stage.stage}阶：{stage.title}
            </CardTitle>
            <p className="text-sm text-gray-500">{stage.description}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="bg-white rounded-lg p-4 border border-gray-100">
          <p className="text-gray-700 text-lg leading-relaxed">{stage.question}</p>
        </div>
        <div className="mt-4 flex items-start gap-2 text-warning-600">
          <Lightbulb className="w-5 h-5 mt-0.5 flex-shrink-0" />
          <p className="text-sm bg-warning-50 rounded-lg p-3">{stage.hint}</p>
        </div>
      </CardContent>
    </Card>
  )
}