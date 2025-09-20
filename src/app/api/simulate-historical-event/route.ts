import {NextRequest, NextResponse} from 'next/server';
import {simulateHistoricalEvent} from '@/ai/flows/historical-event-simulator-flow';

export async function POST(req: NextRequest) {
  try {
    const {event, previousSteps} = await req.json();
    if (!event || previousSteps === undefined) {
      return NextResponse.json({error: 'Event and previousSteps are required.'}, {status: 400});
    }
    const result = await simulateHistoricalEvent(event, previousSteps);
    return NextResponse.json(result);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({error: errorMessage}, {status: 500});
  }
}
