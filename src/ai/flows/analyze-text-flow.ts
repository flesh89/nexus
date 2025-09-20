'use server';
/**
 * @fileoverview A flow that analyzes text and suggests actions.
 */
import type { AnalysisResult } from '@/lib/types';
import { makeApiRequest } from './utils';


export async function analyzeText(text: string): Promise<AnalysisResult> {
    const systemPrompt = `You are a student assistant. Analyze user text in ITALIAN. Summarize it and suggest actions ('create_event', 'create_quiz', 'create_note'). Respond with a single JSON object: {"summary": "...", "suggested_actions": [...]}. All text must be in ITALIAN. Respond ONLY with the JSON.`;

    try {
        return await makeApiRequest(systemPrompt, text);
    } catch (error) {
        console.error('Error in analyzeText:', error);
        throw new Error(error instanceof Error ? error.message : 'An unknown error occurred during text analysis.');
    }
}
