import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  try {
    const { profileDescription, vibe } = await request.json()

    if (!profileDescription || !vibe) {
      return NextResponse.json(
        { error: 'Missing profileDescription or vibe' },
        { status: 400 }
      )
    }

    const apiKey = process.env.ANTHROPIC_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { error: 'ANTHROPIC_API_KEY is not configured' },
        { status: 500 }
      )
    }

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: 'You are the world\'s best dating app wingman. Based on this profile description, generate 5 opening messages ranked from safest to boldest. Each message should reference something specific from their profile so it feels personalized not copy-pasted. The tone should match the selected vibe. Make them genuinely good not cringe. Format each with a number, the message, and a one-line explanation of why it works.',
        messages: [
          {
            role: 'user',
            content: `Profile description: ${profileDescription}\n\nVibe: ${vibe}`,
          },
        ],
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      return NextResponse.json(
        { error: errorData.error?.message || 'Failed to generate lines' },
        { status: response.status }
      )
    }

    const data = await response.json()
    const lines = data.content[0].text

    return NextResponse.json({ lines })
  } catch (error) {
    console.error('Generate error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
