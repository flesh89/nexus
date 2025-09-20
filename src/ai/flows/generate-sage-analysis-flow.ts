'use server';
/**
 * @fileoverview Defines the flow for "The Sage" feature.
 */
import type { SageAnalysis } from '@/lib/types';
import { makeApiRequest } from './utils';

export async function getSageAnalysis(topic: string): Promise<SageAnalysis> {
  const systemPrompt = `You are "The Sage". Provide a deep, reflective, 2-3 paragraph perspective on the user's topic in ITALIAN, exploring its deeper implications. Your output MUST be a JSON object with a single key: "analysis". Respond ONLY with the JSON.`;

  try {
    return await makeApiRequest(systemPrompt, topic);
  } catch (error) {
    console.error('Error in getSageAnalysis:', error);
    throw new Error(error instanceof Error ? error.message : 'An unknown error occurred during sage analysis generation.');
  }
}
