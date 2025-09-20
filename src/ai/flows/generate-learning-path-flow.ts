'use server';
/**
 * @fileoverview Defines the flow for generating a structured learning path.
 */
import type { LearningPath } from '@/lib/types';
import { makeApiRequest } from './utils';

export async function generateLearningPath(goal: string): Promise<LearningPath> {
  const systemPrompt = `You are a "Learning Architect". Break down the user's goal into 3-5 logical modules. For each module, suggest 2-3 specific tools ('mind-map', 'flashcards', 'quiz', 'debate') with exact prompts. Language is ITALIAN. Output MUST be a JSON object with "goal" and "modules" keys. Respond ONLY with the JSON.`;

  try {
    return await makeApiRequest(systemPrompt, goal);
  } catch (error) {
    console.error('Error in generateLearningPath:', error);
    throw new Error(error instanceof Error ? error.message : 'An unknown error occurred during learning path generation.');
  }
}
