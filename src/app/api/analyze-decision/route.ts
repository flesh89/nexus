import {NextRequest, NextResponse} from 'next/server';
import {analyzeDecision} from '@/ai/flows/analyze-decision-flow';

export async function POST(req: NextRequest) {
  try {
    const {scenario, choices} = await req.json();
    if (!scenario || !choices || !Array.isArray(choices) || choices.length < 2) {
      return NextResponse.json({error: 'Scenario and at least two choices are required.'}, {status: 400});
    }
    const result = await analyzeDecision(scenario, choices);
    return NextResponse.json(result);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({error: errorMessage}, {status: 500});
  }
}
