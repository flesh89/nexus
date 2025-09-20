import {NextRequest, NextResponse} from 'next/server';
import {generateAnalogy} from '@/ai/flows/analogy-generator-flow';

export async function POST(req: NextRequest) {
  try {
    const {concept} = await req.json();

    if (!concept) {
      return NextResponse.json(
        {error: 'Concept text is required.'},
        {status: 400}
      );
    }
    const result = await generateAnalogy(concept);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in generate-analogy API:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({error: errorMessage}, {status: 500});
  }
}
