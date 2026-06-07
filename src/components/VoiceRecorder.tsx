'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Mic, Square, Play, Pause, Trash2, CheckCircle2, Upload, Loader2 } from 'lucide-react'

interface VoiceRecorderProps {
  onTranscript?: (text: string) => void
}

export function VoiceRecorder({ onTranscript }: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null)
  const [recordingTime, setRecordingTime] = useState(0)
  const [volume, setVolume] = useState(0)
  const [isTranscribing, setIsTranscribing] = useState(false)
  const [transcriptResult, setTranscriptResult] = useState<string | null>(null)
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          sampleRate: 16000,
          channelCount: 1
        }
      })
      
      streamRef.current = stream
      const audioContext = new AudioContext()
      const source = audioContext.createMediaStreamSource(stream)
      const analyser = audioContext.createAnalyser()
      analyser.fftSize = 256
      source.connect(analyser)
      analyserRef.current = analyser

      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' })
        const url = URL.createObjectURL(audioBlob)
        setAudioBlob(audioBlob)
        setAudioUrl(url)
      }

      mediaRecorder.start(100)
      setIsRecording(true)
      setRecordingTime(0)
      audioChunksRef.current = []
      setTranscriptResult(null)
      
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1)
        
        if (analyserRef.current) {
          const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount)
          analyserRef.current.getByteFrequencyData(dataArray)
          const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length
          setVolume(average / 255)
        }
      }, 100)
    } catch (err) {
      console.error('Failed to start recording:', err)
      alert('无法访问麦克风，请检查浏览器权限设置')
    }
  }

  const stopRecording = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
    }
    
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop()
    }
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
    }
    
    setIsRecording(false)
    setVolume(0)
  }

  const transcribeAudio = async () => {
    if (!audioBlob) return
    
    setIsTranscribing(true)
    try {
      const formData = new FormData()
      formData.append('audio', audioBlob, 'recording.webm')
      
      const response = await fetch('/api/speech-to-text', {
        method: 'POST',
        body: formData
      })
      
      const data = await response.json()
      
      if (data.text && onTranscript) {
        onTranscript(data.text)
        setTranscriptResult('识别成功！文字已填入输入框。')
      } else if (data.note) {
        setTranscriptResult(data.note)
      } else if (data.error) {
        setTranscriptResult(`错误：${data.error}`)
      }
    } catch (err) {
      console.error('Transcription error:', err)
      setTranscriptResult('转写失败，请重试')
    } finally {
      setIsTranscribing(false)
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
    setAudioBlob(null)
    setIsPlaying(false)
    setTranscriptResult(null)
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

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="space-y-4">
      {!audioUrl ? (
        <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
          <Button
            variant={isRecording ? "destructive" : "default"}
            size="icon"
            onClick={isRecording ? stopRecording : startRecording}
            className="w-16 h-16"
          >
            {isRecording ? <Square className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
          </Button>
          
          <div className="flex-1 space-y-2">
            <div className="text-2xl font-mono text-gray-700">
              {formatTime(recordingTime)}
            </div>
            {isRecording && (
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="w-2 bg-primary-500 rounded-full transition-all"
                    style={{
                      height: `${10 + volume * 30}px`,
                      animationDelay: `${i * 0.1}s`
                    }}
                  />
                ))}
                <span className="ml-2 text-sm text-gray-500">正在录音...</span>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-4 p-4 bg-green-50 rounded-lg border border-green-200">
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle2 className="w-6 h-6" />
              <span className="font-medium">录音完成</span>
            </div>
            
            <div className="flex-1 flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={isPlaying ? pauseAudio : playAudio}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </Button>
              <audio ref={audioRef} className="hidden" />
              <span className="text-sm text-gray-600">{formatTime(recordingTime)}</span>
            </div>
            
            <div className="flex gap-2">
              <Button
                variant="destructive"
                size="icon"
                onClick={deleteAudio}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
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
                  识别中...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  语音转文字
                </>
              )}
            </Button>
          </div>
          
          {transcriptResult && (
            <div className={`p-4 rounded-lg text-sm ${
              transcriptResult.includes('成功') 
                ? 'bg-green-50 text-green-700' 
                : transcriptResult.includes('错误') 
                  ? 'bg-red-50 text-red-700'
                  : 'bg-blue-50 text-blue-700'
            }`}>
              {transcriptResult}
            </div>
          )}
        </div>
      )}
      
      <div className="text-sm text-gray-500">
        💡 提示：录音功能可以保存您的回答。如需要自动语音转文字，请配置 OpenAI API key。
      </div>
    </div>
  )
}
