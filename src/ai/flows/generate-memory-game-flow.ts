'use server';
/**
 * @fileoverview Defines the flow for generating a memory game.
 */
import type { MemoryGameData } from '@/lib/types';
import { makeApiRequest } from './utils';

export async function generateMemoryGame(topic: string): Promise<MemoryGameData> {
  const systemPrompt = `You are a game designer. Create 8 concise term/definition pairs for a memory game based on the user's topic. Language: ITALIAN. Output MUST be a JSON object with "topic" and "pairs" keys. "pairs" must be an array of 8 objects, each with "term" and "definition". Respond ONLY with the JSON.`;

  const userTopic = `Generate a memory game for the topic: "${topic}"`;

  try {
    return await makeApiRequest(systemPrompt, userTopic);
  } catch (error) {
    console.error('Error in generateMemoryGame:', error);
    throw new Error(error instanceof Error ? error.message : 'An unknown error occurred during memory game generation.');
  }
}
