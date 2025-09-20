import {NextRequest, NextResponse} from 'next/server';
import {generateQuiz} from '@/ai/flows/generate-quiz-flow';

export async function POST(req: NextRequest) {
  try {
    const {topic} = await req.json();
    if (!topic) {
      return NextResponse.json({error: 'Topic is required.'}, {status: 400});
    }

    const quiz = await generateQuiz(topic);
    return NextResponse.json(quiz);
  } catch (error) {
    console.error('Error in generate-quiz API:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({error: errorMessage}, {status: 500});
  }
}
