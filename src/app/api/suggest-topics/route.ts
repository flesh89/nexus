import {NextRequest, NextResponse} from 'next/server';
import {suggestTopics} from '@/ai/flows/suggest-topics-flow';

export async function POST(req: NextRequest) {
  try {
    const {topic} = await req.json();

    if (!topic) {
      return NextResponse.json(
        {error: 'Topic is required.'},
        {status: 400}
      );
    }
    const result = await suggestTopics(topic);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error in suggest-topics API:', error);
    const errorMessage =
      error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({error: errorMessage}, {status: 500});
  }
}
