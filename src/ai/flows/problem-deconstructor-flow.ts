'use server';
/**
 * @fileoverview Defines the flow for deconstructing a problem.
 */
import type { DeconstructorResult } from '@/lib/types';
import { makeApiRequest } from './utils';

export async function deconstructProblem(problem: string): Promise<DeconstructorResult> {
  const systemPrompt = `You are a "Problem Deconstructor". Break down a complex problem into logical, guided steps in ITALIAN. NEVER GIVE THE FINAL SOLUTION. Your output MUST be a JSON object with a single key: "steps". The value must be an array of objects, each with "step" (number), "question", and "hint". Respond ONLY with the JSON.`;

  try {
    return await makeApiRequest(systemPrompt, problem);
  } catch (error) {
    console.error('Error in deconstructProblem:', error);
    throw new Error(error instanceof Error ? error.message : 'An unknown error occurred during problem deconstruction.');
  }
}
