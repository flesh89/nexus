import {NextRequest, NextResponse} from 'next/server';
import {solveLogicConflict} from '@/ai/flows/solve-logic-conflict-flow';

export async function POST(req: NextRequest) {
  try {
    const {ideas} = await req.json();
    if (!ideas || !Array.isArray(ideas) || ideas.length < 2) {
      return NextResponse.json({error: 'At least two ideas are required.'}, {status: 400});
    }
    const result = await solveLogicConflict(ideas);
    return NextResponse.json(result);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({error: errorMessage}, {status: 500});
  }
}
