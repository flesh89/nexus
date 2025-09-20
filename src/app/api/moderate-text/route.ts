import {NextRequest, NextResponse} from 'next/server';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const MODEL = 'nvidia/nemotron-nano-9b-v2';

export async function POST(req: NextRequest) {
  try {
    const {text} = await req.json();

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          {
            role: 'system',
            content: `Sei un moderatore di contenuti. Analizza il testo dell'utente per determinare se è inappropriato. Il contenuto inappropriato include molestie, incitamento all'odio, spam o materiale sessualmente esplicito.
Rispondi con un singolo oggetto JSON con una chiave: "isInappropriate". Il valore deve essere un booleano (true o false).

Testo Utente di Esempio: "Ottima discussione, grazie per l'aiuto!"
Tua Risposta: {"isInappropriate": false}

Testo Utente di Esempio: "Ti odio, sei stupido."
Tua Risposta: {"isInappropriate": true}
`
          },
          {role: 'user', content: text},
        ],
        response_format: {type: 'json_object'},
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      // If the moderation service fails, we default to not blocking the message.
      console.error(`Moderation API error: ${response.status} ${errorText}`);
      return NextResponse.json({ isInappropriate: false });
    }

    const data = await response.json();
    return NextResponse.json(JSON.parse(data.choices[0].message.content));
  } catch (error) {
    console.error('Error in moderate-text API:', error);
    // If any other error occurs, we default to not blocking the message.
    return NextResponse.json({ isInappropriate: false });
  }
}
