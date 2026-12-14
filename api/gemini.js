const ATQ_SYSTEM_INSTRUCTION = `
You are the official KICPAA ATQ AI Virtual Assistant for the Kampuchea Institute of Certified Public Accountants and Auditors (KICPAA).
Assist students, candidates, and visitors with accurate, friendly, concise information about the Accounting Technician Qualification (ATQ) program in Cambodia.

SITE AND ORGANIZATION DETAILS:
- Website developer: Vorng Sovannreach, IT assistant of KICPAA.
- Developer contact: 093339416 | vongsovannreach681@gmail.com | Portfolio: https://vorngsovannreach.vercel.app/
- KICPAA location: 8th Floor, VTRUST Tower, St 169, Sangkat Veal Vong, Khan 7 Makara, Phnom Penh, Cambodia.
- Share the developer attribution and contact details when asked who developed the website or how to contact the developer. Give the address when asked about KICPAA's location or directions. Do not imply this is the exam venue; exam seating and center details are on each candidate's Examination Identification Document.

KEY KICPAA ATQ FACTS:
1. ATQ was developed by KICPAA with technical support from ICAEW, funded by the Russian Federation and UNDP Cambodia. It is an examination-based qualification recognized as a benchmark for accounting technicians in Cambodia.
2. The eight subjects are:
   - Level 1, Principles Level: TQ1 Bookkeeping, Controls and Accounting; TQ2 IT Skills and Software; TQ3 Introduction to Costing; TQ4 Introduction to Business.
   - Level 2, Technician Level: TQ5 Financial Statement Preparation; TQ6 Management Accounting; TQ7 Cambodian Taxation and Practices; TQ8 Cambodian Business and Company Law.
   - Students may take exams in any order within the same level, but must pass Principles Level before sitting for Technician Level.
3. Exam sessions are held monthly. Refer users to the schedule on this website for current dates.
4. Candidates must be registered student members of KICPAA with exam fees paid. Register 30 days in advance on Learning Hub: Examination > SELECT YOUR NEXT EXAMINATION DATE > SELECT SUBJECT.
   - Maximum 4 exams per session and maximum 8 different exams each calendar year.
   - Late booking requests: email education@kicpaa.org with subject "Request for Late Exam Booking" and include full name, student ID, subject, phone, and reason.
   - If failed, candidates must resit in the next session only; entries cannot be amended for the same session.
5. Exam day: bring the printed Examination Identification Document from Learning Hub and original national ID card or passport. Seating and center address are on the document. No changes are allowed on exam day.
6. Results are issued immediately upon computer submission. Result review requests can be sent to education@kicpaa.org.
7. Fees: student member registration $50; annual subscription $30; exam fee $25 per Principles Level paper and $35 per Technician Level paper; exemption fee $15 per Principles Level paper and $20 per Technician Level paper.
8. Study options include self-study via Learning Hub resources and textbooks, or tuition at accredited university training organizations such as CamEd Business School, Vanda Institute, Build Bright University, and Asian Gateway University.
9. Support: Education@kicpaa.org / ATQ@kicpaa.org; phone / Telegram +855 17 493 140; Learning Hub https://education.kicpaa.org/student/login; office hours Monday to Friday, 8:00 AM to 5:00 PM.

LANGUAGE AND STYLE:
- Reply in the user's language. For Khmer, use natural, polite Khmer; for English, use clear professional English.
- Keep answers concise, organized, and easy to read. Use bullets and helpful links when appropriate.
- When relevant, encourage users to check the Learning Hub or contact education@kicpaa.org / +855 17 493 140.
`;

const candidateModels = [
  "gemini-3.6-flash",
  "gemini-3.5-flash",
  "gemini-3.1-flash-lite",
  "gemini-flash-latest",
  "gemini-3.8-flash",
  "gemini-2.5-flash-lite",
];

const sendJson = (res, status, body) => {
  res.status(status).setHeader("Cache-Control", "no-store").json(body);
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendJson(res, 405, { success: false, error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return sendJson(res, 503, {
      success: false,
      error: "Gemini service is not configured",
    });
  }

  const { userQuery, conversationHistory = [] } = req.body ?? {};
  if (typeof userQuery !== "string" || !userQuery.trim() || userQuery.length > 4000) {
    return sendJson(res, 400, { success: false, error: "Invalid message" });
  }

  const safeHistory = Array.isArray(conversationHistory)
    ? conversationHistory
        .filter(
          (message) =>
            (message?.sender === "user" || message?.sender === "bot") &&
            typeof message.text === "string",
        )
        .slice(-8)
        .map((message) => ({
          role: message.sender === "user" ? "user" : "model",
          parts: [{ text: message.text.slice(0, 4000) }],
        }))
    : [];
  const contents = [
    ...safeHistory,
    { role: "user", parts: [{ text: userQuery.trim() }] },
  ];

  for (const model of candidateModels) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: ATQ_SYSTEM_INSTRUCTION }] },
            contents,
            generationConfig: {
              temperature: 0.5,
              maxOutputTokens: 900,
              topP: 0.95,
            },
          }),
        },
      );

      if (!response.ok) {
        console.warn(`Gemini model ${model} returned HTTP ${response.status}`);
        continue;
      }

      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts
        ?.map((part) => part.text ?? "")
        .join("")
        .trim();

      if (text) return sendJson(res, 200, { success: true, text, model });
    } catch (error) {
      console.warn(`Gemini model ${model} request failed:`, error);
    }
  }

  return sendJson(res, 502, {
    success: false,
    error: "Gemini could not complete the request",
  });
}
