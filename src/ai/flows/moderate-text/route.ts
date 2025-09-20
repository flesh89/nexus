'use server';

import {NextRequest, NextResponse} from 'next/server';
import { makeApiRequest } from '../utils';

export async function POST(req: NextRequest) {
  try {
    const {text} = await req.json();
    const systemPrompt = `You are a content moderator. Analyze text for inappropriateness (harassment, hate speech, etc.). Respond with a single JSON object: {"isInappropriate": boolean}. Respond ONLY with the JSON.`;

    const result = await makeApiRequest(systemPrompt, text);
    return NextResponse.json(result);

  } catch (error) {
    console.error('Error in moderate-text API:', error);
    // If any other error occurs, we default to not blocking the message.
    return NextResponse.json({ isInappropriate: false });
  }
}
