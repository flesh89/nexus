'use server';
/**
 * @fileoverview Defines a flow for analyzing a decision-making scenario.
 */
import { makeApiRequest } from './utils';

export async function analyzeDecision(scenario: string, choices: string[]): Promise<{ analysis: string }> {
  const systemPrompt = `You are a decision analyst. Analyze the user's scenario and choices. Output a JSON object with one key: "analysis". The value must be a markdown formatted string in ITALIAN analyzing pros, cons, and a key reflection question. Respond ONLY with the JSON.`;

  const userContent = `Scenario: ${scenario}\nChoices:\n${choices.map(c => `- ${c}`).join('\n')}`;

  try {
    return await makeApiRequest(systemPrompt, userContent);
  } catch (error) {
    console.error('Error in analyzeDecision:', error);
    throw new Error(error instanceof Error ? error.message : 'An unknown error occurred during decision analysis.');
  }
}
