import {NextRequest, NextResponse} from 'next/server';
import {predictQuestions} from '@/ai/flows/question-predictor-flow';

export async function POST(req: NextRequest) {
  try {
    const {text} = await req.json();

    if (!text) {
      return NextResponse.json(
        {error: 'Study material text is required.'},
        {status: 400}
      );
    }
    const result = await predictQuestions(text);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in predict-questions API:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({error: errorMessage}, {status: 500});
  }
}
