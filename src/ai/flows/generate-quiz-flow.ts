'use server';
/**
 * @fileoverview Defines a function for generating quizzes.
 */
import type { Quiz } from '@/lib/types';
import { makeApiRequest } from './utils';

export async function generateQuiz(topic: string): Promise<Quiz> {
  const systemPrompt = `You are a quiz generator. Create a 20-question multiple-choice quiz. Language: ITALIAN. The output MUST be a single JSON object with "topic" and "questions" keys. "questions" must be an array of 20 objects, each with "question", "options" (array of 4), "correctAnswer", and "type" ("multiple-choice"). Respond ONLY with the JSON.`;

    try {
        const quiz = await makeApiRequest(systemPrompt, topic);
        if (!quiz.topic || !quiz.questions) {
            throw new Error('Invalid JSON structure for quiz.');
        }
        return quiz;
    } catch (error) {
        console.error('Error in generateQuiz:', error);
        throw new Error(error instanceof Error ? error.message : 'An unknown error occurred during quiz generation.');
    }
}
