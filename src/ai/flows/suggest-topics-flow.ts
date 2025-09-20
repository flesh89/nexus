'use server';
/**
 * @fileoverview A flow for suggesting related topics.
 */
import type { SuggestedTopics } from '@/lib/types';
import { makeApiRequest } from './utils';

export async function suggestTopics(topic: string): Promise<SuggestedTopics> {
  const systemPrompt = `You are a topic suggestion engine. Suggest 3 related but distinct topics for study in ITALIAN. The output MUST be a JSON object with a single key: "topics", containing an array of 3 strings. Respond ONLY with the JSON.`;

  const userTopic = `Suggest related topics for: "${topic}"`;

  try {
    return await makeApiRequest(systemPrompt, userTopic);
  } catch (error) {
    console.error('Error in suggestTopics:', error);
    throw new Error(error instanceof Error ? error.message : 'An unknown error occurred during topic suggestion.');
  }
}
