import {NextRequest, NextResponse} from 'next/server';
import {sendFeedbackEmail} from '@/ai/flows/send-feedback-flow';

export async function POST(req: NextRequest) {
  try {
    const {ratings, comment} = await req.json();

    if (!ratings || typeof ratings !== 'object') {
      return NextResponse.json(
        {error: 'Ratings are required.'},
        {status: 400}
      );
    }
    
    const result = await sendFeedbackEmail({ ratings, comment });
    
    if (result.success) {
        return NextResponse.json({message: 'Feedback sent successfully.'});
    } else {
        throw new Error('Failed to send feedback email.');
    }

  } catch (error) {
    console.error('Error in send-feedback API:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({error: errorMessage}, {status: 500});
  }
}
