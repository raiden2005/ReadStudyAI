'use client'

import { useEffect } from 'react'
import { useTrainingStore } from '@/store/trainingStore'
import { formatTime } from '@/lib/trainingUtils'
import { Clock } from 'lucide-react'

export function Timer() {
  const { timeRemaining, setTimeRemaining, isCompleted } = useTrainingStore()

  useEffect(() => {
    if (isCompleted || timeRemaining <= 0) return

    const timer = setInterval(() => {
      setTimeRemaining((prev) => Math.max(0, prev - 1))
    }, 1000)

    return () => clearInterval(timer)
  }, [timeRemaining, setTimeRemaining, isCompleted])

  const isWarning = timeRemaining < 180
  const isDanger = timeRemaining < 60

  return (
    <div className={`flex items-center gap-2 px-4 py-2 rounded-full ${
      isDanger ? 'bg-danger-100 text-danger-600' :
      isWarning ? 'bg-warning-100 text-warning-600' :
      'bg-primary-100 text-primary-600'
    }`}>
      <Clock className="w-4 h-4" />
      <span className="font-mono text-lg font-semibold">{formatTime(timeRemaining)}</span>
    </div>
  )
}