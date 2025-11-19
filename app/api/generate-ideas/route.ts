import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

export async function POST(request: NextRequest) {
  try {
    const { anthropicKey, scriptTemplate } = await request.json()

    if (!anthropicKey) {
      return NextResponse.json({ error: 'API key required' }, { status: 400 })
    }

    const anthropic = new Anthropic({
      apiKey: anthropicKey,
    })

    const prompt = `You are a viral video content strategist. Generate 3-5 viral video ideas for social media platforms (TikTok, YouTube Shorts, Instagram Reels).

For each idea, provide:
1. A catchy title
2. A powerful hook (first 3 seconds)
3. The current trend it capitalizes on
4. A complete script following this structure:
${scriptTemplate || `
HOOK (0-3s): Grab attention immediately
MAIN CONTENT (3-45s): Deliver value/entertainment
CTA (45-60s): Call to action
`}

Focus on:
- Current trending topics (2024-2025)
- Proven viral formats (storytelling, shocking facts, how-to, challenges)
- High engagement potential
- Platform-specific best practices

Return the response as a JSON array with this structure:
[
  {
    "title": "Video title",
    "hook": "Opening hook",
    "trend": "Current trend being used",
    "platform": "Best platform for this content",
    "script": "Full video script"
  }
]

Generate ideas NOW:`

    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 4096,
      messages: [{
        role: 'user',
        content: prompt
      }]
    })

    const content = message.content[0]
    let responseText = ''

    if (content.type === 'text') {
      responseText = content.text
    }

    // Extract JSON from response
    let ideasData = []
    try {
      const jsonMatch = responseText.match(/\[[\s\S]*\]/)
      if (jsonMatch) {
        ideasData = JSON.parse(jsonMatch[0])
      } else {
        // Fallback: try to parse entire response
        ideasData = JSON.parse(responseText)
      }
    } catch (parseError) {
      console.error('Parse error:', parseError)
      // Create fallback ideas from text
      ideasData = [{
        title: "Generated Video Idea",
        hook: "Check this out!",
        trend: "Current viral trends",
        platform: "TikTok",
        script: responseText
      }]
    }

    // Add metadata to each idea
    const ideas = ideasData.map((idea: any, index: number) => ({
      ...idea,
      id: `${Date.now()}-${index}`,
      generatedAt: new Date().toISOString()
    }))

    return NextResponse.json({ ideas })
  } catch (error: any) {
    console.error('Error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to generate ideas' },
      { status: 500 }
    )
  }
}
