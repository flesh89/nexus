'use server';
/**
 * @fileoverview Defines a flow for analyzing the emotion in a text.
 */
import { makeApiRequest } from './utils';

export async function analyzeEmotion(text: string): Promise<{ analysis: string }> {
  const systemPrompt = `You are an emotion analyst. Provide a short (2-3 sentences), constructive, ITALIAN analysis of the user's mood. Output a JSON object with a single key: "analysis". Respond ONLY with the JSON.`;

  try {
    return await makeApiRequest(systemPrompt, text);
  } catch (error) {
    console.error('Error in analyzeEmotion:', error);
    throw new Error(error instanceof Error ? error.message : 'An unknown error occurred during emotion analysis.');
  }
}
