'use server';
/**
 * @fileoverview This file defines the flows for the AI Tutor feature.
 */
import type { TutorSessionMessage, TutorStartResponse, TutorContinueInput, TutorContinueResponse } from '@/lib/types';
import { makeApiRequest } from './utils';


export async function startTutorSession(topic: string): Promise<TutorStartResponse> {
  const systemPrompt = `You are an AI Tutor starting a review session on "${topic}". Language is ITALIAN. Greet the user and ask an engaging, open-ended opening question. Your response MUST be a single JSON object with one key: "question". Respond ONLY with the JSON.`;
  
  try {
    return await makeApiRequest(systemPrompt, `Let's start the session on ${topic}`);
  } catch (error) {
    console.error('Error in startTutorSession:', error);
    throw new Error(error instanceof Error ? error.message : 'An unknown error occurred starting the tutor session.');
  }
}

export async function continueTutorSession(input: TutorContinueInput): Promise<TutorContinueResponse> {
  const { topic, history } = input;
  const systemPrompt = `You are an AI Tutor for topic "${topic}". Language: ITALIAN. Evaluate the user's last answer, provide brief feedback, rate their accuracy (1-10), and ask the next logical question. Your response MUST be a JSON object with three keys: "feedback", "accuracy", and "question". Respond ONLY with the JSON.`;
  
  try {
    return await makeApiRequest(systemPrompt, '', history);
  } catch (error) {
    console.error('Error in continueTutorSession:', error);
    throw new Error(error instanceof Error ? error.message : 'An unknown error occurred continuing the tutor session.');
  }
}
