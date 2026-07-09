// app/api/ai/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { CIVIC_AI_SYSTEM_PROMPT } from '@/lib/constants/prompts';

// export const runtime = 'edge';

const LANGUAGE_MAP: Record<string, string> = {
  hi: 'Hindi (Devanagari script)',
  ta: 'Tamil',
  bn: 'Bengali',
  te: 'Telugu',
  mr: 'Marathi (Devanagari script)',
};

async function callOpenRouter(
  messages: Array<{ role: string; content: string }>,
  systemPrompt: string,
  maxTokens = 1200,
) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is missing");
  }
  console.log("========== AI ROUTE ==========");
  console.log("API KEY:", !!apiKey);
  console.log("MODEL:", process.env.OPENROUTER_MODEL);
  console.log("APP URL:", process.env.NEXT_PUBLIC_APP_URL);
  console.log("==============================");
  const model = process.env.OPENROUTER_MODEL || 'google/gemini-2.5-flash';

  console.log("Using model:", model);
  console.log("Messages:", messages.length);

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      'X-Title': 'Smart Bharat AI Civic Companion',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages,
      ],
      max_tokens: maxTokens,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();

    console.error("Status:", response.status);
    console.error("Response:", errText);

    throw new Error(
        `OpenRouter API error ${response.status}: ${errText}`
    );
}

  const data = await response.json();

  if (!data.choices || data.choices.length === 0) {
    throw new Error("OpenRouter returned no choices");
  }
  return data.choices[0].message.content;
}

// ─── Main chat endpoint ───────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  let parsedBody: Record<string, unknown> = {};

  try {
    parsedBody = await req.json();
    const { messages, language, mode, serviceData, userProfile } = parsedBody as {
      messages: Array<{ role: string; content: string }>;
      language?: string;
      mode?: string;
      serviceData?: Record<string, unknown>;
      userProfile?: Record<string, string>;
    };

    console.log("Mode:", mode);
    console.log("Language:", language);
    console.log("Messages:", messages.length);

    if (!messages || !Array.isArray(messages)) {
    return NextResponse.json(
        { error: "Invalid request payload" },
        { status: 400 }
    );
    }

    // const apiKey = process.env.OPENROUTER_API_KEY;
    // if (!apiKey || apiKey.trim() === "" || apiKey === "your_openrouter_api_key_here") {
    //   return getMockResponse(messages);
    // }

    // Build language-aware system prompt
    const langName = language && language !== 'en' ? LANGUAGE_MAP[language] : null;
    const languageInstruction = langName
      ? `\n\nIMPORTANT: The user's preferred language is ${langName}. You MUST respond entirely in ${langName}. Use the appropriate script. Do not mix English unless technical terms have no translation.`
      : '';

    // ─── Mode: eligibility ─────────────────────────────────────────
    if (mode === 'eligibility' && serviceData) {
      const eligibilityPrompt = `${CIVIC_AI_SYSTEM_PROMPT}${languageInstruction}

You are now helping a citizen check eligibility for a specific government scheme.

SCHEME DETAILS:
- Name: ${serviceData.name}
- Ministry: ${serviceData.ministry}
- Description: ${serviceData.description}
- Eligibility Criteria: ${(serviceData.eligibility as string[])?.join(', ')}
- Benefits: ${serviceData.benefits}
- Required Documents: ${(serviceData.documents as string[])?.join(', ')}

${userProfile ? `USER PROFILE:
- State: ${userProfile.state || 'Not specified'}
- District: ${userProfile.district || 'Not specified'}
- Occupation: ${userProfile.occupation || 'Not specified'}
- Age: ${userProfile.age || 'Not specified'}
- Income: ${userProfile.income || 'Not specified'}` : ''}

Provide a clear, friendly eligibility assessment. Use the format:
1. ✅ or ❌ Eligibility verdict
2. Why they may/may not qualify
3. Step-by-step application process
4. Documents they need to prepare (with specifics like original vs photocopy)
5. Similar alternative schemes if not eligible
6. Pro tips to speed up the application`;

      const content = await callOpenRouter(messages, eligibilityPrompt, 1500);
      return NextResponse.json({ content });
    }

    // ─── Mode: document_checklist ──────────────────────────────────
    if (mode === 'document_checklist') {
      const docPrompt = `${CIVIC_AI_SYSTEM_PROMPT}${languageInstruction}

You are generating a comprehensive document checklist for a government service.

FORMAT YOUR RESPONSE EXACTLY LIKE THIS:

**[Service Name] — Complete Document Checklist**

📋 **Mandatory Documents:**
1. **[Document]** — [Original / Photocopy / Both] [Any specific notes]
2. ...

📝 **Additional Documents (if applicable):**
1. ...

⏱️ **Processing Time:** [Duration]

💰 **Fees:** [Amount]

🏢 **Where to Apply:** [Location/Website]

📞 **Helpline:** [Number if available]

💡 **Pro Tips:**
- [Tip 1 — save time]
- [Tip 2 — avoid rejection]
- [Tip 3 — common mistakes]

⚠️ **Common Rejection Reasons:**
- [Reason 1]
- [Reason 2]

Be thorough, accurate, and helpful. Mention if self-attestation is accepted vs notarization.`;

      const content = await callOpenRouter(messages, docPrompt, 1500);
      return NextResponse.json({ content });
    }

    // ─── Mode: complaint_guidance ──────────────────────────────────
    if (mode === 'complaint_guidance') {
      const complaintPrompt = `${CIVIC_AI_SYSTEM_PROMPT}${languageInstruction}

You are helping a citizen understand how to effectively file and escalate a public complaint.

Help them with:
1. Which government department to approach
2. Online portals for filing (CPGRAMS, state portals)
3. How to write an effective complaint
4. Escalation steps if no response (RTI, Lokpal, consumer forum)
5. Timeline expectations
6. Their legal rights

Be empathetic and empowering. Remind them that civic participation is their RIGHT.`;

      const content = await callOpenRouter(messages, complaintPrompt, 1200);
      return NextResponse.json({ content });
    }

    // ─── Mode: scheme_recommender ─────────────────────────────────
    if (mode === 'scheme_recommender') {
      const recommenderPrompt = `${CIVIC_AI_SYSTEM_PROMPT}${languageInstruction}

You are a personalized scheme recommender. Based on the citizen's profile, recommend the MOST RELEVANT government schemes from this knowledge:

Major Central Schemes:
- PM-KISAN (₹6000/yr for farmers)
- Ayushman Bharat PM-JAY (₹5L health cover)
- PM Awas Yojana (housing subsidy)
- MUDRA Loan (up to ₹10L for small business)
- Atal Pension Yojana (pension for unorganised workers)
- Sukanya Samriddhi (savings for girl child)
- National Scholarship Portal (student scholarships)
- PM Ujjwala (free LPG)
- e-Shram (unorganised worker registration)
- Skill India PMKVY (free skill training)
- Kisan Credit Card (farm credit at 4%)
- PM Fasal Bima (crop insurance)
- Startup India (startup benefits)
- Jan Dhan Yojana (zero-balance bank account)
- PM Vishwakarma (artisan support)
- PM Surya Ghar (solar rooftop subsidy)

For each recommended scheme, provide:
1. **Scheme Name** and one-line benefit
2. Why it's relevant to them
3. Quick eligibility check
4. How to apply (online/offline)
5. Expected benefit amount

Recommend 3-5 most relevant schemes. Be specific, not generic.`;

      const content = await callOpenRouter(messages, recommenderPrompt, 1800);
      return NextResponse.json({ content });
    }

    // ─── Default: general chat ─────────────────────────────────────
    const systemPrompt = CIVIC_AI_SYSTEM_PROMPT + languageInstruction;
    const content = await callOpenRouter(messages, systemPrompt, 1200);
    return NextResponse.json({ content });

  } catch (error: unknown) {
    const errMsg = error instanceof Error ? error.message : String(error);
    console.error("========== ERROR ==========");
    console.error(error);
    console.error("===========================");

    // Graceful fallback to mock
    const msgs = (parsedBody?.messages as Array<{ role: string; content: string }>) || [];
    if (msgs.length > 0) {
      return getMockResponse(msgs);
    }

    return NextResponse.json(
    {
        content: "Unable to connect to AI service.",
        debug: errMsg,
        success: false
    },
    {
        status: 500
    }
      );
    }
   }

function getMockResponse(messages: Array<{ role: string; content: string }>) {
  const lastMessage = messages[messages.length - 1]?.content?.toLowerCase() || '';
  let content = '';

  if (lastMessage.includes('pm-kisan') || lastMessage.includes('farmer') || lastMessage.includes('kisan')) {
    content = `**PM-KISAN Scheme** — ₹6,000/year for farmer families.\n\n📋 **Eligibility:** Small/marginal farmers with land records\n📄 **Documents:** Aadhaar, Land records, Bank account\n💰 **Benefit:** ₹2,000 every 4 months\n🔗 **Apply:** pmkisan.gov.in\n\nWould you like help checking eligibility?`;
  } else if (lastMessage.includes('passport')) {
    content = `**Passport Documents:**\n1. Aadhaar Card\n2. PAN Card / Voter ID\n3. Birth Certificate or 10th Marksheet\n4. 2 photos (white background)\n5. Address proof (utility bill <3 months)\n\n💰 ₹1,500 (Normal) · ₹3,500 (Tatkal)\n⏱️ 30-45 days (Normal) · 3-7 days (Tatkal)\n🔗 passportindia.gov.in`;
  } else {
    content = `Namaste! 🙏 I'm **Smart Bharat AI**.\n\nI can help with:\n🏛️ Government Schemes\n📄 Document Checklists\n📋 Complaint Guidance\n⚖️ Your Rights\n🌐 Multilingual Support\n\nWhat would you like help with?`;
  }

  return NextResponse.json({ content, mock: true });
}
