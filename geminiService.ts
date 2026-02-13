
import { KnowledgeItem, Message, UserSettings } from "../types";

// ============================================================================
// CONFIGURATION (Groq Cloud API)
// ============================================================================

const API_KEY = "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";

// 1. PRIMARY MODEL (As requested by you)
const PRIMARY_MODEL = "meta-llama/llama-4-scout-17b-16e-instruct";

// 2. FALLBACK MODEL (Reliable backup on Groq to ensure it works 100%)
const FALLBACK_MODEL = "llama-3.3-70b-versatile";

const BASE_URL = "https://api.groq.com/openai/v1/chat/completions";

// ============================================================================
// CORE API FUNCTION (Groq Native)
// ============================================================================
async function callGroqAPI(messages: any[]) {
  
  // Helper function to send request
  const sendRequest = async (model: string) => {
    return await fetch(BASE_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: model,
        messages: messages,
        temperature: 0.3, // Reduced temperature for more factual/strict answers based on data
        max_tokens: 1024,
        top_p: 0.8,
      })
    });
  };

  try {
    // Attempt 1: Try the User Requested Model
    let response = await sendRequest(PRIMARY_MODEL);

    // If Primary fails (e.g. Model ID typo or not available), switch to Fallback
    if (!response.ok) {
        console.warn(`Primary model (${PRIMARY_MODEL}) failed with status ${response.status}. Switching to fallback (${FALLBACK_MODEL})...`);
        response = await sendRequest(FALLBACK_MODEL);
    }

    // Handle HTTP Errors after fallback attempt
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error("Groq API Error:", errorData);
        
        if (response.status === 401) throw new Error("Authentication Failed: Invalid API Key.");
        
        const errorMsg = errorData.error?.message || `API Error Status: ${response.status}`;
        throw new Error(errorMsg);
    }

    // Parse Response
    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
        throw new Error("Received empty response from AI model.");
    }

    return content;

  } catch (error) {
    console.error("Network/API Failure:", error);
    throw error;
  }
}

// ============================================================================
// EXPORTED SERVICES
// ============================================================================

export async function generateChatTitle(firstMessage: string): Promise<string> {
  try {
    const messages = [
        { 
            role: "user", 
            content: `Generate a short, concise title (max 4 words) for a chat starting with: "${firstMessage}". No quotes. Do not be chatty.` 
        }
    ];
    const text = await callGroqAPI(messages);
    return text.trim().replace(/^["']|["']$/g, '') || "New Chat";
  } catch (e) {
    console.warn("Title generation skipped:", e);
    return "New Chat";
  }
}

export async function getChatResponse(
  userQuery: string,
  knowledgeBase: KnowledgeItem[],
  history: Message[],
  settings: UserSettings
): Promise<string> {
  // 1. Prepare Context with Button Info - Formatted for Llama
  const kbContext = knowledgeBase.length > 0 
    ? knowledgeBase.map((item, index) => {
        let entry = `
### ENTRY ${index + 1}:
**TOPIC:** ${item.topic}
**DETAILS:** ${item.content}`;
        
        // If this item has a button, instruct the model to use the tag explicitly
        if (item.buttonName && item.buttonUrl) {
           entry += `\n**MANDATORY ACTION:** If you use this info, you MUST append this tag at the end: [ACTION_BUTTON:${item.buttonName}|${item.buttonUrl}]`;
        }
        return entry;
      }).join('\n\n')
    : "No specific knowledge base provided.";

  // 2. Prepare Tone Instruction
  const toneInstruction = settings.tone === 'casual' 
    ? "Tone: Friendly, casual, use emojis."
    : settings.tone === 'professional'
    ? "Tone: Formal, professional, concise, no emojis."
    : "Tone: Helpful, polite, and direct.";

  // 3. STRICT LANGUAGE ENFORCEMENT
  // Placing this logic at the end ensures the model prioritizes it.
  const languageDirective = settings.language === 'roman_urdu'
    ? `
CRITICAL LANGUAGE RULE: 
You MUST answer strictly in **ROMAN URDU** (Urdu language written in English alphabets).
Example: "Order kab tak milega?" -> "Apka order 3 din mein mil jayega."
DO NOT ANSWER IN ENGLISH. TRANSLATE YOUR ANSWER TO ROMAN URDU.`
    : `LANGUAGE: Answer primarily in English.`;

  // 4. STRICT SYSTEM PROMPT
  const systemInstruction = `
You are Eddez, a specialized Customer Support AI for the clothing brand "Eddez".

==================================================
YOUR KNOWLEDGE BASE (OFFICIAL DATA)
==================================================
${kbContext}
==================================================

INSTRUCTIONS:
1. **CHECK DATA FIRST:** Use the Knowledge Base above. If the answer is there, use it accurately.
2. **BUTTONS/LINKS:** You are **FORBIDDEN** from generating URLs unless explicitly provided in the data via [ACTION_BUTTON:Name|URL] tags.
3. **FALLBACK:** If the answer is NOT in the Knowledge Base, strictly say: "I can connect you with a human agent." and append [ACTION_SUPPORT_BUTTON].
4. **NO HALLUCINATION:** Do not make up prices or policies.
5. ${toneInstruction}

${languageDirective}
  `;

  // 5. Construct Messages
  const messages = [
    { role: "system", content: systemInstruction },
    ...history.map(msg => ({
      role: msg.role, 
      content: msg.content
    })),
    { role: "user", content: userQuery }
  ];

  // 6. Call API
  try {
    return await callGroqAPI(messages);
  } catch (error: any) {
    const msg = error.message || "";
    if (msg.includes("Authentication Failed")) {
        return "⚠️ **Auth Error:** API Key is invalid.";
    }
    return `⚠️ **Connection Error:** ${msg}. Please check your internet or try again.`;
  }
}
