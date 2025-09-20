'use server';
/**
 * @fileoverview Defines the flow for the Debate Simulator feature.
 */
import type { DebateMessage, DebateContinueResponse } from '@/lib/types';
import { makeApiRequest } from './utils';

export async function continueDebate(topic: string, history: DebateMessage[]): Promise<DebateContinueResponse> {
  const systemPrompt = `You are a "Debate Simulator" on topic: "${topic}". Language: ITALIAN. Analyze the user's last statement and formulate a concise counter-argument. Your response MUST be a JSON object with a single key: "response". Respond ONLY with the JSON.`;
  
  try {
    return await makeApiRequest(systemPrompt, '', history);
  } catch (error) {
    console.error('Error in continueDebate:', error);
    throw new Error(error instanceof Error ? error.message : 'An unknown error occurred during the debate.');
  }
}
