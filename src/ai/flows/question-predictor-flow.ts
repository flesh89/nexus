'use server';
/**
 * @fileoverview Defines the flow for predicting exam questions from study material.
 */
import type { QuestionPredictionResult } from '@/lib/types';
import { makeApiRequest } from './utils';

export async function predictQuestions(text: string): Promise<QuestionPredictionResult> {
  const systemPrompt = `You are an "Exam Question Predictor". Analyze the user's study material and generate 5-7 likely exam questions in ITALIAN. Your output MUST be a JSON object with a single key: "questions". The value must be an array of objects, each with "type" and "question". Respond ONLY with the JSON.`;

  try {
    return await makeApiRequest(systemPrompt, text);
  } catch (error) {
    console.error('Error in predictQuestions:', error);
    throw new Error(error instanceof Error ? error.message : 'An unknown error occurred during question prediction.');
  }
}
