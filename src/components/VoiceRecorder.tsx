'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Mic, Square, Play, Pause, Trash2, Loader2 } from 'lucide-react'

interface VoiceRecorderProps {
  onText?: (text: string) => void
}

export function VoiceRecorder({ onText }: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [recordingTime, setRecordingTime] = useState(0)
  const [isTranscribing, setIsTranscribing] = useState(false)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true
        }
      })
      
      streamRef.current = stream
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []
      setStatusMessage(null)
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        const url = URL.createObjectURL(audioBlob)
        setAudioUrl(url)
        setAudioBlobForTranscribe(audioBlob)
      }

      mediaRecorder.start(100)
      setIsRecording(true)
      setRecordingTime(0)
      setAudioUrl(null)
      
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1)
      }, 1000)
    } catch (err) {
      console.error('Failed to start recording:', err)
      setStatusMessage('无法访问麦克风，请检查浏览器权限设置')
    }
  }

  const stopRecording = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    
    setIsRecording(false)
  }

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording()
    } else {
      startRecording()
    }
  }

  const playAudio = () => {
    if (audioRef.current && audioUrl) {
      audioRef.current.src = audioUrl
      audioRef.current.play()
      setIsPlaying(true)
    }
  }

  const pauseAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause()
      setIsPlaying(false)
    }
  }

  const deleteAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause()
    }
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl)
    }
    setAudioUrl(null)
    setStatusMessage(null)
  }

  let currentAudioBlobRef: Blob | null = null
  const setAudioBlobForTranscribe = (blob: Blob) => {
    currentAudioBlobRef = blob
  }

  const transcribeAudio = async () => {
    if (!currentAudioBlobRef) {
      setStatusMessage('请先录音')
      return
    }
    
    setIsTranscribing(true)
    setStatusMessage('正在转写...')
    
    try {
      const formData = new FormData()
      formData.append('audio', currentAudioBlobRef, 'recording.webm')
      
      const response = await fetch('/api/speech-to-text', {
        method: 'POST',
        body: formData
      })
      
      const data = await response.json()
      
      if (data.text && data.text.trim()) {
        if (onText) {
          onText(data.text)
        }
        setStatusMessage('转写成功！')
      } else if (data.note) {
        setStatusMessage(data.note)
      } else if (data.error) {
        setStatusMessage(`转写失败: ${data.error}`)
      }
    } catch (err) {
      console.error('Transcription error:', err)
      setStatusMessage('转写失败，请重试')
    } finally {
      setIsTranscribing(false)
    }
  }

  useEffect(() => {
    audioRef.current = new Audio()
    audioRef.current.onended = () => setIsPlaying(false)
    
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [])

  return (
    <div className="space-y-4">
      {statusMessage && (
        <div className={`text-center text-sm p-3 rounded-lg ${
          statusMessage.includes('成功') ? 'bg-green-50 text-green-700' :
          statusMessage.includes('失败') ? 'bg-red-50 text-red-700' :
          'bg-gray-50 text-gray-700'
        }`}>
          {statusMessage}
        </div>
      )}

      {isRecording && (
        <div className="flex flex-col items-center gap-4 p-6 bg-red-50 rounded-xl border border-red-100">
          <div className="text-center">
            <div className="text-2xl font-mono text-red-600 mb-2">{formatTime(recordingTime)}</div>
            <div className="text-sm text-gray-500">正在录音中...</div>
          </div>
          
          <div className="flex items-end gap-1 h-12">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="w-2 bg-red-500 rounded-full animate-pulse"
                style={{ animationDelay: `${i * 0.1}s` }}
              />
            ))}
          </div>
          
          <Button
            variant="destructive"
            size="icon"
            onClick={toggleRecording}
            className="w-16 h-16 rounded-full shadow-lg"
          >
            <Square className="w-8 h-8" />
          </Button>
          
          <div className="text-xs text-gray-400">点击停止录音</div>
        </div>
      )}

      {!isRecording && audioUrl && (
        <div className="space-y-4">
          <div className="flex items-center gap-4 p-4 bg-green-50 rounded-xl border border-green-100">
            <div className="flex items-center gap-2 text-green-600">
              <div className="text-sm font-medium">录音完成 ({formatTime(recordingTime)})</div>
            </div>
            
            <div className="flex-1 flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={isPlaying ? pauseAudio : playAudio}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </Button>
            </div>
            
            <Button
              variant="destructive"
              size="icon"
              onClick={deleteAudio}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="flex gap-2">
            <Button
              onClick={transcribeAudio}
              disabled={isTranscribing}
              className="flex-1"
            >
              {isTranscribing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  正在转写...
                </>
              ) : (
                <>
                  转写文字
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={deleteAudio}
            >
              重新录音
            </Button>
          </div>
        </div>
      )}

      {!isRecording && !audioUrl && (
        <div className="flex flex-col items-center gap-4 p-6 bg-gray-50 rounded-xl border border-gray-100">
          <div className="text-center">
            <div className="text-gray-500 mb-4">点击下方按钮开始录音</div>
          </div>
          
          <Button
            variant="default"
            size="icon"
            onClick={toggleRecording}
            className="w-16 h-16 rounded-full shadow-lg bg-red-500 hover:bg-red-600"
          >
            <Mic className="w-8 h-8 text-white" />
          </Button>
        </div>
      )}
    </div>
  )
}
