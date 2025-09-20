'use server';
/**
 * @fileoverview A flow to generate a study plan.
 */
import type { PlanResult, GenerateStudyPlanInput } from '@/lib/types';
import { makeApiRequest } from './utils';

export async function generateStudyPlan(input: GenerateStudyPlanInput): Promise<PlanResult> {
  const { topic, timeframe } = input;
  const systemPrompt = `You are a study plan generator. Create a structured study plan. Language: ITALIAN. Output MUST be a JSON object with a single key: "plan". The value must be an array of objects, each with "day" and "task". The number of steps should be appropriate for the timeframe. Respond ONLY with the JSON.`;

  const userContent = `Topic: ${topic}, Timeframe: ${timeframe}`;

  try {
    return await makeApiRequest(systemPrompt, userContent);
  } catch (error) {
    console.error('Error in generateStudyPlan:', error);
    throw new Error(error instanceof Error ? error.message : 'An unknown error occurred during plan generation.');
  }
}
