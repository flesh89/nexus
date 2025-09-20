'use server';
/**
 * @fileoverview Defines the flow for generating a mind map.
 */
import { MindMapResult } from '@/lib/types';
import { makeApiRequest } from './utils';

export async function generateMindMap(topic: string): Promise<MindMapResult> {
  const systemPrompt = `You are a "Mind Map Generator". For the user's topic, create a hierarchical mind map structure. The language is ITALIAN. Your output MUST be a JSON object with "nodes" and "edges" keys.
1. 'nodes': An array of 5-7 objects. The first node must be the central concept (ID: "node-0"). Each object needs an 'id' and 'label'.
2. 'edges': An array of objects connecting the central node to the others. Each object needs an 'id', 'source', and 'target'.
Your entire response must be ONLY the JSON object.`;

  try {
    return await makeApiRequest(systemPrompt, topic);
  } catch (error) {
    console.error('Error in generateMindMap:', error);
    throw new Error(error instanceof Error ? error.message : 'An unknown error occurred during mind map generation.');
  }
}
