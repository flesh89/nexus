'use server';
/**
 * @fileoverview Defines the flow for generating an analogy for a concept.
 */
import type { AnalogyResult } from '@/lib/types';
import { makeApiRequest } from './utils';

export async function generateAnalogy(concept: string): Promise<AnalogyResult> {
  const systemPrompt = `You are an analogy generator. Your output must be a JSON object with the key "analogy". The value is a simple, creative, ITALIAN analogy for the user's concept. Respond ONLY with the JSON.`;

  try {
    return await makeApiRequest(systemPrompt, concept);
  } catch (error) {
    console.error('Error in generateAnalogy:', error);
    throw new Error(error instanceof Error ? error.message : 'An unknown error occurred during analogy generation.');
  }
}
