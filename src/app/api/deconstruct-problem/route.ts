import {NextRequest, NextResponse} from 'next/server';
import {deconstructProblem} from '@/ai/flows/problem-deconstructor-flow';

export async function POST(req: NextRequest) {
  try {
    const {problem} = await req.json();

    if (!problem) {
      return NextResponse.json(
        {error: 'Problem text is required.'},
        {status: 400}
      );
    }
    const result = await deconstructProblem(problem);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in deconstruct-problem API:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({error: errorMessage}, {status: 500});
  }
}

    