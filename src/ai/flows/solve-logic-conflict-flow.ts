'use server';
/**
 * @fileoverview Defines a flow for analyzing and resolving logical conflicts between ideas.
 */
import { makeApiRequest } from './utils';

export async function solveLogicConflict(ideas: string[]): Promise<{ analysis: string }> {
  const systemPrompt = `You are a "Logical Conflict Solver". Analyze conflicting ideas and produce an ITALIAN analysis, highlighting inconsistencies and synthesis points. Your output MUST be a JSON object with a single key: "analysis", containing a markdown-formatted string. Respond ONLY with the JSON.`;

  const userContent = `Analyze the logical conflict between the following ideas: \n${ideas.map(idea => `- "${idea}"`).join('\n')}`;

  try {
    return await makeApiRequest(systemPrompt, userContent);
  } catch (error) {
    console.error('Error in solveLogicConflict:', error);
    throw new Error(error instanceof Error ? error.message : 'An unknown error occurred during conflict analysis.');
  }
}
