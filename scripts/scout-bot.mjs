/**
 * RAXDEV Avtonomni Scout Bot (GitHub Actions + Gemini API + Supabase)
 * Samodejno zazna obstoječe stolpce v Supabase tabelah `agent_logs` in `approvals`.
 */

const SUPABASE_BASE_URL = "https://nokzwxurhvsjpsuhzglb.supabase.co";
const GEMINI_API_KEY = (process.env.GEMINI_API_KEY || "").trim();
const SUPABASE_SERVICE_ROLE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();

if (!GEMINI_API_KEY || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error("Manjkata GEMINI_API_KEY ali SUPABASE_SERVICE_ROLE_KEY v GitHub Secrets.");
  process.exit(1);
}

async function callGeminiModel(modelName, prompt) {
  const url = new URL(`https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent`);
  url.searchParams.set("key", GEMINI_API_KEY);

  const response = await fetch(url.toString(), {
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

  const bodyText = await response.text();
  if (!response.ok) {
    throw new Error(`Model ${modelName} -> HTTP ${response.status}: ${bodyText}`);
  }

  const data = JSON.parse(bodyText);
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error(`Model ${modelName} -> Prazen odgovor.`);
  }
  return text.trim();
}

async function askGemini(prompt) {
  const models = ["gemini-3.5-flash-lite", "gemini-3.5-flash"];
  let lastError = null;

  for (const model of models) {
    try {
      console.log(`Poskušam Gemini model: ${model}`);
      return await callGeminiModel(model, prompt);
    } catch (err) {
      console.error(err.message);
      lastError = err;
    }
  }
  throw lastError || new Error("Noben Gemini model ni uspel.");
}

async function getTableColumns(table) {
  const url = new URL(`/rest/v1/${table}`, SUPABASE_BASE_URL);
  url.searchParams.set("select", "*");
  url.searchParams.set("limit", "1");

  const res = await fetch(url.toString(), {
    headers: {
      apikey: SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
    },
  });

  if (!res.ok) return null;
  const rows = await res.json();
  if (Array.isArray(rows) && rows.length > 0) {
    return Object.keys(rows[0]);
  }
  return null;
}

function filterPayload(candidate, allowedColumns) {
  if (!allowedColumns || allowedColumns.length === 0) return candidate;
  const filtered = {};
  for (const key of Object.keys(candidate)) {
    if (allowedColumns.includes(key)) {
      filtered[key] = candidate[key];
    }
  }
  return filtered;
}

async function insertSupabaseRow(table, candidatePayload) {
  const cols = await getTableColumns(table);
  const payload = filterPayload(candidatePayload, cols);

  const endpoint = new URL(`/rest/v1/${table}`, SUPABASE_BASE_URL).toString();
  const res = await fetch(endpoint, {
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

  const logMessage = `[${today}] ${parsed.summary}`;
  const nowIso = new Date().toISOString();

  // 1. Zapiši v agent_logs (upošteva dejanske stolpce v tvoji tabeli)
  await insertSupabaseRow("agent_logs", {
    agent_id: "scout",
    agent_name: "Scout",
    agent: "Scout",
    type: "nightly_scan",
    status: "info",
    message: logMessage,
    log: logMessage,
    content: logMessage,
    details: logMessage,
    created_at: nowIso,
  });

  // 2. Zapiši v approvals (upošteva dejanske stolpce v tvoji tabeli)
  await insertSupabaseRow("approvals", {
    agent_id: "scout",
    agent_name: "Scout",
    agent: "Scout",
    project: "raxdev",
    title: parsed.proposal_title || `Scout predlog ${today}`,
    description: parsed.proposal_description || parsed.summary,
    details: parsed.proposal_description || parsed.summary,
    reward_coins: Number(parsed.rx_reward) || 50,
    reward: Number(parsed.rx_reward) || 50,
    status: "pending",
    created_at: nowIso,
  });

  console.log("Scout Bot je uspešno zabeležil poročilo in predlog v Supabase!");
}

runScout().catch((err) => {
  console.error("Scout Bot ni uspel:", err);
  process.exit(1);
});
