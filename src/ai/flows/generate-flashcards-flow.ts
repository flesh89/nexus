'use server';
/**
 * @fileoverview Defines a flow for generating flashcards from user notes.
 */
import { makeApiRequest } from './utils';

export async function generateFlashcards(notes: string): Promise<{ flashcards: { question: string; answer: string }[] }> {
  const systemPrompt = `You are a "Flashcard Generator". Analyze the user's text and create a set of question/answer flashcards in ITALIAN. Your output MUST be a JSON object with a single key: "flashcards". The value must be an array of objects, each with "question" and "answer" keys. Respond ONLY with the JSON.`;

  try {
    return await makeApiRequest(systemPrompt, notes);
  } catch (error) {
    console.error('Error in generateFlashcards:', error);
    throw new Error(error instanceof Error ? error.message : 'An unknown error occurred during flashcard generation.');
  }
}
