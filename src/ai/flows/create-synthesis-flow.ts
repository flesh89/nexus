'use server';
/**
 * @fileoverview Defines the flow for synthesizing concepts.
 */
import type { SynthesisResult } from '@/lib/types';
import { makeApiRequest } from './utils';

export async function createSynthesis(topics: string[]): Promise<SynthesisResult> {
  const systemPrompt = `You are a "Conceptual Synthesizer". Take the user's topics and generate a creative analysis bridging them. Your language is ITALIAN. Your output MUST be a JSON object with a single key: "synthesis". The value should be a short essay exploring the hidden connections. Respond ONLY with the JSON.`;

  const userContent = `Synthesize the following topics: ${topics.map(t => `"${t}"`).join(', ')}`;

  try {
    return await makeApiRequest(systemPrompt, userContent);
  } catch (error) {
    console.error('Error in createSynthesis:', error);
    throw new Error(error instanceof Error ? error.message : 'An unknown error occurred during synthesis generation.');
  }
}
