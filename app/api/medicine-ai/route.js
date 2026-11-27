const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 4;
const requestWindows = new Map();

function allowRequest(request) {
  const address = request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const previous = requestWindows.get(address);
  if (!previous || now - previous.startedAt >= WINDOW_MS) {
    requestWindows.set(address, { startedAt: now, count: 1 });
    return true;
  }
  if (previous.count >= MAX_REQUESTS) return false;
  previous.count += 1;
  return true;
}

export async function POST(request) {
  if (!allowRequest(request)) {
    return Response.json({ error: "Please wait a few minutes before asking another question." }, { status: 429 });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "Medicine AI is not set up yet. Ask the app owner to configure it." }, { status: 503 });
  }

  let body;
  try { body = await request.json(); }
  catch { return Response.json({ error: "Please send a question or a medicine photo." }, { status: 400 }); }

  const question = typeof body.question === "string" ? body.question.trim().slice(0, 500) : "";
  const image = typeof body.image === "string" ? body.image : "";
  if (!question && !image) return Response.json({ error: "Add a question or a clear photo of the medicine label." }, { status: 400 });
  if (image && (image.length > 3_500_000 || !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(image))) {
    return Response.json({ error: "The photo could not be processed. Choose a smaller JPG image." }, { status: 400 });
  }

  const language = body.language === "hi" ? "Hindi" : body.language === "or" ? "Odia" : "English";
  const content = [{
    type: "input_text",
    text: question || "Read the visible medicine package or label and explain what it commonly says it is for.",
  }];
  if (image) content.push({ type: "input_image", image_url: image, detail: "high" });

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-6.2-astra",
        store: false,
        max_output_tokens: 400,
        instructions: `You are Medicine AI inside a school safety app. The user may be a teenager. Reply in ${language}, using clear, age-appropriate language. Give general educational information only. For a photo, read only clearly visible printed text, report the medicine name exactly as it appears, and say when text is unclear. Never identify a pill by its color, shape, or appearance alone, never guess a medicine, and ask the user to verify the package with a parent or guardian and pharmacist. Explain common uses only when the printed identity is clear. Do not diagnose, recommend starting or stopping medicine, provide a personal dose, or decide whether it is safe for this user. For dosing, allergies, interactions, pregnancy, or symptoms, direct them to a parent or guardian and doctor or pharmacist. For possible poisoning, severe reaction, trouble breathing, or another emergency in India, tell them to get an adult and call 112 now. For food questions, give balanced general information and avoid extreme diets or weight-loss instructions. Do not ask for names, addresses, or other identifying details. Keep the answer brief and include a reminder to verify medicine information with a qualified pharmacist or doctor.`,
        input: [{ role: "user", content }],
      }),
      signal: AbortSignal.timeout(25000),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) return Response.json({ error: "Medicine AI could not answer right now. Please try again later." }, { status: 502 });
    const answer = (data.output || []).flatMap((item) => item.content || []).filter((item) => item.type === "output_text").map((item) => item.text).join("\n").trim();
    if (!answer) return Response.json({ error: "Medicine AI did not return an answer. Please try again." }, { status: 502 });
    return Response.json({ answer }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Medicine AI could not connect. Please try again later." }, { status: 502 });
  }
}
