import {NextRequest, NextResponse} from 'next/server';
import {analyzeEmotion} from '@/ai/flows/analyze-emotion-flow';

export async function POST(req: NextRequest) {
  try {
    const {text} = await req.json();
    if (!text) {
      return NextResponse.json({error: 'Text is required.'}, {status: 400});
    }
    const result = await analyzeEmotion(text);
    return NextResponse.json(result);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({error: errorMessage}, {status: 500});
  }
}
