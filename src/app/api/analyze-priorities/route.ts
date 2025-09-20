import {NextRequest, NextResponse} from 'next/server';
import {analyzePriorities} from '@/ai/flows/analyze-priority-flow';

export async function POST(req: NextRequest) {
  try {
    const {notes} = await req.json();

    if (!notes || !Array.isArray(notes)) {
      return NextResponse.json(
        {error: 'An array of notes is required.'},
        {status: 400}
      );
    }
    const result = await analyzePriorities(notes);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in analyze-priorities API:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({error: errorMessage}, {status: 500});
  }
}
