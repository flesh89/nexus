import {NextRequest, NextResponse} from 'next/server';
import {generateFlashcards} from '@/ai/flows/generate-flashcards-flow';

export async function POST(req: NextRequest) {
  try {
    const {notes} = await req.json();
    if (!notes) {
      return NextResponse.json({error: 'Notes are required.'}, {status: 400});
    }
    const result = await generateFlashcards(notes);
    return NextResponse.json(result);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return NextResponse.json({error: errorMessage}, {status: 500});
  }
}
