import {NextRequest, NextResponse} from 'next/server';
import {generateAvantiUnAltroQuiz} from '@/ai/flows/generate-avanti-un-altro-flow';

export async function POST(req: NextRequest) {
  try {
    const quiz = await generateAvantiUnAltroQuiz();
    return NextResponse.json(quiz);
  } catch (error) {
    console.error('Error in generate-avanti-un-altro API:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({error: errorMessage}, {status: 500});
  }
}
