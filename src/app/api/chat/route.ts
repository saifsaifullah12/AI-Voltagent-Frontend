import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { message } = await request.json();

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    console.log('Sending message to backend:', message);

    // Call the AGENT endpoint instead of workflow
    const response = await fetch('https://ai-voltagent-tools-backend.onrender.com/agents/assistant/text', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        input: message,  // Agent endpoint uses "input" not "message"
      }),
    });

    console.log('Backend response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Backend error:', errorText);
      throw new Error(`Backend responded with status: ${response.status}`);
    }

    const data = await response.json();
    console.log('Backend response data:', JSON.stringify(data, null, 2));

    // Extract text from agent response structure
    const reply = data?.data?.text || 'No response from assistant';

    return NextResponse.json({
      reply: reply,
    });

  } catch (error: any) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Failed to process message', details: error.message },
      { status: 500 }
    );
  }
}