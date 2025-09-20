'use server';

import type { Message } from '@/lib/types';

const API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const API_KEY = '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';


// Using a verified, free, and available model. This is our last resort.
const MODEL = 'google/gemma-2-9b-it';

export async function makeApiRequest(
    systemPrompt: string, 
    userContent: string,
    history: Message[] | { role: 'user' | 'ai' | 'tutor', text: string }[] = []
): Promise<any> {
    if (!API_KEY) {
        throw new Error('API key is not set.');
    }
    
    // Aggressively truncate history to the last 4 messages to minimize token count.
    const formattedHistory = history.slice(-4).map(h => {
        if ('content' in h) { // Handles standard Message format
            return { role: h.role === 'assistant' ? 'assistant' : 'user', content: h.content };
        }
        // Handles other formats like TutorSessionMessage
        return { role: h.role === 'ai' || h.role === 'tutor' ? 'assistant' : 'user', content: h.text };
    });

    const messages = [
        { role: 'system', content: systemPrompt },
        ...formattedHistory,
        ...(userContent ? [{ role: 'user', content: userContent }] : [])
    ].filter(m => m.content && m.content.trim() !== ''); // Ensure no empty messages are sent
    
    const body = {
        model: MODEL,
        messages: messages,
        response_format: { type: 'json_object' },
    };

    const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${API_KEY}`,
            'HTTP-Referer': 'https://nexus.vercel.app', 
            'X-Title': 'Nexus',
        },
        body: JSON.stringify(body),
    });

    if (!response.ok) {
        const errorText = await response.text();
        console.error(`API error: ${response.status} ${errorText}`);
        throw new Error(`API request failed with status ${response.status}: ${errorText}`);
    }

    const data = await response.json();
    try {
        if (!data.choices || !data.choices[0] || !data.choices[0].message || !data.choices[0].message.content) {
            throw new Error("Invalid response structure from AI.");
        }
        // Attempt to parse the content, which might be a stringified JSON
        const content = data.choices[0].message.content;
        return JSON.parse(content);
    } catch (e) {
        console.error("Failed to parse JSON from AI response:", data?.choices?.[0]?.message?.content);
        throw new Error("Invalid JSON format received from AI.");
    }
}
