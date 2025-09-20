import {NextRequest, NextResponse} from 'next/server';
import {createSynthesis} from '@/ai/flows/create-synthesis-flow';

export async function POST(req: NextRequest) {
  try {
    const {topics} = await req.json();

    if (!topics || !Array.isArray(topics) || topics.length < 2) {
      return NextResponse.json(
        {error: 'At least two topics are required.'},
        {status: 400}
      );
    }
    const result = await createSynthesis(topics);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in create-synthesis API:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({error: errorMessage}, {status: 500});
  }
}
