'use server';

import {genkit, ai} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';

// Initialize the Google AI plugin.
ai.use(googleAI());

export {ai};