import {NextRequest, NextResponse} from 'next/server';
import {generateLearningPath} from '@/ai/flows/generate-learning-path-flow';

export async function POST(req: NextRequest) {
  try {
    const {goal} = await req.json();
    if (!goal) {
      return NextResponse.json({error: 'Learning goal is required.'}, {status: 400});
    }
    const result = await generateLearningPath(goal);
    return NextResponse.json(result);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({error: errorMessage}, {status: 500});
  }
}
