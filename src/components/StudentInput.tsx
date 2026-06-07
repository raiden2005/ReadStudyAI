'use client'

import { useState, useEffect } from 'react'
import { useTrainingStore } from '@/store/trainingStore'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Send, RotateCcw, Mic, MicOff, AlertCircle, X, Type } from 'lucide-react'
import { VoiceRecorder } from './VoiceRecorder'

type InputMode = 'text' | 'voice'

export function StudentInput({ onSubmit }: { onSubmit: () => void }) {
  const { currentStage, responses, setResponse, nextStage, readingMaterial } = useTrainingStore()
  const [value, setValue] = useState('')
  const [inputMode, setInputMode] = useState<InputMode>('text')

  useEffect(() => {
    const savedResponse = responses[currentStage]
    if (savedResponse) {
      setValue(savedResponse)
    } else {
      setValue('')
    }
  }, [currentStage, responses])

  const handleSubmit = () => {
    if (!value.trim()) return
    
    setResponse(currentStage, value)
    
    fetch('/api/responses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: 1,
        stage: currentStage,
        response: value
      })
    }).catch(console.error)
    
    if (currentStage < 4) {
      nextStage()
    } else {
      onSubmit()
    }
  }

  if (!readingMaterial) return null

  return (
    <Card>
      <CardContent className="space-y-4">
        {/* Mode selector - simplified */}
        <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
          <Button
            variant={inputMode === 'text' ? 'default' : 'ghost'}
            size="sm"
            className="flex-1"
            onClick={() => setInputMode('text')}
          >
            <Type className="w-4 h-4 mr-2" />
            文字输入
          </Button>
          <Button
            variant={inputMode === 'voice' ? 'default' : 'ghost'}
            size="sm"
            className="flex-1"
            onClick={() => setInputMode('voice')}
          >
            <Mic className="w-4 h-4 mr-2" />
            语音输入
          </Button>
        </div>

        {/* Text input */}
        {inputMode === 'text' && (
          <div className="relative">
            <textarea
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="请输入你的回答..."
              className="w-full h-48 p-4 border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-lg"
            />
          </div>
        )}

        {/* Voice input - simplified, more like modern messaging apps */}
        {inputMode === 'voice' && (
          <div className="space-y-4">
            <VoiceRecorder onTranscript={(text) => setValue(prev => prev + text)} />
            <div className="border-t pt-4">
              <textarea
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="你可以在这里编辑语音转写的内容..."
                className="w-full h-32 p-4 border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-lg"
              />
            </div>
            <div className="text-sm text-gray-500 bg-blue-50 p-3 rounded-lg">
              💡 提示：点击红色话筒开始录音，再次点击停止。录音完成后可以手动编辑文字内容。
            </div>
          </div>
        )}
        
        {/* Submit buttons */}
        <div className="flex items-center justify-between pt-2">
          <span className="text-sm text-gray-400">
            {value.length} 字
          </span>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setValue('')}
              disabled={!value}
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              清空
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!value.trim()}
              className="min-w-[140px]"
            >
              <Send className="w-4 h-4 mr-2" />
              {currentStage < 4 ? '进入下一阶段' : '完成训练'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
