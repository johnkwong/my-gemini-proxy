// api/index.js

export const config = {
  runtime: 'edge', // 'edge' is faster and cheaper for this specific task
};

export default async function handler(req) {
  // 1. Handle CORS (So your Localhost & App can talk to this)
  // We manually set headers because we are using the 'edge' runtime
  const corsHeaders = {
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Allow-Origin': '*', 
    'Access-Control-Allow-Methods': 'GET,OPTIONS,PATCH,DELETE,POST,PUT',
    'Access-Control-Allow-Headers': 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, x-gemini-api-key, x-gemini-model'
  };

  // If this is a preflight check (browser asking "can I connect?"), say yes.
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    // 2. Read the data you sent from your React App
    // We expect the API Key and Model ID to be in the HEADERS
    const apiKey = req.headers.get('x-gemini-api-key');
    const model = req.headers.get('x-gemini-model') || 'gemini-1.5-flash';

    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'Missing API Key' }), { 
        status: 400, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      });
    }

    // 3. Forward the request to Google (from the US server)
    const googleResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: await req.text() // We pass the exact body your React app sent
      }
    );

    const data = await googleResponse.json();

    // 4. Send the answer back to your React App
    return new Response(JSON.stringify(data), {
      status: googleResponse.status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
}