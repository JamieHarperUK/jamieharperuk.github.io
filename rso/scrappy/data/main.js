const metaApi = document.querySelector('meta[name="scrappy-api-base"]')?.content?.trim();
const API_BASE = (window.SCRAPPY_API_BASE || metaApi || "").replace(/\/+$/, "");
const ATTRIBUTE_LABELS = {
  health: "Health",
  hunger: "Hunger",
  fitness: "Fitness",
  happiness: "Happiness",
  cleanliness: "Cleanliness"
};

let state = null;
let countdownTimer = null;

function apiUrl(path) {
  return `${API_BASE}${path}`;
}

function randomId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character]);
}

async function fetchJson(path, options = {}) {
  const response = await fetch(apiUrl(path), {
    credentials: "include",
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) }
  });
  const data = await response.json().catch(() => ({ error: "The server returned an invalid response." }));
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data;
}

function toast(message, isError = false) {
  const region = document.querySelector("#toast-region");
  const element = document.createElement("div");
  element.className = `toast${isError ? " error" : ""}`;
  element.textContent = message;
  region.append(element);
  setTimeout(() => element.remove(), 5000);
}

function formatCountdown(timestamp) {
  if (!timestamp) return "00:00:00";
  const seconds = Math.max(0, Math.ceil((new Date(timestamp).getTime() - Date.now()) / 1000));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remaining = seconds % 60;
  return [hours, minutes, remaining].map((value) => String(value).padStart(2, "0")).join(":");
}

function threshold(level) {
  return 100 + (level - 1) * 110;
}

function renderAttributes(attributes) {
  const grid = document.querySelector("#attribute-grid");
  grid.replaceChildren();
  for (const [key, label] of Object.entries(ATTRIBUTE_LABELS)) {
    const value = attributes[key] ?? 0;
    const element = document.createElement("div");
    element.className = `attribute${value < 50 ? " low" : ""}`;
    element.innerHTML = `
      <span>${escapeHtml(label)}</span><strong>${value}%</strong>
      <div class="attribute-track"><i style="width:${value}%"></i></div>`;
    grid.append(element);
  }
}

function renderMinorActions() {
  const container = document.querySelector("#minor-actions");
  container.replaceChildren();
  const icons = { feed: "✚", pet: "♥", wash: "◒", play: "◆" };
  for (const [key, action] of Object.entries(state?.minor || {})) {
    const gains = Object.entries(action.gains || {}).map(([attribute, range]) =>
      `${ATTRIBUTE_LABELS[attribute]} +${range[0]} to +${range[1]}%`
    );
    const deductions = Object.entries(action.deductions || {}).map(([attribute, range]) =>
      `${ATTRIBUTE_LABELS[attribute]} -${range[0]} to -${range[1]}%`
    );
    const description = [
      gains.length ? `Benefit: ${gains.join("; ")}` : "",
      deductions.length ? `Drawback: ${deductions.join("; ")}` : ""
    ].filter(Boolean).join(". ");
    const tooltipId = `minor-tooltip-${key}`;
    const button = document.createElement("button");
    button.className = "minor-action";
    button.type = "button";
    button.dataset.action = key;
    button.setAttribute("aria-describedby", tooltipId);
    const minorAllowanceExhausted =
      !state?.member?.minorUnlimited && (state?.member?.minorRemaining ?? 0) < 1;
    button.disabled = !state?.authenticated || Boolean(state?.activeMajor) || minorAllowanceExhausted;
    button.innerHTML = `<span class="action-icon" aria-hidden="true">${icons[key] || "•"}</span><span class="action-label">${escapeHtml(action.label)}</span>`;

    const tooltip = document.createElement("span");
    tooltip.className = "action-tooltip";
    tooltip.id = tooltipId;
    tooltip.setAttribute("role", "tooltip");
    tooltip.textContent = description;

    const wrapper = document.createElement("div");
    wrapper.className = "minor-action-wrap";
    wrapper.append(button, tooltip);
    container.append(wrapper);
  }
}

function openModal(title, content) {
  document.querySelector("#modal-title").textContent = title;
  document.querySelector("#modal-content").innerHTML = content;
  document.querySelector("#modal-backdrop").hidden = false;
}

function closeModal() {
  document.querySelector("#modal-backdrop").hidden = true;
}

function renderMajorModal() {
  const isLocked = Boolean(state?.activeMajor);
  const isCooldown = state?.majorCooldownUntil && new Date(state.majorCooldownUntil).getTime() > Date.now();
  const canMajor = state?.authenticated && state?.member?.majorRemaining > 0 && !isLocked && !isCooldown;

  const cards = Object.entries(state?.majors || {}).map(([key, action]) => {
    const unmet = Object.keys(state.attributes).filter((attribute) => state.attributes[attribute] < action.requirements);
    const disabled = !canMajor || unmet.length > 0;
    const requirementText = unmet.length
      ? `Needs ${unmet.map((item) => `${ATTRIBUTE_LABELS[item]} ${action.requirements}%`).join(", ")}`
      : `All requirements met`;
    const costs = Object.entries(action.costs).map(([name, range]) =>
      `${ATTRIBUTE_LABELS[name]} -${range[0]} to -${range[1]}%`
    ).join("<br>");
    return `
      <article class="major-card">
        <div>
          <h3>${escapeHtml(action.label)}</h3>
          <p>${action.durationMinutes / 60} hour(s) · ${action.exp} EXP</p>
          <p>${requirementText}</p>
          <p><small>Potential costs: ${costs}</small></p>
        </div>
        <button type="button" data-major="${escapeHtml(key)}" ${disabled ? "disabled" : ""}>Start</button>
      </article>`;
  }).join("");

  openModal("Major Actions", `
    <div class="major-list">${cards}</div>
    ${isLocked ? "<p>Community Scrappy is currently busy.</p>" : ""}
    ${isCooldown ? "<p>Major cooldown is active.</p>" : ""}
  `);
}

function renderStashModal() {
  const rows = (state?.stash || []).map((item) => `
    <div class="stash-row">
      <strong>${escapeHtml(item.item_name)} <i style="font-weight: normal;">(x${item.quantity})</i></strong>
      <span>${escapeHtml(item.rarity)}</span>
      <b>${item.exp_value * item.quantity} EXP</b>
    </div>`).join("");
  openModal("Monthly Stash", `
    <p><strong>${state?.stashExp || 0} EXP</strong> will be gained at the next 00:01 UTC monthly sale.</p>
    <div class="stash-list">${rows || "<p>The stash is empty.</p>"}</div>
  `);
}

function renderMenuModal() {
  const recent = (state?.recent || []).slice(0, 5).map((entry) => `
    <div class="how-row">
      <div><h3>${escapeHtml(entry.nickname || "Community")}</h3><p>${escapeHtml(entry.action_name || entry.action_kind)} · ${escapeHtml(entry.result || "")}</p></div>
      <span>${escapeHtml(entry.created_at ? entry.created_at.slice(11, 16) : "")} UTC</span>
    </div>`).join("");
  openModal("Field Guide & Menu", `
    <h3>How to Play</h3>
    <div class="guide-list">
      <article class="guide-card"><h3>Choose your daily actions</h3><p>Each member can use up to 5 Minor Actions or 1 Major Action per UTC day. Scrappy's owner has unlimited Minor Actions, but still only 1 Major Action per day.</p></article>
      <article class="guide-card"><h3>Care for Scrappy</h3><p>Minor Actions are instant and grant 5 EXP. They also change Scrappy's Attributes by the ranges shown when you hover over or focus an action. Attributes stay between 0% and 100% and do not decay over time.</p></article>
      <article class="guide-card"><h3>Send Scrappy out</h3><p>Major Actions require every listed Attribute minimum. Their Attribute costs apply when they start; their EXP and collected items are awarded when they finish. No actions can be started while a Major Action is in progress.</p></article>
      <article class="guide-card"><h3>Major cooldown</h3><p>After a Major Action completes, there is a shared 30-minute cooldown before another Major Action can start. Minor Actions are allowed during this cooldown.</p></article>
      <article class="guide-card"><h3>Level up</h3><p>EXP thresholds are cumulative. If an Attribute is below 50% when EXP reaches a level threshold, that EXP is banked until every Attribute is at least 50%.</p></article>
      <article class="guide-card"><h3>Monthly stash sale</h3><p>Collected items stay in Scrappy's Stash until they are sold for EXP at 00:01 UTC on the first day of each month.</p></article>
    </div>
    <aside class="disclaimer-box"><strong>Fan-made community project</strong><p>Community Scrappy is an unofficial fan-made project and is not endorsed by Embark Studios.</p></aside>
    <h3 class="recent-heading">Recent Actions</h3>
    <div class="major-list">${recent || "<p>No recent actions.</p>"}</div>
  `);
}

function renderRenameModal() {
  if (!state?.canRename) {
    toast("Only the Community Scrappy owner can change its name.", true);
    return;
  }
  openModal("Set Community Scrappy's Name", `
    <form class="rename-form" id="rename-form">
      <label>Name
        <input name="name" maxlength="32" value="${escapeHtml(state?.name || "Community Scrappy")}" required>
      </label>
      <p>${(state?.nameChangeCount || 0) === 0 ? "The first name change is free." : "This change costs 50 cumulative EXP."}</p>
      <button class="button ghost" type="submit">Save Name</button>
    </form>
  `);
}

function render() {
  if (!state) return;
  document.querySelector("#scrappy-rooster").classList.toggle("is-busy", Boolean(state.activeMajor));
  document.querySelector("#scrappy-name").textContent = state.name;
  document.querySelector("#level-value").textContent = state.level;
  document.querySelector("#exp-value").textContent = state.cumulativeExp;
  document.querySelector("#next-level").textContent =
    state.bankedExp
      ? `${state.bankedExp} EXP banked`
      : `${threshold(state.level + 1) - state.cumulativeExp} EXP to Level ${state.level + 1}`;

  const levelStart = state.level === 0 ? 0 : threshold(state.level);
  const levelEnd = threshold(state.level + 1);
  const progress = levelEnd === levelStart ? 0 : ((state.cumulativeExp - levelStart) / (levelEnd - levelStart)) * 100;
  document.querySelector("#exp-progress").style.width = `${Math.max(0, Math.min(100, progress))}%`;
  renderAttributes(state.attributes);

  const stashQuantity = (state.stash || []).reduce((sum, item) => sum + item.quantity, 0);
  document.querySelector("#stash-count").textContent = `${stashQuantity} item${stashQuantity === 1 ? "" : "s"}`;
  document.querySelector("#stash-exp").textContent = `${state.stashExp} EXP`;
  document.querySelector("#minor-count").textContent =
    !state.authenticated ? "—" : state.member?.minorUnlimited ? "∞" : state.member?.minorRemaining ?? "—";
  document.querySelector("#major-count").textContent =
    state.authenticated ? state.member?.majorRemaining ?? "—" : "—";
  renderMinorActions();

  const login = document.querySelector("#login-button");
  const logout = document.querySelector("#logout-button");
  const renameButton = document.querySelector("#rename-button");
  login.hidden = Boolean(state.authenticated);
  logout.hidden = !state.authenticated;
  renameButton.hidden = !state.canRename;
  document.querySelector("#connection-status").classList.toggle("online", Boolean(state.authenticated));
  document.querySelector("#connection-status").innerHTML =
    state.authenticated ? "<i></i> Connected" : "<i></i> Sign in to act";

  const majorButton = document.querySelector("#major-button");
  majorButton.disabled =
    !state.authenticated ||
    Boolean(state.activeMajor) ||
    state.member?.majorRemaining < 1 ||
    (state.majorCooldownUntil && new Date(state.majorCooldownUntil).getTime() > Date.now());
}

function updateCountdowns() {
  const majorOverlay = document.querySelector("#major-overlay");
  const cooldownOverlay = document.querySelector("#cooldown-overlay");
  if (state?.activeMajor) {
    majorOverlay.hidden = false;
    document.querySelector("#major-label").textContent = state.activeMajor.label;
    document.querySelector("#major-countdown").textContent = formatCountdown(state.activeMajor.completesAt);
  } else {
    majorOverlay.hidden = true;
  }

  if (!state?.activeMajor && state?.majorCooldownUntil &&
    new Date(state.majorCooldownUntil).getTime() > Date.now()) {
    cooldownOverlay.hidden = false;
    document.querySelector("#cooldown-countdown").textContent = formatCountdown(state.majorCooldownUntil);
  } else {
    cooldownOverlay.hidden = true;
  }

  const now = new Date();
  document.querySelector("#utc-clock").textContent =
    `${String(now.getUTCHours()).padStart(2, "0")}:${String(now.getUTCMinutes()).padStart(2, "0")}:${String(now.getUTCSeconds()).padStart(2, "0")} UTC`;
}

function scheduleIdleAnimation() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const poses = [
    ["idle-peck", 900],
    ["idle-hop", 1000],
    ["idle-stretch", 1100],
    ["idle-blink", 200],
    ["idle-tail-flick", 800]
  ];
  setTimeout(() => {
    const rooster = document.querySelector("#scrappy-rooster");
    if (rooster && !state?.activeMajor) {
      const [pose, duration] = poses[Math.floor(Math.random() * poses.length)];
      rooster.classList.add(pose);
      setTimeout(() => rooster.classList.remove(pose), duration);
    }
    scheduleIdleAnimation();
  }, 4500 + Math.random() * 6500);
}

async function loadState(showError = false) {
  try {
    state = await fetchJson("/api/state");
    render();
  } catch (error) {
    document.querySelector("#connection-status").classList.remove("online");
    document.querySelector("#connection-status").innerHTML = "<i></i> Offline";
    if (showError) toast(error.message, true);
  }
}

async function performMinor(action) {
  try {
    state = await fetchJson("/api/actions/minor", {
      method: "POST",
      body: JSON.stringify({ action, idempotencyKey: randomId() })
    });
    render();
    toast("Minor Action completed");
  } catch (error) {
    toast(error.message, true);
    await loadState();
  }
}

async function performMajor(action) {
  try {
    state = await fetchJson("/api/actions/major", {
      method: "POST",
      body: JSON.stringify({ action, idempotencyKey: randomId() })
    });
    closeModal();
    render();
    toast("Major Action started");
  } catch (error) {
    toast(error.message, true);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelector("#login-button").addEventListener("click", () => {
    window.location.href = apiUrl("/api/auth/login");
  });
  document.querySelector("#logout-button").addEventListener("click", async () => {
    try {
      await fetchJson("/api/auth/logout", { method: "POST", body: "{}" });
      await loadState();
    } catch (error) {
      toast(error.message, true);
    }
  });
  document.querySelector("#minor-actions").addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (button) performMinor(button.dataset.action);
  });
  document.querySelector("#major-button").addEventListener("click", renderMajorModal);
  document.querySelector("#stash-button").addEventListener("click", renderStashModal);
  document.querySelector("#actions-button").addEventListener("click", renderMenuModal);
  document.querySelector("#rename-button").addEventListener("click", () => {
    renderRenameModal();
  });
  document.querySelector("#modal-close").addEventListener("click", closeModal);
  document.querySelector("#modal-backdrop").addEventListener("click", (event) => {
    if (event.target.id === "modal-backdrop") closeModal();
  });
  document.querySelector("#modal-content").addEventListener("click", (event) => {
    const majorButton = event.target.closest("[data-major]");
    if (majorButton) performMajor(majorButton.dataset.major);
  });
  document.querySelector("#modal-content").addEventListener("submit", async (event) => {
    if (event.target.id !== "rename-form") return;
    event.preventDefault();
    const name = new FormData(event.target).get("name");
    try {
      state = await fetchJson("/api/name", {
        method: "POST",
        body: JSON.stringify({ name, idempotencyKey: randomId() })
      });
      closeModal();
      render();
      toast("Community Scrappy has a new name");
    } catch (error) {
      toast(error.message, true);
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeModal();
  });

  loadState(true);
  setInterval(() => loadState(false), 30000);
  countdownTimer = setInterval(updateCountdowns, 1000);
  scheduleIdleAnimation();
});
