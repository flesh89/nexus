'use server';
/**
 * @fileoverview Defines a flow for simulating a historical event.
 */
import type { HistoricalEventStep } from '@/lib/types';
import { makeApiRequest } from './utils';

export async function simulateHistoricalEvent(event: string, previousSteps: { choice: string; consequence: string }[]): Promise<HistoricalEventStep> {
  const systemPrompt = `You are a "Historical Event Simulator". Create an interactive scenario in ITALIAN. Your output MUST be a JSON object with "situation" (string describing the current scene based on user's choices) and "options" (array of 2-3 objects with "text" and "consequence"). If previous choices are empty, create the opening scene. Respond ONLY with the JSON.`;

  // Keep context window small by only sending the last step
  const lastStep = previousSteps.slice(-1);
  const userContent = `Event: "${event}". Previous Choices: ${JSON.stringify(lastStep)}`;

  try {
    return await makeApiRequest(systemPrompt, userContent);
  } catch (error) {
    console.error('Error in simulateHistoricalEvent:', error);
    throw new Error(error instanceof Error ? error.message : 'An unknown error occurred during event simulation.');
  }
}
