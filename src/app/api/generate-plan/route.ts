import {NextRequest, NextResponse} from 'next/server';
import {generateStudyPlan} from '@/ai/flows/generate-plan-flow';
import {GenerateStudyPlanInput} from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const body: GenerateStudyPlanInput = await req.json();
    const {topic, timeframe} = body;

    if (!topic || !timeframe) {
      return NextResponse.json(
        {error: 'Topic and timeframe are required.'},
        {status: 400}
      );
    }

    const result = await generateStudyPlan({topic, timeframe});

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in generate-plan API:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({error: errorMessage}, {status: 500});
  }
}
