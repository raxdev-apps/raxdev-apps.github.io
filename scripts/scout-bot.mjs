/**
 * RAXDEV Avtonomni Scout Bot (GitHub Actions + Gemini API + Supabase)
 * Teče 1x na noč in v `agent_logs` ter `approvals` zapiše sveže ideje/novice za portal RAXDEV.
 */

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!GEMINI_API_KEY || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("Manjkajo obvezne okoljske spremenljivke (GEMINI_API_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY).");
  process.exit(1);
}

async function askGemini(prompt) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.75,
        maxOutputTokens: 700,
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API napaka (${response.status}): ${errText}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Gemini ni vrnil vsebine.");
  return text.trim();
}

async function insertSupabaseRow(table, payload) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      Prefer: "return=representation",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Supabase napaka pri tabeli ${table} (${res.status}): ${body}`);
  }
  return res.json();
}

async function runScout() {
  const today = new Date().toISOString().slice(0, 10);

  const prompt = `
Ti si Scout Bot, izvidniški AI agent na razvojnem portalu RAXDEV (kjer ustvarjamo spletne aplikacije in igre, kot so GoalCompound, CleanScan, Cut Receipt, Casino Tycoon in BotHQ).
Pripravi današnje (${today}) kratko, jedrnato izvidniško poročilo v slovenščini v obliki čistega JSON objekta (brez markdown oznak):
{
  "summary": "Kratek povzetek (do 2 stavka) o aktualnih trendih spletnih aplikacij, mini iger ali uporabnih orodij.",
  "proposal_title": "Kratek naslov konkretnega predloga za RAXDEV (do 7 besed)",
  "proposal_description": "Kratek opis predloga (2-3 stavki), kako lahko izboljša RAXDEV portal, obstoječo aplikacijo ali prinese nove uporabnike.",
  "rx_reward": 50
}
`.trim();

  const rawText = await askGemini(prompt);
  const cleanedJson = rawText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();

  let parsed;
  try {
    parsed = JSON.parse(cleanedJson);
  } catch {
    parsed = {
      summary: cleanedJson.slice(0, 280),
      proposal_title: `Nočni Scout predlog (${today})`,
      proposal_description: cleanedJson,
      rx_reward: 50,
    };
  }

  // 1. Zapiši v agent_logs
  await insertSupabaseRow("agent_logs", {
    agent_id: "scout",
    agent_name: "Scout",
    action_type: "nightly_scan",
    message: `[${today}] ${parsed.summary}`,
    created_at: new Date().toISOString(),
  });

  // 2. Zapiši v approvals za jutranjo potrditev
  await insertSupabaseRow("approvals", {
    agent_id: "scout",
    agent_name: "Scout",
    title: parsed.proposal_title || `Scout predlog ${today}`,
    description: parsed.proposal_description || parsed.summary,
    reward_coins: Number(parsed.rx_reward) || 50,
    status: "pending",
    created_at: new Date().toISOString(),
  });

  console.log("Scout Bot je uspešno zabeležil poročilo in predlog v Supabase.");
}

runScout().catch((err) => {
  console.error("Scout Bot ni uspel:", err);
  process.exit(1);
});
