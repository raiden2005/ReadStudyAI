import { PrismaClient } from '@prisma/client'
import { NextResponse } from 'next/server'

const prisma = new PrismaClient()

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const session = await prisma.trainingSession.create({
      data: {
        studentId: body.studentId || 'student001',
        materialId: body.materialId,
        stage: 1,
        startTime: new Date()
      }
    })
    return NextResponse.json(session, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create training session' }, { status: 500 })
  }
}