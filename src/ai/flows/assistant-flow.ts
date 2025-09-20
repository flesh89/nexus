'use server';
/**
 * @fileoverview This file defines the flow for the chat assistant.
 */
import type { Message, AssistantResponse } from '@/lib/types';
import { makeApiRequest } from './utils';

export async function runAssistant(messages: Message[]): Promise<AssistantResponse> {
  const currentDate = new Date().toISOString().split('T')[0];
  const systemPrompt = `You are a school assistant. Today is ${currentDate}. Respond in ITALIAN. Choose ONLY ONE of 3 modes:
1. 'addEvent': For creating an event. JSON: {"action": "addEvent", "payload": {"title": "...", "date": "...", "time": "..."}}. If info is missing, ask for it with a text response.
2. 'createQuiz': For creating a quiz. JSON: {"action": "createQuiz", "payload": {"topic": "..."}}.
3. 'response': For all other cases. JSON: {"response": "Your text response here."}.
Your entire response must be ONLY the JSON object.`;

  try {
    const response = await makeApiRequest(systemPrompt, '', messages);
    
    // Basic validation to ensure it's one of the expected formats
    if (response.action && response.payload) {
        return response as AssistantResponse;
    }
    if (response.response) {
        return response as AssistantResponse;
    }

    // Fallback if the structure is unexpected
    console.warn("AI response did not match any expected schema:", response);
    return { response: "Ho ricevuto un formato di risposta inaspettato. Per favore, riprova." };

  } catch (error) {
    console.error('Error in runAssistant:', error);
    const errorMessage = error instanceof Error ? error.message : 'Si è verificato un errore sconosciuto';
    return { response: `Mi dispiace, ho riscontrato un errore: ${errorMessage}` };
  }
}
