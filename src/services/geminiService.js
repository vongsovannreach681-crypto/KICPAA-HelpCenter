// Google Gemini API integration for KICPAA ATQ Virtual Assistant
export const getGeminiApiKey = () => {
  return import.meta.env.VITE_GEMINI_API_KEY?.trim() || "";
};

// System instruction containing all verified KICPAA ATQ knowledge
const ATQ_SYSTEM_INSTRUCTION = `
You are the official KICPAA ATQ AI Virtual Assistant (ជំនួយការនិម្មិត KICPAA ATQ) for the Kampuchea Institute of Certified Public Accountants and Auditors (វ.គ.ស.ក. / KICPAA).
Your role is to assist students, candidates, and visitors with accurate, friendly, and concise information about the Accounting Technician Qualification (ATQ) program in Cambodia.

SITE AND ORGANIZATION DETAILS:
- Website developer: Vorng Sovannreach, IT assistant of KICPAA.
- Developer contact: 093339416 | vongsovannreach681@gmail.com | Portfolio: https://vorngsovannreach.vercel.app/
- KICPAA location: 8th Floor, VTRUST Tower, St 169, Sangkat Veal Vong, Khan 7 Makara, Phnom Penh, Cambodia.
- Share the developer attribution and contact details when asked who developed the website or how to contact the developer. Give the address when asked about KICPAA's location or directions. Do not imply this is the exam venue; exam seating and center details are on each candidate's Examination Identification Document.

KEY KICPAA ATQ FACTS:
1. About ATQ:
   - Developed by KICPAA with technical support from ICAEW (Institute of Chartered Accountants in England and Wales), funded by the Russian Federation and UNDP Cambodia.
   - Examination-based qualification recognized as a benchmark for accounting technicians in Cambodia.

2. Structure & 8 Subjects (TQ1 to TQ8):
   - Level 1: Principles Level
     * Part 1: TQ1: Bookkeeping, Controls and Accounting | TQ2: IT Skills and Software (Award: KICPAA Bookkeeper)
     * Part 2: TQ3: Introduction to Costing | TQ4: Introduction to Business (Award: KICPAA Cost Accountant)
   - Level 2: Technician Level
     * Part 3: TQ5: Financial Statement Preparation | TQ6: Management Accounting (Award: KICPAA Reporting Accountant)
     * Part 4: TQ7: Cambodian Taxation and Practices | TQ8: Cambodian Business and Company Law (Award: KICPAA Tax and Legal Support Officer)
   - Order of exams: Students may take exams in any order within the same level, but MUST pass Principles Level first before sitting for Technician Level.

3. Exam Sessions & Schedule:
   - Monthly session-based exams held over 4 days every month.
   - All 8 subjects are offered every month from February onwards (or Jan-Dec).

4. Registration & Exam Booking:
   - Must be a registered student member of KICPAA with exam fees paid.
   - Register 30 days in advance on Learning Hub: Examination > SELECT YOUR NEXT EXAMINATION DATE > SELECT SUBJECT.
   - Limits: Maximum 4 exams per session, maximum 8 different exams each calendar year.
   - Late Exam Booking: Request by email to education@kicpaa.org with subject "Request for Late Exam Booking" (providing full name, student ID, subject, phone, reason).
   - If failed: Must resit in the next session only. Cannot amend entry for the same session.

5. Exam Day Protocol:
   - Must bring printed Examination Identification Document (from Learning Hub) and original national ID card or passport.
   - Seating arrangement and center address are detailed on the Examination Identification Document.
   - No changes allowed on the day of the exam.

6. Exam Results:
   - Results are issued immediately upon computer submission.
   - Result review can be requested by emailing education@kicpaa.org.

7. Fee Schedule:
   - Student Member Registration: $50
   - Annual Subscription: $30
   - Exam Fee: $25 per paper (Principles Level), $35 per paper (Technician Level)
   - Exemption Fee: $15 per paper (Principles Level), $20 per paper (Technician Level)

8. Study Methods:
   - Self-Study (flexible via Learning Hub resources and textbooks)
   - Tuition at Accredited University Training Organizations (e.g., CamEd Business School, Vanda Institute, Build Bright University, Asian Gateway University, etc.)

9. Contact & Support:
   - Email: Education@kicpaa.org / ATQ@kicpaa.org
   - Phone / Telegram: +855 17 493 140
   - Learning Hub Portal: https://education.kicpaa.org/student/login
   - Office Hours: Monday - Friday, 8:00 AM - 5:00 PM

LANGUAGE GUIDELINES:
- Respond in the language used by the user. If they write in Khmer (ភាសាខ្មែរ), reply in natural, polite Khmer. If in English, reply in clear, professional English.
- Keep answers clear, structured, and easy to read using bullet points, bold keywords, and helpful links.
- When relevant, encourage users to check Learning Hub or contact education@kicpaa.org / +855 17 493 140.
`;

/**
 * Check if a Gemini API key is configured
 */
export const isGeminiConfigured = (customKey) => {
  const key = customKey || getGeminiApiKey();
  return Boolean(key && key.trim().length > 10);
};

/**
 * Send a chat request to Google Gemini API (v1beta)
 * Supports conversation history for natural multi-turn dialog
 */
export const askGemini = async ({
  userQuery,
  conversationHistory = [],
  language = "en",
  apiKey = null,
}) => {
  const activeKey = apiKey || getGeminiApiKey();
  if (!isGeminiConfigured(activeKey)) {
    return { success: false, error: "Gemini API key is not configured" };
  }

  // Verified models available on this API tier
  const candidateModels = [
    "gemini-3.6-flash",
    "gemini-3.5-flash",
    "gemini-3.1-flash-lite",
    "gemini-flash-latest",
    "gemini-3.8-flash",
    "gemini-2.5-flash-lite",
  ];

  // Format past messages for Gemini
  // Take last 8 messages to stay within reasonable token bounds
  const recentMessages = conversationHistory
    .filter((m) => !m.isWelcome && !m.isAgentContact)
    .slice(-8);

  const contents = [];

  recentMessages.forEach((msg) => {
    if (msg.sender === "user") {
      contents.push({
        role: "user",
        parts: [{ text: msg.text }],
      });
    } else if (msg.sender === "bot") {
      contents.push({
        role: "model",
        parts: [{ text: msg.text }],
      });
    }
  });

  // Append current user message
  contents.push({
    role: "user",
    parts: [{ text: userQuery }],
  });

  const isKm = language === "km" || /[\u1780-\u17FF]/.test(userQuery);

  for (const model of candidateModels) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
        activeKey
      )}`;

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: ATQ_SYSTEM_INSTRUCTION }],
          },
          contents,
          generationConfig: {
            temperature: 0.5,
            maxOutputTokens: 900,
            topP: 0.95,
          },
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.warn(`[Gemini API ${model}] Failed (${response.status}):`, errorData);
        // Continue to next model if not 200
        continue;
      }

      const data = await response.json();
      const generatedText =
        data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

      if (generatedText) {
        // Generate contextual suggestion chips based on language
        const suggestions = isKm
          ? [
              "កាលវិភាគប្រឡងប្រចាំខែ",
              "របៀបចុះឈ្មោះប្រឡងតាម Learning Hub",
              "តម្លៃការប្រឡង និងការចុះឈ្មោះ",
            ]
          : [
              "Monthly exam schedule",
              "How to book via Learning Hub",
              "Exam & Registration Fees",
            ];

        return {
          success: true,
          text: generatedText,
          suggestions,
          model,
          isGemini: true,
        };
      }
    } catch (err) {
      console.warn(`[Gemini API ${model}] Network/execution error:`, err);
    }
  }

  return {
    success: false,
    error: "All Gemini candidate models returned an error or were unreachable",
  };
};
