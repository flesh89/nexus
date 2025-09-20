'use server';
/**
 * @fileoverview Defines a function for generating a 30-question quiz for the "Avanti un Altro" game.
 */
import type { Quiz } from '@/lib/types';
import { makeApiRequest } from './utils';

export async function generateAvantiUnAltroQuiz(): Promise<Quiz> {
  const systemPrompt = `You are a quiz writer. Create a 30-question multiple-choice quiz on general knowledge in ITALIAN. Output MUST be a JSON object with "topic": "Cultura Generale" and "questions" (an array of 30 objects, each with "question", "options" array, "correctAnswer", "type"). Respond ONLY with the JSON.`;

    try {
        const quiz = await makeApiRequest(systemPrompt, 'Genera il quiz.');
        if (!quiz.topic || !quiz.questions) {
            throw new Error('Invalid JSON structure for quiz.');
        }
        return quiz;
    } catch (error) {
        console.error('Error in generateAvantiUnAltroQuiz:', error);
        throw new Error(error instanceof Error ? error.message : 'An unknown error occurred during quiz generation.');
    }
}
