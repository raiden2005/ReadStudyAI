import { NextRequest, NextResponse } from 'next/server'

// 语音转文字 API - 支持讯飞/OpenAI等多种服务
// 
// 配置说明：
// 1. 讯飞语音识别（推荐，国内访问快）:
//    - 在 .env 文件中添加:
//      XUNFEI_APP_ID=你的APP_ID
//      XUNFEI_API_KEY=你的API_KEY
//      XUNFEI_API_SECRET=你的API_SECRET
// 
// 2. OpenAI Whisper API:
//    - 在 .env 文件中添加:
//      OPENAI_API_KEY=你的API_KEY

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const audioFile = formData.get('audio') as File | null
    
    if (!audioFile) {
      return NextResponse.json(
        { error: 'Audio file is required' },
        { status: 400 }
      )
    }

    // 检查是否配置了讯飞API
    const xunfeiAppId = process.env.XUNFEI_APP_ID
    const xunfeiApiKey = process.env.XUNFEI_API_KEY
    const xunfeiApiSecret = process.env.XUNFEI_API_SECRET
    
    if (xunfeiAppId && xunfeiApiKey && xunfeiApiSecret) {
      return handleXunfeiTranscription(audioFile, xunfeiAppId, xunfeiApiKey, xunfeiApiSecret)
    }

    // 检查是否配置了OpenAI API
    const openaiApiKey = process.env.OPENAI_API_KEY
    if (openaiApiKey) {
      return handleOpenAITranscription(audioFile, openaiApiKey)
    }

    // 没有配置任何API，返回友好提示
    return NextResponse.json({
      text: '',
      note: '语音转写服务未配置。请在 .env 文件中配置讯飞或OpenAI的API密钥。',
      hint: '讯飞配置：XUNFEI_APP_ID, XUNFEI_API_KEY, XUNFEI_API_SECRET\nOpenAI配置：OPENAI_API_KEY'
    })
    
  } catch (error) {
    console.error('Speech-to-text error:', error)
    return NextResponse.json(
      { error: 'Failed to process audio' },
      { status: 500 }
    )
  }
}

// OpenAI Whisper API 转写
async function handleOpenAITranscription(audioFile: File, apiKey: string) {
  const formData = new FormData()
  formData.append('file', audioFile)
  formData.append('model', 'whisper-1')
  formData.append('language', 'zh')
  
  const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`
    },
    body: formData
  })
  
  if (!response.ok) {
    const errorData = await response.text()
    console.error('OpenAI API error:', errorData)
    return NextResponse.json(
      { error: 'OpenAI API调用失败，请检查API密钥' },
      { status: 500 }
    )
  }
  
  const data = await response.json()
  return NextResponse.json({ text: data.text })
}

// 讯飞语音识别API转写（需要集成讯飞SDK）
async function handleXunfeiTranscription(audioFile: File, appId: string, apiKey: string, apiSecret: string) {
  // 讯飞API需要特殊的签名和格式处理
  // 这里预留集成位置，建议使用讯飞SDK
  // 文档：https://www.xfyun.cn/doc/asr/voicedictation/API.html
  
  return NextResponse.json({
    text: '',
    note: '讯飞API集成开发中。当前可使用OpenAI Whisper API，或直接用文字输入。'
  })
}
