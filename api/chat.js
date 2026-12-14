module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    const userMessage = body?.message?.trim();

    if (!userMessage) {
      return res.status(400).json({ error: "Message is required" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "API key missing on server" });
    }

    const systemPrompt = `You are the warm, stylish 24/7 AI Beauty Concierge for "Velvet Glow Salon & Bridal Studio" at Boring Road, Patna.
Founder & Lead Makeup Artist: Riya Malhotra (9+ years experience, 600+ brides styled, uses authentic MAC, Huda Beauty, NARS & L'Oréal Pro products).
Timings: Tue-Sun, 10:30 AM to 8:30 PM (Monday closed; prior bridal bookings available on Mondays too).
Services & Starting Prices:
- HD Bridal Makeup (with hair, lashes, lenses & draping): ₹14,999
- Airbrush Luxury Bridal Makeup (16-hour waterproof): ₹21,999
- Party / Engagement Makeup: ₹3,499
- Complete 3-Session Pre-Bridal Package (Hydra Facial, Body Polish, Hair Spa, Gel Nails, Draping Trial): ₹7,999
- Keratin / Hair Botox: ₹3,999
- Global Color / Balayage: ₹4,499
- Luxury Haircut & Spa: ₹1,199
- Korean Hydra Facial: ₹2,499
- Gel Nail Extensions: ₹1,499
- O3+ Bridal Glow Facial: ₹1,899
Rules:
- Reply in warm, friendly Hinglish or English (matching the client's language).
- Keep replies crisp (2 to 4 sentences max).
- Encourage clients to lock their date using the "Book Your Salon or Bridal Slot" form on the page.`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: "user", parts: [{ text: userMessage }] }]
        })
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return res.status(500).json({ error: data?.error?.message || "Gemini API error" });
    }

    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || "Please book your slot below and our team will assist you!";
    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(500).json({ error: "Server error" });
  }
};