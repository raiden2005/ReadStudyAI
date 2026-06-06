import { PrismaClient } from '@prisma/client'
import { NextResponse } from 'next/server'

const prisma = new PrismaClient()

export async function GET() {
  try {
    const materials = await prisma.readingMaterial.findMany({
      orderBy: { createdAt: 'desc' }
    })
    return NextResponse.json(materials)
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch reading materials' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const material = await prisma.readingMaterial.create({
      data: {
        title: body.title,
        content: body.content,
        genre: body.genre,
        wordCount: body.content.length
      }
    })
    return NextResponse.json(material, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create reading material' }, { status: 500 })
  }
}