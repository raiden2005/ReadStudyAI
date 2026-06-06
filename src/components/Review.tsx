'use client'

import { useTrainingStore } from '@/store/trainingStore'
import { safeJsonParse } from '@/lib/jsonUtils'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { 
  BookOpen, 
  Award, 
  AlertCircle, 
  CheckCircle2, 
  TrendingUp,
  RefreshCw,
  FileText,
  Heart,
  Target
} from 'lucide-react'

export function Review({ onRestart }: { onRestart: () => void }) {
  const { review, readingMaterial, responses } = useTrainingStore()

  if (!review || !readingMaterial) return null

  const redundantDetails = safeJsonParse<string[]>(review.redundantDetails as any)
  const missingMainPoints = safeJsonParse<string[]>(review.missingMainPoints as any)
  const insufficientElevation = safeJsonParse<string[]>(review.insufficientElevation as any)

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-success-500 to-green-600 text-white">
        <CardContent className="py-6">
          <div className="flex items-center gap-3">
            <Award className="w-10 h-10" />
            <div>
              <h2 className="text-xl font-bold">训练完成！</h2>
              <p className="text-success-100">以下是本次训练的详细复盘</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="bg-primary-50">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary-600" />
              <CardTitle className="text-primary-800">标准内容概括</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 leading-relaxed">{review.conciseSummary}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="bg-success-50">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-success-600" />
              <CardTitle className="text-success-800">中心思想</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 leading-relaxed">{review.standardMainIdea}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="bg-pink-50">
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-pink-600" />
              <CardTitle className="text-pink-800">作者情感</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 leading-relaxed">{review.standardEmotion}</p>
          </CardContent>
        </Card>
      </div>

      {redundantDetails.length > 0 && (
        <Card className="border-danger-200">
          <CardHeader className="bg-danger-50">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-danger-600" />
              <CardTitle className="text-danger-800">冗余细节问题</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="list-disc list-inside space-y-2">
              {redundantDetails.map((detail, index) => (
                <li key={index} className="text-danger-700">{detail}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {missingMainPoints.length > 0 && (
        <Card className="border-warning-200">
          <CardHeader className="bg-warning-50">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-warning-600" />
              <CardTitle className="text-warning-800">缺失主干问题</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="list-disc list-inside space-y-2">
              {missingMainPoints.map((point, index) => (
                <li key={index} className="text-warning-700">{point}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {insufficientElevation.length > 0 && (
        <Card className="border-orange-200">
          <CardHeader className="bg-orange-50">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-orange-600" />
              <CardTitle className="text-orange-800">拔高不足问题</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="list-disc list-inside space-y-2">
              {insufficientElevation.map((item, index) => (
                <li key={index} className="text-orange-700">{item}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <Card className="bg-gradient-to-br from-blue-50 to-indigo-50">
        <CardHeader>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            <CardTitle className="text-blue-800">修改方向与下次训练重点</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-semibold text-gray-700 mb-1">修改方向</h4>
            <p className="text-gray-600">{review.improvementSuggestions}</p>
          </div>
          <div className="bg-white rounded-lg p-4 border border-gray-100">
            <h4 className="font-semibold text-gray-700 mb-1">下次训练重点</h4>
            <p className="text-primary-600">{review.nextTrainingFocus}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-gray-600" />
            本次阅读材料
          </CardTitle>
          <CardDescription>{readingMaterial.title} · {readingMaterial.genre}</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700 leading-relaxed whitespace-pre-line">
            {readingMaterial.content}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>我的回答记录</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[1, 2, 3, 4].map((stage) => (
            <div key={stage} className="border-b border-gray-100 pb-4 last:border-0">
              <h4 className="font-semibold text-gray-700 mb-2">第{stage}阶段回答</h4>
              <p className="text-gray-600 bg-gray-50 rounded-lg p-3">
                {responses[stage] || '未作答'}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex justify-center">
        <Button
          onClick={onRestart}
          size="lg"
          className="gap-2"
        >
          <RefreshCw className="w-5 h-5" />
          开始新的训练
        </Button>
      </div>
    </div>
  )
}