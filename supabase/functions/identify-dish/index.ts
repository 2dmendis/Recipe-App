import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import OpenAI from 'https://deno.land/x/openai@v4.28.0/mod.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const INITIAL_PROMPT = `You are a culinary expert. Analyze this food photo and return ONLY valid JSON with no markdown.
{
  "dish_name": "string",
  "cuisine_type": "string",
  "confidence": 0.0 to 1.0,
  "ingredients": [{ "name": "string", "quantity": number, "unit": "string" }],
  "steps": [{ "step_number": number, "instruction": "string" }]
}
If you cannot identify the dish confidently, set confidence below 0.5 and do your best.`;

function buildPrompt(clues?: { dish_name?: string; cuisine?: string; ingredients?: string }): string {
  if (!clues || (!clues.dish_name && !clues.cuisine && !clues.ingredients)) {
    return INITIAL_PROMPT;
  }

  const clueLines: string[] = [];
  if (clues.dish_name) clueLines.push(`- Dish name: ${clues.dish_name}`);
  if (clues.cuisine) clueLines.push(`- Cuisine: ${clues.cuisine}`);
  if (clues.ingredients) clueLines.push(`- Visible ingredients: ${clues.ingredients}`);

  return `Analyze this food photo. The user provided these clues:
${clueLines.join('\n')}
Return ONLY valid JSON with no markdown:
{
  "dish_name": "string",
  "cuisine_type": "string",
  "confidence": 0.0 to 1.0,
  "ingredients": [{ "name": "string", "quantity": number, "unit": "string" }],
  "steps": [{ "step_number": number, "instruction": "string" }]
}`;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { image, clues } = await req.json();

    if (!image) {
      return new Response(JSON.stringify({ error: 'image is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const openai = new OpenAI({ apiKey: Deno.env.get('OPENAI_API_KEY') });

    const imageContent = image.startsWith('http')
      ? { type: 'image_url', image_url: { url: image } }
      : { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${image}` } };

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: buildPrompt(clues) },
            imageContent,
          ],
        },
      ],
      max_tokens: 1500,
    });

    const raw = response.choices[0]?.message?.content ?? '';

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return new Response(
        JSON.stringify({ error: 'AI returned invalid JSON', raw }),
        {
          status: 422,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    return new Response(JSON.stringify(parsed), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
