import { PrismaClient } from '@prisma/client'
import { NextResponse } from 'next/server'

const prisma = new PrismaClient()

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const review = await prisma.review.create({
      data: {
        sessionId: body.sessionId,
        conciseSummary: body.conciseSummary,
        standardMainIdea: body.standardMainIdea,
        standardEmotion: body.standardEmotion,
        redundantDetails: JSON.stringify(body.redundantDetails || []),
        missingMainPoints: JSON.stringify(body.missingMainPoints || []),
        insufficientElevation: JSON.stringify(body.insufficientElevation || []),
        improvementSuggestions: body.improvementSuggestions,
        nextTrainingFocus: body.nextTrainingFocus
      }
    })
    await prisma.trainingSession.update({
      where: { id: body.sessionId },
      data: { 
        endTime: new Date(),
        duration: body.duration
      }
    })
    return NextResponse.json({
      ...review,
      redundantDetails: JSON.parse(review.redundantDetails),
      missingMainPoints: JSON.parse(review.missingMainPoints),
      insufficientElevation: JSON.parse(review.insufficientElevation)
    }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create review' }, { status: 500 })
  }
}