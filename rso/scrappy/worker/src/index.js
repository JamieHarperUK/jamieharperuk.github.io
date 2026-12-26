const ATTRIBUTES = ["health", "hunger", "fitness", "happiness", "cleanliness"];

const MINOR_ACTIONS = {
  feed: {
    label: "Feed",
    gains: { health: [1, 5], hunger: [1, 5] }
  },
  pet: {
    label: "Pet",
    gains: { happiness: [1, 5] }
  },
  wash: {
    label: "Wash",
    gains: { cleanliness: [1, 5] },
    deductions: { happiness: [1, 2] }
  },
  play: {
    label: "Play",
    gains: { fitness: [1, 5], happiness: [0, 2] },
    deductions: { cleanliness: [1, 3] }
  }
};

const MAJOR_ACTIONS = {
  fetch: {
    label: "Fetch Supplies",
    durationMinutes: 60,
    exp: 10,
    requirements: 50,
    costs: { health: [8, 11], hunger: [9, 12], fitness: [9, 14], happiness: [6, 10], cleanliness: [6, 10] },
    gains: { common: 2, uncommon: 1 }
  },
  rust_belt: {
    label: "Explore Rust Belt",
    durationMinutes: 120,
    exp: 15,
    requirements: 75,
    costs: { health: [11, 14], hunger: [12, 15], fitness: [14, 17], happiness: [10, 13], cleanliness: [10, 13] },
    gains: { common: 3, uncommon: 2, rare: 1 }
  },
  expedition: {
    label: "Expedition",
    durationMinutes: 180,
    exp: 20,
    requirements: 85,
    costs: { health: [14, 20], hunger: [15, 21], fitness: [17, 23], happiness: [13, 19], cleanliness: [13, 19] },
    gains: { common: 4, uncommon: 3, rare: 2, very_rare: 1 }
  }
};

const ITEMS = {
  common: [
    ["Metal Parts", 1], ["Rubber Parts", 1], ["Fabric", 1],
    ["Chemicals", 1], ["Plastic Parts", 1]
  ],
  uncommon: [
    ["Assorted Seeds", 2], ["Sheet Metal", 2], ["Planks", 2], ["Duct Tape", 2]
  ],
  rare: [
    ["Mechanical Components", 3], ["Electrical Components", 3],
    ["Battery", 3], ["Bandage", 3], ["Durable Cloth", 3]
  ],
  very_rare: [
    ["Vita Shot", 4], ["Vita Spray", 4], ["Antiseptic", 4], ["Power Rod", 4]
  ]
};

function json(status, value, extraHeaders = {}) {
  return new Response(JSON.stringify(value), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...extraHeaders }
  });
}

function corsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = String(env.ALLOWED_ORIGIN || "").trim();
  const allowOrigin = allowed && origin !== allowed ? "null" : (allowed || origin || "*");
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Credentials": "true",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS"
  };
}

function utcDate(date) {
  return date.toISOString().slice(0, 10);
}

function utcNow() {
  return new Date();
}

function iso(date) {
  return date.toISOString();
}

function randomInteger(min, max) {
  if (min === max) return min;
  const range = max - min + 1;
  const limit = 4294967296 - (4294967296 % range);
  let value;
  do {
    value = crypto.getRandomValues(new Uint32Array(1))[0];
  } while (value >= limit);
  return min + (value % range);
}

function randomToken(length = 32) {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function clamp(value) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

async function digest(value) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function cookieFromRequest(request) {
  const cookie = request.headers.get("Cookie") || "";
  const match = cookie.match(/(?:^|;\s*)scrappy_session=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

async function getSession(env, request) {
  const token = cookieFromRequest(request);
  if (!token) return null;
  const result = await env.DB.prepare(
    "SELECT discord_id, nickname, expires_at FROM sessions WHERE token = ?"
  ).bind(token).first();
  if (!result) return null;
  if (new Date(result.expires_at).getTime() <= Date.now()) {
    await env.DB.prepare("DELETE FROM sessions WHERE token = ?").bind(token).run();
    return null;
  }
  const expires = new Date(Date.now() + 30 * 60 * 1000).toISOString();
  await env.DB.prepare("UPDATE sessions SET expires_at = ? WHERE token = ?")
    .bind(expires, token).run();
  return { token, discord_id: result.discord_id, nickname: result.nickname };
}

function authRequired(request, env) {
  return getSession(env, request);
}

function discordRedirect(env, state) {
  const params = new URLSearchParams({
    client_id: env.DISCORD_CLIENT_ID,
    redirect_uri: env.DISCORD_OAUTH_REDIRECT_URI,
    response_type: "code",
    scope: "identify guilds.members.read",
    state
  });
  return "https://discord.com/oauth2/authorize?" + params.toString();
}

async function discordToken(env, code) {
  const body = new URLSearchParams({
    client_id: env.DISCORD_CLIENT_ID,
    client_secret: env.DISCORD_CLIENT_SECRET,
    grant_type: "authorization_code",
    code,
    redirect_uri: env.DISCORD_OAUTH_REDIRECT_URI
  });
  const response = await fetch("https://discord.com/api/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString()
  });
  if (!response.ok) throw new Error("Discord token exchange failed");
  return response.json();
}

async function discordJson(url, token) {
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!response.ok) throw new Error(`Discord API request failed (${response.status})`);
  return response.json();
}

async function ensureState(env) {
  await env.DB.prepare(
    `INSERT OR IGNORE INTO game_state (
      id, name, cumulative_exp, banked_exp, level, health, hunger, fitness,
      happiness, cleanliness, updated_at
    ) VALUES (1, 'Community Scrappy', 0, 0, 0, 100, 100, 100, 100, 100, ?)`
  ).bind(iso(utcNow())).run();
  return env.DB.prepare("SELECT * FROM game_state WHERE id = 1").first();
}

function threshold(level) {
  return 100 + (level - 1) * 110;
}

function attributesReady(state) {
  return ATTRIBUTES.every((attribute) => state[attribute] >= 50);
}

function levelResult(state) {
  let level = state.level;
  while (attributesReady(state) && state.cumulative_exp >= threshold(level + 1)) {
    level += 1;
  }
  return level;
}

function releaseAndApplyExp(state) {
  let cumulativeExp = state.cumulative_exp;
  let bankedExp = state.banked_exp;
  if (attributesReady(state) && bankedExp > 0) {
    cumulativeExp += bankedExp;
    bankedExp = 0;
  }
  const updated = { ...state, cumulative_exp: cumulativeExp, banked_exp: bankedExp };
  updated.level = levelResult(updated);
  return updated;
}

async function addExp(env, state, amount) {
  let updated;
  if (!attributesReady(state)) {
    updated = { ...state, banked_exp: state.banked_exp + amount };
  } else {
    updated = releaseAndApplyExp({ ...state, cumulative_exp: state.cumulative_exp + amount });
  }
  await env.DB.prepare(
    `UPDATE game_state SET cumulative_exp = ?, banked_exp = ?, level = ?, updated_at = ?
     WHERE id = 1`
  ).bind(updated.cumulative_exp, updated.banked_exp, updated.level, iso(utcNow())).run();
  return updated;
}

async function saveState(env, state) {
  await env.DB.prepare(
    `UPDATE game_state SET name=?, name_change_count=?, cumulative_exp=?, banked_exp=?, level=?,
     health=?, hunger=?, fitness=?, happiness=?, cleanliness=?,
     active_action=?, active_action_started_at=?, active_action_completes_at=?,
     active_action_items=?, major_cooldown_until=?, last_sale_month=?, updated_at=?
     WHERE id=1`
  ).bind(
    state.name, state.name_change_count || 0, state.cumulative_exp, state.banked_exp, state.level,
    state.health, state.hunger, state.fitness, state.happiness, state.cleanliness,
    state.active_action, state.active_action_started_at, state.active_action_completes_at,
    state.active_action_items, state.major_cooldown_until, state.last_sale_month,
    iso(utcNow())
  ).run();
}

async function stashTotal(env) {
  const result = await env.DB.prepare(
    "SELECT COALESCE(SUM(quantity * exp_value), 0) AS total FROM stash"
  ).first();
  return result?.total || 0;
}

async function stashList(env) {
  const result = await env.DB.prepare(
    "SELECT item_name, rarity, exp_value, quantity FROM stash WHERE quantity > 0 ORDER BY rarity, item_name"
  ).all();
  return result.results || [];
}

async function reconcileMajor(env, state) {
  if (!state.active_action || !state.active_action_completes_at) return state;
  if (new Date(state.active_action_completes_at).getTime() > Date.now()) return state;

  const action = MAJOR_ACTIONS[state.active_action];
  if (!action) return state;
  const dedupe = `major-complete:${state.active_action_started_at}`;
  const already = await env.DB.prepare(
    "SELECT 1 FROM completed_actions WHERE dedupe_key = ?"
  ).bind(dedupe).first();
  if (already) return state;

  const items = JSON.parse(state.active_action_items || "[]");
  for (const item of items) {
    await env.DB.prepare(
      `INSERT INTO stash (item_name, rarity, exp_value, quantity)
       VALUES (?, ?, ?, 1)
       ON CONFLICT(item_name) DO UPDATE SET quantity = quantity + 1`
    ).bind(item.name, item.rarity, item.exp).run();
  }

  const completedAt = iso(utcNow());
  const statements = [
    env.DB.prepare("INSERT INTO completed_actions (dedupe_key, completed_at) VALUES (?, ?)").bind(dedupe, completedAt),
    env.DB.prepare(
      `UPDATE game_state SET active_action=NULL, active_action_started_at=NULL,
       active_action_completes_at=NULL, active_action_items=NULL,
       major_cooldown_until=? WHERE id=1`
    ).bind(new Date(Date.now() + 30 * 60 * 1000).toISOString())
  ];
  await env.DB.batch(statements);

  state = await ensureState(env);
  state = await addExp(env, state, action.exp);
  await env.DB.prepare(
    "INSERT INTO action_log (nickname, action_kind, action_name, result, created_at) VALUES (?, 'major_complete', ?, ?, ?)"
  ).bind("Community", action.label, `+${action.exp} EXP`, iso(utcNow())).run();
  await queueNotification(env,
    `major:${dedupe}`,
    { content: `Community Scrappy completed **${action.label}** and gained ${action.exp} EXP.` }
  );
  return ensureState(env);
}

async function reconcileMonthlySale(env, state) {
  const now = utcNow();
  const month = now.toISOString().slice(0, 7);
  if (state.last_sale_month === month) return state;

  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 1, 0));
  if (now < monthStart) return state;

  const dedupe = `stash-sale:${month}`;
  const already = await env.DB.prepare(
    "SELECT 1 FROM completed_actions WHERE dedupe_key = ?"
  ).bind(dedupe).first();
  if (already) {
    await env.DB.prepare(
      "UPDATE game_state SET last_sale_month = ? WHERE id = 1"
    ).bind(month).run();
    return ensureState(env);
  }

  const items = await stashList(env);
  if (items.length > 0) {
    let total = 0;
    for (const item of items) total += item.quantity * item.exp_value;

    const oldLevel = state.level;
    await env.DB.batch([
      env.DB.prepare(
        "INSERT INTO completed_actions (dedupe_key, completed_at) VALUES (?, ?)"
      ).bind(dedupe, iso(now)),
      env.DB.prepare("DELETE FROM stash")
    ]);
    state = await ensureState(env);
    state = await addExp(env, state, total);
    await env.DB.prepare(
      "UPDATE game_state SET last_sale_month = ? WHERE id = 1"
    ).bind(month).run();
    await queueNotification(env,
      `stash-sale:${month}`,
      { content: `Scrappy's monthly stash was sold for **${total} EXP**.` }
    );
    if (state.level > oldLevel) {
      await queueNotification(env,
        `level:${month}:${state.level}`,
        { content: `Community Scrappy reached **Level ${state.level}**!` }
      );
    }
  } else {
    await env.DB.batch([
      env.DB.prepare(
        "INSERT INTO completed_actions (dedupe_key, completed_at) VALUES (?, ?)"
      ).bind(dedupe, iso(now)),
      env.DB.prepare(
        "UPDATE game_state SET last_sale_month = ? WHERE id = 1"
      ).bind(month)
    ]);
  }
  return ensureState(env);
}

async function queueNotification(env, dedupeKey, payload) {
  await env.DB.prepare(
    `INSERT OR IGNORE INTO webhook_outbox (dedupe_key, payload, attempts, created_at)
     VALUES (?, ?, 0, ?)`
  ).bind(dedupeKey, JSON.stringify(payload), iso(utcNow())).run();
}

async function processOutbox(env) {
  if (!env.DISCORD_WEBHOOK_URL) return;
  const result = await env.DB.prepare(
    "SELECT id, dedupe_key, payload, attempts FROM webhook_outbox WHERE delivered_at IS NULL ORDER BY id LIMIT 10"
  ).all();
  for (const notification of result.results || []) {
    try {
      const payload = JSON.parse(notification.payload);
      const response = await fetch(env.DISCORD_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error(`Webhook returned ${response.status}`);
      await env.DB.prepare(
        "UPDATE webhook_outbox SET delivered_at = ?, attempts = attempts + 1, last_error = NULL WHERE id = ?"
      ).bind(iso(utcNow()), notification.id).run();
    } catch (error) {
      await env.DB.prepare(
        "UPDATE webhook_outbox SET attempts = attempts + 1, last_error = ? WHERE id = ?"
      ).bind(String(error.message || error).slice(0, 500), notification.id).run();
    }
  }
}

async function reconcile(env) {
  let state = await ensureState(env);
  state = await reconcileMajor(env, state);
  state = await reconcileMonthlySale(env, state);
  await processOutbox(env);
  return state;
}

async function getMemberDay(env, discordId) {
  const date = utcDate(utcNow());
  const existing = await env.DB.prepare(
    "SELECT * FROM member_actions WHERE discord_id = ? AND utc_date = ?"
  ).bind(discordId, date).first();
  if (existing) return existing;
  const row = {
    discord_id: discordId,
    utc_date: date,
    action_mode: null,
    minor_count: 0,
    major_used: 0
  };
  await env.DB.prepare(
    `INSERT INTO member_actions (discord_id, utc_date, action_mode, minor_count, major_used, updated_at)
     VALUES (?, ?, NULL, 0, 0, ?)`
  ).bind(discordId, date, iso(utcNow())).run();
  return row;
}

function isScrappyOwner(env, session) {
  return Boolean(session && env.SCRAPPY_OWNER_ID && session.discord_id === env.SCRAPPY_OWNER_ID);
}

async function memberState(env, session) {
  if (!session) {
    return {
      actionMode: null,
      minorUnlimited: false,
      minorRemaining: null,
      majorRemaining: null
    };
  }
  const day = await getMemberDay(env, session.discord_id);
  const owner = isScrappyOwner(env, session);
  return {
    actionMode: day.action_mode,
    minorUnlimited: owner,
    minorRemaining: owner ? null : day.action_mode === "major" ? 0 : Math.max(0, 5 - day.minor_count),
    majorRemaining: day.action_mode === "minor" || day.major_used ? 0 : 1
  };
}

async function publicState(env, session) {
  const state = await reconcile(env);
  const member = await memberState(env, session);
  const recent = await env.DB.prepare(
    "SELECT nickname, action_kind, action_name, result, created_at FROM action_log ORDER BY id DESC LIMIT 12"
  ).all();
  const stash = await stashList(env);
  return {
    authenticated: Boolean(session),
    nickname: session?.nickname || null,
    canRename: isScrappyOwner(env, session),
    name: state.name,
    nameChangeCount: state.name_change_count || 0,
    level: state.level,
    cumulativeExp: state.cumulative_exp,
    bankedExp: state.banked_exp,
    attributes: Object.fromEntries(ATTRIBUTES.map((attribute) => [attribute, state[attribute]])),
    activeMajor: state.active_action ? {
      key: state.active_action,
      label: MAJOR_ACTIONS[state.active_action]?.label,
      completesAt: state.active_action_completes_at
    } : null,
    majorCooldownUntil: state.major_cooldown_until,
    minor: MINOR_ACTIONS,
    majors: MAJOR_ACTIONS,
    member,
    stash,
    stashExp: await stashTotal(env),
    recent: recent.results || []
  };
}

async function minorAction(env, session, actionKey, idempotencyKey) {
  if (!session) throw Object.assign(new Error("Sign in with Discord first."), { status: 401 });
  if (!MINOR_ACTIONS[actionKey]) throw Object.assign(new Error("Unknown Minor Action."), { status: 400 });
  const owner = isScrappyOwner(env, session);

  const already = await env.DB.prepare(
    "SELECT 1 FROM completed_actions WHERE dedupe_key = ?"
  ).bind(`minor:${idempotencyKey}`).first();
  if (already) return;

  let state = await reconcile(env);
  if (state.active_action) throw Object.assign(new Error("Community Scrappy is busy."), { status: 409 });

  const day = await getMemberDay(env, session.discord_id);
  if (!owner && day.action_mode === "major") throw Object.assign(new Error("This member has already chosen a Major Action today."), { status: 409 });
  if (!owner && day.minor_count >= 5) throw Object.assign(new Error("All 5 Minor Actions have been used today."), { status: 409 });

  const action = MINOR_ACTIONS[actionKey];
  const unavailable =
    (actionKey === "feed" && state.health === 100 && state.hunger === 100) ||
    (actionKey === "pet" && state.happiness === 100) ||
    (actionKey === "wash" && state.cleanliness === 100);
  if (unavailable) throw Object.assign(new Error("This Action has no benefit at the current Attribute values."), { status: 409 });

  for (const [attribute, range] of Object.entries(action.gains || {})) {
    state[attribute] = clamp(state[attribute] + randomInteger(range[0], range[1]));
  }
  for (const [attribute, range] of Object.entries(action.deductions || {})) {
    state[attribute] = clamp(state[attribute] - randomInteger(range[0], range[1]));
  }

  const oldLevel = state.level;
  await saveState(env, state);
  state = await addExp(env, state, 5);
  const usageUpdate = owner
    ? env.DB.prepare(
      "INSERT INTO member_actions (discord_id, utc_date, action_mode, minor_count, major_used, updated_at) VALUES (?, ?, 'minor', 1, 0, ?) ON CONFLICT(discord_id, utc_date) DO UPDATE SET action_mode=CASE WHEN member_actions.action_mode='major' THEN 'major' ELSE 'minor' END, minor_count=minor_count+1, updated_at=excluded.updated_at"
    ).bind(session.discord_id, utcDate(utcNow()), iso(utcNow()))
    : env.DB.prepare(
      "INSERT INTO member_actions (discord_id, utc_date, action_mode, minor_count, major_used, updated_at) VALUES (?, ?, 'minor', 1, 0, ?) ON CONFLICT(discord_id, utc_date) DO UPDATE SET action_mode='minor', minor_count=minor_count+1, updated_at=excluded.updated_at"
    ).bind(session.discord_id, utcDate(utcNow()), iso(utcNow()));
  await env.DB.batch([
    usageUpdate,
    env.DB.prepare(
      "INSERT INTO completed_actions (dedupe_key, completed_at) VALUES (?, ?)"
    ).bind(`minor:${idempotencyKey}`, iso(utcNow())),
    env.DB.prepare(
      "INSERT INTO action_log (discord_id, nickname, action_kind, action_name, result, created_at) VALUES (?, ?, 'minor', ?, '+5 EXP', ?)"
    ).bind(session.discord_id, session.nickname, action.label, iso(utcNow()))
  ]);
  if (state.level > oldLevel) {
    await queueNotification(env, `level:${state.level}:${Date.now()}`, {
      content: `Community Scrappy reached **Level ${state.level}**!`
    });
  }
  await processOutbox(env);
}

function generatedItems(actionKey) {
  const action = MAJOR_ACTIONS[actionKey];
  const items = [];
  for (const [rarity, count] of Object.entries(action.gains)) {
    for (let index = 0; index < count; index++) {
      const pool = ITEMS[rarity];
      const selected = pool[randomInteger(0, pool.length - 1)];
      items.push({ name: selected[0], exp: selected[1], rarity });
    }
  }
  return items;
}

async function majorAction(env, session, actionKey, idempotencyKey) {
  if (!session) throw Object.assign(new Error("Sign in with Discord first."), { status: 401 });
  if (!MAJOR_ACTIONS[actionKey]) throw Object.assign(new Error("Unknown Major Action."), { status: 400 });

  const already = await env.DB.prepare(
    "SELECT 1 FROM completed_actions WHERE dedupe_key = ?"
  ).bind(`major-start:${idempotencyKey}`).first();
  if (already) return;

  let state = await reconcile(env);
  if (state.active_action) throw Object.assign(new Error("Community Scrappy is already busy."), { status: 409 });
  if (state.major_cooldown_until && new Date(state.major_cooldown_until).getTime() > Date.now()) {
    throw Object.assign(new Error("The community Major Action cooldown is active."), { status: 409 });
  }

  const day = await getMemberDay(env, session.discord_id);
  if (day.action_mode === "minor") throw Object.assign(new Error("This member has already chosen Minor Actions today."), { status: 409 });
  if (day.major_used) throw Object.assign(new Error("This member has already used a Major Action today."), { status: 409 });

  const action = MAJOR_ACTIONS[actionKey];
  const unmet = ATTRIBUTES.filter((attribute) => state[attribute] < action.requirements);
  if (unmet.length) {
    throw Object.assign(new Error(`Minimum requirements not met: ${unmet.join(", ")}.`), { status: 409, unmet });
  }

  const now = utcNow();
  const completes = new Date(now.getTime() + action.durationMinutes * 60 * 1000);
  const nextUtcDay = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1, 0, 0, 0));
  if (completes >= nextUtcDay) {
    throw Object.assign(new Error("This Major Action would complete after the next UTC day reset."), { status: 409 });
  }

  for (const [attribute, range] of Object.entries(action.costs)) {
    state[attribute] = clamp(state[attribute] - randomInteger(range[0], range[1]));
  }
  state.active_action = actionKey;
  state.active_action_started_at = iso(now);
  state.active_action_completes_at = iso(completes);
  state.active_action_items = JSON.stringify(generatedItems(actionKey));
  await saveState(env, state);

  await env.DB.batch([
    env.DB.prepare(
      "INSERT INTO member_actions (discord_id, utc_date, action_mode, minor_count, major_used, updated_at) VALUES (?, ?, 'major', 0, 1, ?) ON CONFLICT(discord_id, utc_date) DO UPDATE SET action_mode='major', major_used=1, updated_at=excluded.updated_at"
    ).bind(session.discord_id, utcDate(now), iso(now)),
    env.DB.prepare(
      "INSERT INTO completed_actions (dedupe_key, completed_at) VALUES (?, ?)"
    ).bind(`major-start:${idempotencyKey}`, iso(now)),
    env.DB.prepare(
      "INSERT INTO action_log (discord_id, nickname, action_kind, action_name, result, created_at) VALUES (?, ?, 'major', ?, ?, ?)"
    ).bind(session.discord_id, session.nickname, action.label, `Completes ${iso(completes)}`, iso(now))
  ]);
  await processOutbox(env);
}

async function changeName(env, session, requestedName, idempotencyKey) {
  if (!session) throw Object.assign(new Error("Sign in with Discord first."), { status: 401 });
  if (!env.SCRAPPY_OWNER_ID || session.discord_id !== env.SCRAPPY_OWNER_ID) {
    throw Object.assign(new Error("Only the Community Scrappy owner can change its name."), { status: 403 });
  }
  const name = Array.from(requestedName || "").join("");
  if (!name.trim()) throw Object.assign(new Error("A name is required."), { status: 400 });
  if (Array.from(name).length > 32) throw Object.assign(new Error("Names are limited to 32 characters."), { status: 400 });
  if (/[\u0000-\u001F\u007F]/.test(name) || /^[\s\u200B-\u200D\uFEFF]*$/.test(name)) {
    throw Object.assign(new Error("This name contains unsupported characters."), { status: 400 });
  }

  const dedupe = `name:${idempotencyKey}`;
  const already = await env.DB.prepare(
    "SELECT 1 FROM completed_actions WHERE dedupe_key = ?"
  ).bind(dedupe).first();
  if (already) return;

  let state = await reconcile(env);
  const isFirstChange = (state.name_change_count || 0) === 0;
  if (!isFirstChange && state.cumulative_exp < 50) {
    throw Object.assign(new Error("At least 50 cumulative EXP is required for another name change."), { status: 409 });
  }
  const expCost = isFirstChange ? 0 : 50;
  state.name = name;
  state.name_change_count = (state.name_change_count || 0) + 1;
  state.cumulative_exp = Math.max(0, state.cumulative_exp - expCost);

  await saveState(env, state);
  await env.DB.batch([
    env.DB.prepare(
      "INSERT INTO completed_actions (dedupe_key, completed_at) VALUES (?, ?)"
    ).bind(dedupe, iso(utcNow())),
    env.DB.prepare(
      "INSERT INTO action_log (discord_id, nickname, action_kind, action_name, result, created_at) VALUES (?, ?, 'name', ?, ?, ?)"
    ).bind(session.discord_id, session.nickname, name, expCost ? `-${expCost} EXP` : "Free", iso(utcNow()))
  ]);
  await queueNotification(env, `name:${state.name_change_count}:${Date.now()}`, {
    content: `Community Scrappy's name changed to **${name}**.`
  });
  await processOutbox(env);
}

async function readJson(request) {
  try {
    return await request.json();
  } catch (_error) {
    throw Object.assign(new Error("Request body must be valid JSON."), { status: 400 });
  }
}

async function handleRequest(request, env) {
  const url = new URL(request.url);
  const cors = corsHeaders(request, env);

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: cors });
  }

  if (url.pathname === "/api/auth/login" || url.pathname === "/api/auth/login/") {
    if (!env.DISCORD_CLIENT_ID || !env.DISCORD_CLIENT_SECRET || !env.DISCORD_OAUTH_REDIRECT_URI) {
      return json(500, { error: "Discord OAuth is not configured." }, cors);
    }
    const state = randomToken();
    await env.DB.prepare(
      "INSERT INTO oauth_states (state, expires_at) VALUES (?, ?)"
    ).bind(state, iso(new Date(Date.now() + 10 * 60 * 1000))).run();
    return Response.redirect(discordRedirect(env, state), 302);
  }

  if (url.pathname === "/api/auth/callback" || url.pathname === "/api/auth/callback/") {
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    if (!code || !state) return json(400, { error: "Invalid Discord OAuth callback." }, cors);
    const stateRow = await env.DB.prepare(
      "SELECT 1 FROM oauth_states WHERE state = ? AND expires_at > ?"
    ).bind(state, iso(utcNow())).first();
    await env.DB.prepare("DELETE FROM oauth_states WHERE state = ?").bind(state).run();
    if (!stateRow) return json(400, { error: "Discord OAuth state expired." }, cors);

    try {
      const token = await discordToken(env, code);
      const user = await discordJson("https://discord.com/api/users/@me", token.access_token);
      let member = null;
      if (env.DISCORD_GUILD_ID) {
        try {
          member = await discordJson(
            `https://discord.com/api/users/@me/guilds/${encodeURIComponent(env.DISCORD_GUILD_ID)}/member`,
            token.access_token
          );
        } catch (_error) {
          member = null;
        }
      }
      if (!env.DISCORD_GUILD_ID || !member) {
        return Response.redirect(
          `${env.SITE_BASE_URL}?auth=not-member`,
          302
        );
      }

      const nickname =
        member.nick ||
        user.global_name ||
        user.username ||
        `Discord-${String(user.id).slice(-6)}`;
      const sessionToken = randomToken();
      const expires = iso(new Date(Date.now() + 120 * 60 * 1000));
      await env.DB.prepare(
        "INSERT INTO sessions (token, discord_id, nickname, expires_at, created_at) VALUES (?, ?, ?, ?, ?)"
      ).bind(sessionToken, String(user.id), nickname, expires, iso(utcNow())).run();

      const secure = url.protocol === "https:" ? "; Secure" : "";
      const headers = new Headers(cors);
      headers.set("Location", env.SITE_BASE_URL);
      headers.append("Set-Cookie", `scrappy_session=${encodeURIComponent(sessionToken)}; Path=/; HttpOnly; SameSite=None; Secure; Max-Age=1800`);
      return new Response(null, { status: 302, headers });
    } catch (error) {
      return json(500, { error: "Discord sign-in failed.", detail: String(error.message || error) }, cors);
    }
  }

  if (url.pathname === "/api/auth/logout" && request.method === "POST") {
    const session = await getSession(env, request);
    if (session) {
      await env.DB.prepare("DELETE FROM sessions WHERE token = ?").bind(session.token).run();
    }
    const headers = new Headers(cors);
    headers.append("Set-Cookie", "scrappy_session=; Path=/; HttpOnly; SameSite=None; Secure; Max-Age=0");
    return json(200, { success: true }, Object.fromEntries(headers));
  }

  if (url.pathname === "/api/state" && request.method === "GET") {
    const session = await getSession(env, request);
    return json(200, await publicState(env, session), cors);
  }

  if (url.pathname === "/api/actions/minor" && request.method === "POST") {
    const session = await getSession(env, request);
    const body = await readJson(request);
    await minorAction(env, session, body.action, body.idempotencyKey || randomToken());
    return json(200, await publicState(env, session), cors);
  }

  if (url.pathname === "/api/actions/major" && request.method === "POST") {
    const session = await getSession(env, request);
    const body = await readJson(request);
    await majorAction(env, session, body.action, body.idempotencyKey || randomToken());
    return json(200, await publicState(env, session), cors);
  }

  if (url.pathname === "/api/name" && request.method === "POST") {
    const session = await getSession(env, request);
    const body = await readJson(request);
    await changeName(env, session, body.name, body.idempotencyKey || randomToken());
    return json(200, await publicState(env, session), cors);
  }

  if (url.pathname === "/api/health") {
    await ensureState(env);
    return json(200, { ok: true }, cors);
  }

  return json(404, { error: "Not found." }, cors);
}

export default {
  async fetch(request, env) {
    try {
      return await handleRequest(request, env);
    } catch (error) {
      const cors = corsHeaders(request, env);
      return json(error.status || 500, {
        error: error.message || "Unexpected server error.",
        unmet: error.unmet
      }, cors);
    }
  },

  async scheduled(_event, env) {
    await reconcile(env);
  }
};
