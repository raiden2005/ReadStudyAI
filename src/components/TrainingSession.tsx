'use client'

import { useEffect, useState } from 'react'
import { useTrainingStore } from '@/store/trainingStore'
import { generateReview } from '@/lib/trainingUtils'
import { Timer } from './Timer'
import { StageProgress } from './StageProgress'
import { ReadingMaterial } from './ReadingMaterial'
import { StageQuestion } from './StageQuestion'
import { StudentInput } from './StudentInput'
import { Review } from './Review'
import { BookOpen, Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import type { ReadingMaterial as ReadingMaterialType } from '@/types'

export function TrainingSession() {
  const { 
    readingMaterial, 
    setReadingMaterial, 
    isCompleted, 
    completeTraining, 
    resetTraining,
    responses,
    timeRemaining
  } = useTrainingStore()
  
  const [isLoading, setIsLoading] = useState(false)
  const [showStart, setShowStart] = useState(true)

  useEffect(() => {
    if (timeRemaining === 0 && !isCompleted) {
      handleComplete()
    }
  }, [timeRemaining, isCompleted])

  const fetchReadingMaterial = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/reading-materials')
      const materials = await response.json()
      const randomIndex = Math.floor(Math.random() * materials.length)
      setReadingMaterial(materials[randomIndex] as ReadingMaterialType)
      
      await fetch('/api/training-sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: 'student001',
          materialId: materials[randomIndex].id
        })
      })
      
      setShowStart(false)
    } catch (error) {
      console.error('Failed to fetch reading material:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleComplete = () => {
    if (!readingMaterial) return
    const review = generateReview(readingMaterial, responses)
    completeTraining(review)
    
    fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...review,
        sessionId: 1,
        duration: 720 - timeRemaining
      })
    }).catch(console.error)
  }

  const handleRestart = () => {
    resetTraining()
    setShowStart(true)
  }

  if (showStart) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl">
          <CardContent className="text-center py-12 space-y-8">
            <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-primary-500 to-indigo-600 flex items-center justify-center">
              <BookOpen className="w-12 h-12 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-4">
                初一语文阅读专项训练
              </h1>
              <p className="text-gray-600 text-lg mb-2">
                每日12分钟 · 四阶强制递进 · 零跳步训练
              </p>
              <p className="text-gray-500">
                系统将帮助你从"表层阅读"提升到"主旨拔高"，逐步修复阅读思维短板
              </p>
            </div>
            <div className="bg-primary-50 rounded-lg p-6 text-left space-y-3">
              <h3 className="font-semibold text-primary-800">训练流程</h3>
              <div className="space-y-2 text-sm text-gray-600">
                <p>📚 一阶：收集具象细节 - 完整暴露思维习惯</p>
                <p>📦 二阶：同类细节打包归类 - 强制归纳整合</p>
                <p>🔄 三阶：具象升抽象 - 训练抽象推导能力</p>
                <p>🎯 四阶：情感与主旨拔高 - 形成答题闭环</p>
              </div>
            </div>
            <Button
              size="lg"
              onClick={fetchReadingMaterial}
              disabled={isLoading}
              className="gap-2"
            >
              <Play className="w-5 h-5" />
              {isLoading ? '加载中...' : '开始训练'}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (isCompleted) {
    return (
      <div className="min-h-screen p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <Review onRestart={handleRestart} />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">阅读训练</h1>
          <Timer />
        </div>
        
        <div className="mb-6">
          <StageProgress />
        </div>

        <div className="space-y-6">
          <ReadingMaterial />
          <StageQuestion />
          <StudentInput onSubmit={handleComplete} />
        </div>
      </div>
    </div>
  )
}