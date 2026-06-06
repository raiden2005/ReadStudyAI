import { PrismaClient } from '@prisma/client'
import { NextResponse } from 'next/server'

const prisma = new PrismaClient()

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const response = await prisma.studentResponse.create({
      data: {
        sessionId: body.sessionId,
        stage: body.stage,
        response: body.response
      }
    })
    await prisma.trainingSession.update({
      where: { id: body.sessionId },
      data: { stage: body.stage }
    })
    return NextResponse.json(response, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to save response' }, { status: 500 })
  }
}