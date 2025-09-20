'use server';
/**
 * @fileoverview Defines a flow for generating a historical dialogue.
 */
import { makeApiRequest } from '@/ai/flows/utils';

export async function generateHistoricalDialogue(person1: string, person2: string, topic: string): Promise<{ dialogue: string }> {
  const systemPrompt = `You are a "Historical Dialogue Generator". Create a short, plausible dialogue in ITALIAN between the two historical figures provided, discussing the given topic. Your output must be a JSON object with a single key: "dialogue". The dialogue should be formatted with the character's name followed by their line. Respond ONLY with the JSON.`;

  const userContent = `Person 1: ${person1}\nPerson 2: ${person2}\nTopic: ${topic}`;

  try {
    return await makeApiRequest(systemPrompt, userContent);
  } catch (error) {
    console.error('Error in generateHistoricalDialogue:', error);
    throw new Error(error instanceof Error ? error.message : 'An unknown error occurred during dialogue generation.');
  }
}
