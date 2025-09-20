import {NextRequest, NextResponse} from 'next/server';
import {runAssistant} from '@/ai/flows/assistant-flow';

export async function POST(req: NextRequest) {
  try {
    const {messages} = await req.json();

    if (!messages) {
      return NextResponse.json(
        {error: 'Messages are required.'},
        {status: 400}
      );
    }
    const result = await runAssistant(messages);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in assistant API route:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({error: `Assistant API failed: ${errorMessage}`}, {status: 500});
  }
}
