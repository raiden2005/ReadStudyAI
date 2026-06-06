import type { Review, ReadingMaterial } from '@/types'

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

export function generateReview(
  material: ReadingMaterial,
  responses: Record<number, string>
): Review {
  const stage1Response = responses[1] || ''
  const stage2Response = responses[2] || ''
  const stage3Response = responses[3] || ''
  const stage4Response = responses[4] || ''

  const reviewData: Record<string, { summary: string; mainIdea: string; emotion: string }> = {
    '我的老师': {
      summary: '本文讲述了王老师关心学生、认真教学的几件事，展现了一位和蔼可亲、负责任的老师形象。',
      mainIdea: '通过描写王老师的言行举止，表达了作者对老师的敬爱之情，体现了好老师对学生成长的重要影响。',
      emotion: '赞美、敬爱'
    },
    '春天的校园': {
      summary: '本文描绘了春天校园里生机勃勃的景象，包括花草树木和同学们的活动。',
      mainIdea: '通过对春天校园美景的描写，表达了作者对春天和校园生活的热爱之情。',
      emotion: '热爱、愉悦'
    },
    '一件难忘的事': {
      summary: '本文讲述了"我"帮助摔倒老奶奶的经历，以及这件事带给"我"的感悟。',
      mainIdea: '通过记叙帮助老奶奶的小事，告诉读者帮助别人是一件快乐的事情，倡导助人为乐的精神。',
      emotion: '温暖、自豪'
    },
    '小蚂蚁的启示': {
      summary: '本文通过观察小蚂蚁搬食物的过程，描述了蚂蚁坚持不懈、团结协作的精神。',
      mainIdea: '以小蚂蚁为例，阐述了坚持不懈、团结协作的重要性，启示人们学习蚂蚁的优秀品质。',
      emotion: '敬佩、感悟'
    },
    '妈妈的手': {
      summary: '本文描写了妈妈勤劳的双手，以及妈妈为家庭的辛勤付出。',
      mainIdea: '通过描写妈妈的手，表达了对母亲辛劳的理解和感激，体现了母爱的伟大。',
      emotion: '感激、心疼'
    },
    '夏夜': {
      summary: '本文描绘了夏天夜晚美丽宁静的景象，以及一家人乘凉的温馨场景。',
      mainIdea: '通过对夏夜美景和家庭温馨场景的描写，表达了作者对家庭的热爱和对幸福生活的珍惜。',
      emotion: '幸福、安宁'
    }
  }

  const data = reviewData[material.title] || {
    summary: material.content.substring(0, 100) + '...',
    mainIdea: '请根据文章内容提炼中心思想。',
    emotion: '请分析作者的情感。'
  }

  const redundantDetails: string[] = []
  const missingMainPoints: string[] = []
  const insufficientElevation: string[] = []

  if (stage1Response.length > 500) {
    redundantDetails.push('描述过于冗长，包含较多次要修饰细节')
  }

  if (!stage2Response.includes('一组') && !stage2Response.includes('分类')) {
    missingMainPoints.push('未对细节进行有效归类整合')
  }

  if (!stage3Response.includes('品质') && !stage3Response.includes('特征') && stage3Response.length < 20) {
    insufficientElevation.push('抽象提炼不足，未从具体行为上升到品质特征')
  }

  if (!stage4Response.includes('情感') && !stage4Response.includes('主旨') && !stage4Response.includes('道理')) {
    insufficientElevation.push('主旨拔高不足，未明确作者情感和中心思想')
  }

  let improvementSuggestions = ''
  let nextTrainingFocus = ''

  if (redundantDetails.length > 0) {
    improvementSuggestions += '1. 学会区分主次信息，剔除冗余细节，聚焦主干内容。'
    nextTrainingFocus = '重点训练概括能力，学会用简洁语言表达核心内容。'
  }

  if (missingMainPoints.length > 0) {
    if (improvementSuggestions) improvementSuggestions += ' '
    improvementSuggestions += '2. 加强归纳整合训练，学会将同类细节打包汇总。'
    nextTrainingFocus = '重点训练归类整合能力，形成"聚合概括"思维。'
  }

  if (insufficientElevation.length > 0) {
    if (improvementSuggestions) improvementSuggestions += ' '
    improvementSuggestions += '3. 多进行抽象拔高练习，从具体内容推导深层含义。'
    nextTrainingFocus = nextTrainingFocus || '重点训练抽象思维和主旨拔高能力。'
  }

  if (!improvementSuggestions) {
    improvementSuggestions = '本次训练表现良好，继续保持！'
    nextTrainingFocus = '继续巩固当前训练成果，逐步提升归纳和拔高难度。'
  }

  return {
    id: 0,
    sessionId: 0,
    conciseSummary: data.summary,
    standardMainIdea: data.mainIdea,
    standardEmotion: data.emotion,
    redundantDetails,
    missingMainPoints,
    insufficientElevation,
    improvementSuggestions,
    nextTrainingFocus,
    createdAt: new Date()
  }
}