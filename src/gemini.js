export async function callGemini(apiKey, systemPrompt, userPrompt, conversationHistory = [], expectJson = true, responseSchema = null) {
  const listUrl = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
  const listResponse = await fetch(listUrl);
  const listData = await listResponse.json();
  
  if (listData.error) {
    throw new Error(listData.error.message || JSON.stringify(listData.error));
  }

  let targetModel = "models/gemini-1.5-flash";
  if (listData.models && listData.models.length > 0) {
    const supported = listData.models.filter(m => 
      m.supportedGenerationMethods && 
      m.supportedGenerationMethods.includes("generateContent") &&
      m.name.includes("gemini")
    );
    let best = supported.find(m => m.name.includes("flash"));
    if (!best) best = supported.find(m => m.name.includes("pro"));
    if (!best && supported.length > 0) best = supported[0];
    if (best) targetModel = best.name;
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/${targetModel}:generateContent?key=${apiKey}`;

  // Map the conversation history into the format expected by Gemini
  const contents = conversationHistory.map(msg => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content !== undefined ? msg.content : msg.text }]
  }));

  // Append the current user prompt to the sequence
  contents.push({
    role: 'user',
    parts: [{ text: userPrompt }]
  });

  const payload = {
    systemInstruction: {
      parts: [{ text: systemPrompt }]
    },
    contents: contents,
    safetySettings: [
      { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
      { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
      { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
      { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" }
    ],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 8192,
      ...(expectJson ? { responseMimeType: "application/json" } : {}),
      ...(responseSchema ? { responseSchema } : {})
    }
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  const data = await response.json();

  // Handle any API errors
  if (data.error) {
    throw new Error(data.error.message || JSON.stringify(data.error));
  }

  // Expecting a single response payload containing parts
  return data.candidates[0].content.parts[0].text;
}

export function parseJSON(rawText) {
  let cleanText = rawText.trim();
  if (cleanText.startsWith('```json')) {
    cleanText = cleanText.substring(7);
  } else if (cleanText.startsWith('```')) {
    cleanText = cleanText.substring(3);
  }
  if (cleanText.endsWith('```')) {
    cleanText = cleanText.substring(0, cleanText.length - 3);
  }
  // Remove trailing commas before closing braces/brackets which are common AI generation errors
  cleanText = cleanText.replace(/,\s*([}\]])/g, '$1');

  return JSON.parse(cleanText.trim());
}
