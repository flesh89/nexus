'use server';
/**
 * @fileoverview Defines a flow for analyzing the priority of notes.
 */
import type {Note} from '@/lib/types';
import { makeApiRequest } from './utils';

export async function analyzePriorities(notes: Note[]): Promise<{ analysis: string; recommendations: { noteId: string; reason: string }[] }> {
  const systemPrompt = `You are a Priority Analyst. Analyze user notes to find the 3 most urgent items. Look for keywords like "urgent", "deadline", "exam". Respond in ITALIAN. Output MUST be a JSON object with "analysis" (a brief overview) and "recommendations" (an array of 3 objects with "noteId" and "reason"). Respond ONLY with the JSON.`;

  const userContent = JSON.stringify(notes.map(n => ({ id: n.id, title: n.title, content: n.content.substring(0, 150) })));

  try {
    return await makeApiRequest(systemPrompt, userContent);
  } catch (error) {
    console.error('Error in analyzePriorities:', error);
    throw new Error(error instanceof Error ? error.message : 'An unknown error occurred during priority analysis.');
  }
}
