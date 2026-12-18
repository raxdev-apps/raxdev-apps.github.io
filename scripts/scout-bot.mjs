/**
 * RAXDEV Avtonomni Scout Bot (GitHub Actions + Gemini API + Supabase)
 * Samodejno pridobi user_id iz baze in se prilagodi obstoječim stolpcem v `agent_logs` in `approvals`.
 */

// Skupni RX Portal projekt (raxdev). Naslov je namenoma vpisan tu, da stara skrivnost SUPABASE_URL ne preusmeri bota nazaj.
const SUPABASE_BASE_URL = (process.env.SUPABASE_URL || "https://aruqrtbptaypfivhpoxe.supabase.co").trim().replace(/\/+$/, "");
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
  const models = ["gemini-3.5-flash", "gemini-3.5-flash-lite"];
  let lastError = null;

  for (const model of models) {
    try {
      console.log(`Poskušam Gemini model: ${model}`);
      return await callGeminiModel(model, prompt);
    } catch (err) {
      console.warn(err.message);
      lastError = err;
    }
  }
  throw lastError || new Error("Noben Gemini model ni uspel.");
}

async function resolveDefaultUserId() {
  // 1. Poskusi prebrati prvega uporabnika iz tabele profiles
  try {
    const res = await fetch(`${SUPABASE_BASE_URL}/rest/v1/profiles?select=id&limit=1`, {
      headers: {
        apikey: SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      },
    });
    if (res.ok) {
      const rows = await res.json();
      if (Array.isArray(rows) && rows[0]?.id) {
        return rows[0].id;
      }
    }
  } catch (_) {}

  // 2. Rezerva: preberi prvega uporabnika iz Supabase Auth Admin API
  try {
    const res = await fetch(`${SUPABASE_BASE_URL}/auth/v1/admin/users?per_page=1`, {
      headers: {
        apikey: SUPABASE_SERVICE_ROLE_KEY,
        Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      },
    });
    if (res.ok) {
      const data = await res.json();
      const firstUser = Array.isArray(data?.users) ? data.users[0] : null;
      if (firstUser?.id) return firstUser.id;
    }
  } catch (_) {}

  return null;
}

async function insertSupabaseRow(table, initialPayload, fallbackValues = {}) {
  const payload = { ...initialPayload };
  const endpoint = new URL(`/rest/v1/${table}`, SUPABASE_BASE_URL).toString();

  for (let attempt = 0; attempt < 20; attempt++) {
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

    if (res.ok) {
      console.log(`Uspešno vpisano v tabelo '${table}' s stolpci:`, Object.keys(payload).join(", "));
      return res.json();
    }

    const bodyText = await res.text();
    let parsedErr = null;
    try {
      parsedErr = JSON.parse(bodyText);
    } catch (_) {}

    const msg = parsedErr?.message || bodyText;

    // 1. Če stolpec ne obstaja (PGRST204), ga odstrani
    const missingMatch = msg.match(/Could not find the '([^']+)' column/);
    if (res.status === 400 && missingMatch && missingMatch[1] && missingMatch[1] in payload) {
      delete payload[missingMatch[1]];
      continue;
    }

    // 2. Če je kakšen obvezni stolpec ostal prazen (23502 NOT NULL), ga dopolni
    const notNullMatch = msg.match(/null value in column "([^"]+)"/);
    if (res.status === 400 && notNullMatch && notNullMatch[1]) {
      const reqCol = notNullMatch[1];
      if (!(reqCol in payload) || payload[reqCol] == null) {
        payload[reqCol] = fallbackValues[reqCol] ?? (reqCol.includes("coin") || reqCol.includes("reward") || reqCol.includes("xp") ? 50 : "Scout");
        console.log(`Dopolnjujem obvezni stolpec '${reqCol}' v tabeli '${table}'.`);
        continue;
      }
    }

    throw new Error(`Supabase napaka pri tabeli ${table} (${res.status}): ${bodyText}`);
  }

  throw new Error(`Preveč poskusov pri prilagajanju stolpcev za tabelo ${table}.`);
}

async function runScout() {
  const today = new Date().toISOString().slice(0, 10);
  const userId = await resolveDefaultUserId();

  if (!userId) {
    throw new Error("V bazi ni najdenega nobenega uporabnika (profiles/auth.users) za stolpec user_id.");
  }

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
  const proposalTitle = parsed.proposal_title || `Scout predlog ${today}`;
  const proposalDesc = parsed.proposal_description || parsed.summary;
  const rewardVal = Number(parsed.rx_reward) || 50;
  const nowIso = new Date().toISOString();

  await insertSupabaseRow(
    "agent_logs",
    {
      user_id: userId,
      agent_id: "scout",
      agent_name: "Scout",
      agent: "Scout",
      action: "nightly_scan",
      type: "nightly_scan",
      status: "info",
      message: logMessage,
      details: logMessage,
      rx_earned: 0,
      coins_earned: 0,
      created_at: nowIso,
    },
    {
      user_id: userId,
      agent_id: "scout",
      agent_name: "Scout",
      action: "nightly_scan",
      details: logMessage,
    }
  );

  await insertSupabaseRow(
    "approvals",
    {
      user_id: userId,
      agent_id: "scout",
      agent_name: "Scout",
      agent: "Scout",
      project: "raxdev",
      title: proposalTitle,
      description: proposalDesc,
      details: proposalDesc,
      reward_coins: rewardVal,
      reward: rewardVal,
      status: "pending",
      created_at: nowIso,
    },
    {
      user_id: userId,
      agent_id: "scout",
      agent_name: "Scout",
      title: proposalTitle,
      description: proposalDesc,
      details: proposalDesc,
      status: "pending",
    }
  );

  console.log("Scout Bot je uspešno zabeležil poročilo in predlog v Supabase!");
}

runScout().catch((err) => {
  console.error("Scout Bot ni uspel:", err);
  process.exit(1);
});
