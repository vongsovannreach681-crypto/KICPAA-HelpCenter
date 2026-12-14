// The Gemini key stays on the server. The browser talks to the same-origin
// serverless endpoint and never receives the secret.
export const isGeminiConfigured = () => true;

/** Send a chat request to the server-side Gemini proxy. */
export const askGemini = async ({
  userQuery,
  conversationHistory = [],
  language = "en",
}) => {
  const isKm = language === "km" || /[\u1780-\u17FF]/.test(userQuery);
  const recentMessages = conversationHistory
    .filter((message) => !message.isWelcome && !message.isAgentContact)
    .slice(-8)
    .map((message) => ({ sender: message.sender, text: message.text }));

  try {
    const response = await fetch("/api/gemini", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userQuery,
        conversationHistory: recentMessages,
      }),
    });
    const result = await response.json().catch(() => ({}));

    if (!response.ok || !result.success) {
      return {
        success: false,
        error: result.error || `Gemini request failed (${response.status})`,
      };
    }

    return {
      ...result,
      suggestions: isKm
        ? [
            "កាលវិភាគប្រឡងប្រចាំខែ",
            "របៀបចុះឈ្មោះប្រឡងតាម Learning Hub",
            "តម្លៃប្រឡង និងការចុះឈ្មោះ",
          ]
        : [
            "Monthly exam schedule",
            "How to book via Learning Hub",
            "Exam & Registration Fees",
          ],
      isGemini: true,
    };
  } catch (error) {
    console.warn("Gemini server request failed:", error);
    return { success: false, error: "Gemini service is unavailable" };
  }
};
