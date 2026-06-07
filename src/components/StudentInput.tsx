'use client'

import { useState, useEffect } from 'react'
import { useTrainingStore } from '@/store/trainingStore'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Send, RotateCcw, Mic, MicOff, AlertCircle, X, Mic2, Type } from 'lucide-react'
import { VoiceRecorder } from './VoiceRecorder'

type InputMode = 'text' | 'speech' | 'record'

export function StudentInput({ onSubmit }: { onSubmit: () => void }) {
  const { currentStage, responses, setResponse, nextStage, readingMaterial } = useTrainingStore()
  const [value, setValue] = useState('')
  const [isRecording, setIsRecording] = useState(false)
  const [recognition, setRecognition] = useState<any>(null)
  const [interimText, setInterimText] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [inputMode, setInputMode] = useState<InputMode>('text')

  useEffect(() => {
    const savedResponse = responses[currentStage]
    if (savedResponse) {
      setValue(savedResponse)
    } else {
      setValue('')
    }
  }, [currentStage, responses])

  useEffect(() => {
    if (typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      const recog = new SpeechRecognition()
      recog.lang = 'zh-CN'
      recog.continuous = true
      recog.interimResults = true
      
      console.log('Speech recognition initialized')

      recog.onstart = () => {
        console.log('Speech recognition started')
      }

      recog.onresult = (event: any) => {
        console.log('Speech recognition result received', event.results)
        let finalTranscript = ''
        let tempTranscript = ''
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript
          if (event.results[i].isFinal) {
            finalTranscript += transcript
          } else {
            tempTranscript += transcript
          }
        }
        
        console.log('Final:', finalTranscript, 'Interim:', tempTranscript)
        
        if (finalTranscript) {
          setValue(prev => prev + finalTranscript)
        }
        setInterimText(tempTranscript)
      }

      recog.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error)
        
        if (event.error === 'network') {
          setErrorMessage('网络连接失败，无法使用语音识别。请尝试录音功能或直接使用文字输入。')
        } else if (event.error === 'no-speech') {
          setErrorMessage('没有检测到语音，请说话。')
        } else if (event.error === 'not-allowed') {
          setErrorMessage('麦克风权限被拒绝，请在浏览器设置中允许麦克风访问。')
        } else {
          setErrorMessage(`语音识别出错: ${event.error}`)
        }
        
        setIsRecording(false)
      }

      recog.onend = () => {
        setIsRecording(false)
      }

      setRecognition(recog)
    }
  }, [])

  const toggleRecording = () => {
    setErrorMessage(null)
    
    if (!recognition) {
      setErrorMessage('您的浏览器不支持语音识别功能。请尝试录音功能或直接使用文字输入。')
      return
    }

    if (isRecording) {
      try {
        recognition.stop()
      } catch (e) {
        console.log('Recognition already stopped')
      }
      setIsRecording(false)
      setInterimText('')
    } else {
      try {
        recognition.start()
        setIsRecording(true)
      } catch (e) {
        console.error('Failed to start recognition:', e)
        setIsRecording(false)
        setErrorMessage('启动语音识别失败，请重试')
      }
    }
  }

  const handleSubmit = () => {
    if (isRecording && recognition) {
      recognition.stop()
      setIsRecording(false)
      setInterimText('')
    }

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
        {/* Mode selector */}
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
            variant={inputMode === 'speech' ? 'default' : 'ghost'}
            size="sm"
            className="flex-1"
            onClick={() => setInputMode('speech')}
          >
            <Mic className="w-4 h-4 mr-2" />
            语音识别
          </Button>
          <Button
            variant={inputMode === 'record' ? 'default' : 'ghost'}
            size="sm"
            className="flex-1"
            onClick={() => setInputMode('record')}
          >
            <Mic2 className="w-4 h-4 mr-2" />
            录音
          </Button>
        </div>

        {/* Text input */}
        {inputMode === 'text' && (
          <div className="relative">
            <textarea
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="请输入你的回答..."
              className="w-full h-40 p-4 border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        )}

        {/* Speech recognition */}
        {inputMode === 'speech' && (
          <div className="space-y-4">
            <div className="relative">
              <textarea
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="点击话筒开始语音识别..."
                className="w-full h-40 p-4 pr-16 border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              <Button
                variant={isRecording ? "destructive" : "outline"}
                size="icon"
                onClick={toggleRecording}
                className="absolute right-2 bottom-2"
                title={errorMessage ? "语音识别不可用" : "语音输入"}
              >
                {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </Button>
            </div>
            
            {errorMessage && (
              <div className="flex items-start gap-2 text-red-700 bg-red-50 px-4 py-3 rounded-lg">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <div className="flex-1">
                  <div className="text-sm">{errorMessage}</div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 -mt-1 -mr-1"
                  onClick={() => setErrorMessage(null)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            )}
            
            {isRecording && !errorMessage && (
              <div className="flex items-start gap-2 text-warning-700 bg-warning-50 px-4 py-3 rounded-lg">
                <div className="flex gap-1 mt-1">
                  <div className="w-2 h-2 bg-warning-500 rounded-full animate-pulse"></div>
                  <div className="w-2 h-2 bg-warning-500 rounded-full animate-pulse" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-warning-500 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                </div>
                <div className="flex-1">
                  <div className="text-xs font-medium mb-1">正在录音中，识别到的内容：</div>
                  <div className="text-sm">
                    {value && <span>{value}</span>}
                    {interimText && (
                      <span className="opacity-60 italic">{interimText}</span>
                    )}
                    {!value && !interimText && <span>正在识别语音，请说话...</span>}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Recording */}
        {inputMode === 'record' && (
          <div className="space-y-4">
            <VoiceRecorder onTranscript={(text) => setValue(prev => prev + text)} />
            <div className="border-t pt-4">
              <textarea
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="请输入或粘贴语音转写的内容..."
                className="w-full h-32 p-4 border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>
        )}
        
        {/* Submit buttons */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-400">
            {value.length} 字
          </span>
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setValue('')}
              disabled={!value || isRecording}
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              清空
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!value.trim()}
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
