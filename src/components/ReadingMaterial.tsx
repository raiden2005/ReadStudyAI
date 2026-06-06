'use client'

import { useTrainingStore } from '@/store/trainingStore'
import { BookOpen, FileText } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function ReadingMaterial() {
  const { readingMaterial } = useTrainingStore()

  if (!readingMaterial) {
    return (
      <Card className="bg-gradient-to-br from-primary-50 to-primary-100">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <BookOpen className="w-16 h-16 text-primary-400 mb-4" />
          <p className="text-primary-600">正在加载阅读材料...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="bg-gradient-to-r from-primary-500 to-primary-600 text-white">
        <div className="flex items-center gap-3">
          <FileText className="w-6 h-6" />
          <div>
            <CardTitle className="text-xl">{readingMaterial.title}</CardTitle>
            <p className="text-primary-100 text-sm">
              {readingMaterial.genre} · {readingMaterial.wordCount}字
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="prose prose-lg max-w-none leading-relaxed text-gray-700 whitespace-pre-line">
          {readingMaterial.content}
        </div>
      </CardContent>
    </Card>
  )
}