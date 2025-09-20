'use server';
/**
 * @fileoverview Defines the flow for generating a Treasure Hunt game.
 */
import type { TreasureHunt } from '@/lib/types';
import { makeApiRequest } from './utils';

export async function generateTreasureHunt(topic: string): Promise<TreasureHunt> {
  const systemPrompt = `You are an "Enigma Master". Create a 5-riddle treasure hunt. Language: ITALIAN. Your output MUST be a JSON object with "topic" and "enigmas" keys. "enigmas" must be an array of 5 objects, each with "riddle" and "answer". Respond ONLY with the JSON.`;

  try {
    return await makeApiRequest(systemPrompt, topic);
  } catch (error) {
    console.error('Error in generateTreasureHunt:', error);
    throw new Error(error instanceof Error ? error.message : 'An unknown error occurred during treasure hunt generation.');
  }
}
