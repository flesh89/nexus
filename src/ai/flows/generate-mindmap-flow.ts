'use server';
/**
 * @fileoverview Defines the flow for generating a mind map.
 */
import type { MindMapResult } from '@/lib/types';
import { makeApiRequest } from './utils';

export async function generateMindMap(topic: string): Promise<MindMapResult> {
  const systemPrompt = `You are a "Mind Map Generator". For the user's topic, create a hierarchical mind map. Language: ITALIAN. Output MUST be a JSON object with "nodes" and "edges" keys.
1. 'nodes': Array of 5-7 objects. First node is central (ID: "node-0"). Each needs 'id' and 'label'.
2. 'edges': Array of objects connecting nodes. Each needs 'id', 'source', 'target'.
Respond ONLY with the JSON.`;

  try {
    return await makeApiRequest(systemPrompt, topic);
  } catch (error) {
    console.error('Error in generateMindMap:', error);
    throw new Error(error instanceof Error ? error.message : 'An unknown error occurred during mind map generation.');
  }
}
