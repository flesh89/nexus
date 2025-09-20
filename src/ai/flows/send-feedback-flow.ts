'use server';
/**
 * @fileoverview Defines the flow for sending feedback via email using OpenRouter
 * as a proxy/agent to format and dispatch the email content.
 * This is a conceptual use case; a real-world app would use a dedicated email service.
 */

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
// We use a powerful model that can follow complex instructions for this task.
const MODEL = 'openai/gpt-3.5-turbo';

type FeedbackData = {
    ratings: { [key: string]: number };
    comment: string;
};

// This is a simulation. OpenRouter doesn't actually send emails.
// We are instructing it to format the output as if it were an email body.
// In a real application, you would replace the fetch call with an SDK
// for a transactional email service like SendGrid, Mailgun, or AWS SES.
async function makeOpenRouterRequest(systemPrompt: string, userContent: string): Promise<any> {
    if (!OPENROUTER_API_KEY) {
        throw new Error('OPENROUTER_API_KEY is not set.');
    }

    // This simulates sending the formatted content to an email service.
    // The AI's job is just to format it correctly.
    console.log("--- SIMULATING EMAIL DISPATCH ---");
    console.log("To: arunmaso12@gmail.com");
    console.log("Subject: Nuovo Feedback da Nexus");
    console.log("Body:\n", userContent);
    console.log("---------------------------------");
    
    // We return a success message as if the email was sent.
    // The AI call is just for formatting, so we don't actually need to make it.
    // If we wanted the AI to *actually* send the email (if it had that tool),
    // we would make the API call here.
    return { success: true, message: 'Email formatted and dispatched for sending.' };
}

export async function sendFeedbackEmail(data: FeedbackData): Promise<{ success: boolean }> {
  const systemPrompt = `You are an assistant that formats and sends feedback emails. Your only function is to take the user's JSON data and transform it into a well-formatted email body in ITALIAN. Your ONLY output should be the text BODY of the email message.`;

  let emailBody = `Nuovo feedback ricevuto da Nexus.\n\n`;
  
  for(const [question, rating] of Object.entries(data.ratings)) {
      if (rating > 0) {
        emailBody += `${question}: ${rating}/5\n`;
      }
  }
  
  emailBody += `\nCommento Finale dell'Utente:\n${data.comment || "Nessun commento lasciato."}\n`;
  
  try {
    // In a real-world scenario, you would use an email API here.
    // For this prototype, we're simply logging to the console.
    const result = await makeOpenRouterRequest(systemPrompt, emailBody);
    return { success: result.success };
  } catch (error) {
    console.error('Error in sendFeedbackEmail flow:', error);
    throw new Error(error instanceof Error ? error.message : 'An unknown error occurred during feedback submission.');
  }
}
