import {NextRequest, NextResponse} from 'next/server';
import {continueTutorSession} from '@/ai/flows/tutor-flow';

export async function POST(req: NextRequest) {
  try {
    const {topic, history} = await req.json();
    if (!topic || !history) {
      return NextResponse.json(
        {error: 'Topic and history are required.'},
        {status: 400}
      );
    }
    const result = await continueTutorSession({topic, history});
    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in tutor/continue-session API:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({error: errorMessage}, {status: 500});
  }
}
