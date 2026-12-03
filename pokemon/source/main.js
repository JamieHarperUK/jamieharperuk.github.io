const records = [
    { key: "play", label: "Pokémon TCG Play!", file: "tcg_play.json", color: "play", mark: "P!" },
    { key: "live", label: "Pokémon TCG Live", file: "tcg_live.json", color: "live", mark: "L" },
    { key: "pocket", label: "Pokémon TCG Pocket", file: "tcg_pocket.json", color: "pocket", mark: "P" }
];

const dataPath = "source/data/";
const routeTitles = {
    "/": "Pokémon TCG — Jamie Harper",
    "/formats/play": "Pokémon TCG Play! — Jamie Harper",
    "/formats/live": "Pokémon TCG Live — Jamie Harper",
    "/formats/pocket": "Pokémon TCG Pocket — Jamie Harper",
    "/hall-of-fame": "Hall of Fame — Jamie Harper",
    "/decks": "Deck archive — Jamie Harper",
    "/disclaimer": "Disclaimer — Pokémon TCG"
};

function makeElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
}

function displayValue(value, fallback = "—") {
    return value === null || value === undefined || value === "" ? fallback : String(value);
}

function makeFormatCard(record, data, showFormatLink = true) {
    const metadata = data.metadata || {};
    const ranked = metadata.ranked || {};
    const level = metadata.level || {};
    const card = makeElement("article", "format-card " + record.color);
    const top = makeElement("div", "format-card-top");
    const logo = makeElement("span", "format-mark", record.mark);
    logo.setAttribute("aria-hidden", "true");
    top.append(logo, makeElement("span", "format-label", record.label));

    const username = makeElement("p", "format-username", "@" + displayValue(metadata.username, "trainer"));
    const rank = makeElement("div", "rank-summary");
    rank.append(
        makeElement("span", "rank-league", displayValue(ranked.league, "No ranked league published")),
        makeElement("span", "rank-stage", [ranked.stage, ranked.ladder].filter(Boolean).join(" · ") || "Rank details coming soon")
    );

    const stats = makeElement("div", "format-stats");
    const levelValue = level.level === undefined ? "—" : displayValue(level.level);
    const xpValue = level.experience === undefined ? "—" : displayValue(level.experience);
    const pointsValue = ranked.points === undefined ? "—" : displayValue(ranked.points);
    [
        ["Level", levelValue],
        ["Experience", xpValue],
        ["Rank points", pointsValue]
    ].forEach(([label, value]) => {
        const stat = makeElement("div", "format-stat");
        stat.append(makeElement("span", "format-stat-value", value), makeElement("span", "format-stat-label", label));
        stats.append(stat);
    });

    const footer = makeElement("div", "format-card-footer");
    footer.append(
        makeElement("span", "", "Player ID"),
        makeElement("span", "mono", displayValue(metadata.id, "Not listed"))
    );
    if (showFormatLink) {
        const link = makeElement("a", "format-card-link", "View format ↗");
        link.href = "#/formats/" + record.key;
        footer.append(link);
    }

    card.append(top, username, rank, stats, footer);
    return card;
}

function makeHallEvent(event, isMilestone = false) {
    const item = makeElement("article", "hall-event");
    const marker = makeElement("span", "event-marker", "✦");
    marker.setAttribute("aria-hidden", "true");
    const detail = makeElement("div", "event-detail");
    detail.append(
        makeElement("h3", "", displayValue(event.name || event.title, "TCG milestone")),
        makeElement("p", "", [
            isMilestone ? event.format : event.division,
            isMilestone ? event.date || event.last_updated : event.qualification_period
        ].filter(Boolean).join(" · "))
    );
    if (isMilestone && event.description) detail.append(makeElement("p", "event-description", event.description));
    const result = makeElement("div", "event-result");
    result.append(
        makeElement("span", "event-points", isMilestone
            ? displayValue(event.result || event.achievement, "Milestone")
            : displayValue(event.points, "—")),
        makeElement("span", "event-result-label", isMilestone ? "Recognition" : "Championship points")
    );
    if (!isMilestone && event.ranking) result.append(makeElement("span", "event-ranking", "Ranking: " + event.ranking));
    item.append(marker, detail, result);
    return item;
}

function makeDeckCard(deck, format) {
    const card = makeElement("article", "deck-card " + format.color);
    const icon = makeElement("span", "deck-symbol", format.mark);
    icon.setAttribute("aria-hidden", "true");
    const body = makeElement("div", "deck-card-body");
    const cards = Array.isArray(deck.cards) ? deck.cards : [];
    const totalCards = cards.reduce((total, item) => {
        const quantity = Number(item && item.quantity);
        return total + (Number.isFinite(quantity) && quantity > 0 ? quantity : 1);
    }, 0);
    body.append(
        makeElement("span", "deck-format", format.label),
        makeElement("h3", "", displayValue(deck.name, "Untitled deck")),
        makeElement("p", "", totalCards + (totalCards === 1 ? " card" : " cards"))
    );
    const artwork = makeElement("div", "deck-art");
    const formatImagePrefix = "source/images/" + format.key + "/";
    const illustratedCards = cards.filter(item => {
        const imageUrl = String(item && item.imageUrl || "").replace(/\\/g, "/");
        return imageUrl.startsWith(formatImagePrefix) && !imageUrl.includes("..");
    }).slice(0, 4);
    illustratedCards.forEach(item => {
        const image = makeElement("img", "", "");
        image.src = item.imageUrl;
        image.alt = displayValue(item.name, "Card artwork");
        image.loading = "lazy";
        artwork.append(image);
    });
    if (illustratedCards.length) {
        card.append(artwork, body);
    } else {
        card.append(icon, body);
    }
    return card;
}

function makeEmptyState(title, message) {
    const empty = makeElement("div", "empty-state");
    empty.append(
        makeElement("span", "empty-state-icon", "✳"),
        makeElement("h2", "", title),
        makeElement("p", "", message)
    );
    return empty;
}

async function loadRecords() {
    const data = await Promise.all(records.map(async record => {
        const response = await fetch(dataPath + record.file);
        if (!response.ok) throw new Error("Could not load " + record.file + " (HTTP " + response.status + ").");
        return [record.key, await response.json()];
    }));
    return Object.fromEntries(data);
}

function renderDeckList(container, decks, format, emptyTitle, emptyMessage) {
    container.replaceChildren();
    if (decks.length) {
        decks.forEach(deck => container.append(makeDeckCard(deck, format)));
    } else {
        container.append(makeEmptyState(emptyTitle, emptyMessage));
    }
}

function render(recordsByKey, hallOfFame) {
    const allDecks = [];
    const homeFormatGrid = document.getElementById("format-grid");

    homeFormatGrid.replaceChildren();
    records.forEach(record => {
        const data = recordsByKey[record.key] || {};
        const decks = Array.isArray(data.decks) ? data.decks : [];
        homeFormatGrid.append(makeFormatCard(record, data));
        decks.forEach(deck => allDecks.push({ deck, record }));

        const profile = document.getElementById("profile-" + record.key);
        profile.replaceChildren(makeFormatCard(record, data, false));

        const deckContainer = document.getElementById("decks-" + record.key);
        renderDeckList(
            deckContainer,
            decks,
            record,
            "No deck lists yet.",
            "Decks for this format will appear here when they are added to the record."
        );
    });

    document.getElementById("deck-count").textContent = String(allDecks.length);
    const allDeckGrid = document.getElementById("deck-grid");
    allDeckGrid.replaceChildren();
    if (allDecks.length) {
        allDecks.forEach(({ deck, record }) => allDeckGrid.append(makeDeckCard(deck, record)));
    } else {
        allDeckGrid.append(makeEmptyState(
            "The next list is still in the works.",
            "Deck lists will appear here as they are added to the record."
        ));
    }

    const playMetadata = recordsByKey.play && recordsByKey.play.metadata || {};
    const playEvents = Array.isArray(playMetadata.events) ? playMetadata.events : [];
    const playEventList = document.getElementById("play-events");
    playEventList.replaceChildren();
    if (playEvents.length) {
        playEvents.forEach(event => playEventList.append(makeHallEvent(event)));
    } else {
        playEventList.append(makeEmptyState(
            "No championship events listed.",
            "Play! event details will appear here when they are added to the record."
        ));
    }

    const hallEventList = document.getElementById("hall-events");
    hallEventList.replaceChildren();
    const hallEntries = Array.isArray(hallOfFame) ? hallOfFame : [];
    if (hallEntries.length) {
        hallEntries.forEach(event => hallEventList.append(makeHallEvent(event, true)));
    } else {
        hallEventList.append(makeEmptyState(
            "No entries yet.",
            "This Hall of Fame is waiting for its first milestone."
        ));
    }

    document.getElementById("format-count").textContent = String(records.length);
    document.getElementById("player-name").textContent = playMetadata.username
        ? playMetadata.username.toUpperCase() + " / PLAYER RECORD"
        : "PLAYER RECORD";
    const updateDates = playEvents.concat(hallEntries).map(event => event.last_updated).filter(Boolean);
    document.getElementById("last-updated").textContent = updateDates.length
        ? "LAST UPDATED " + updateDates[0].toUpperCase()
        : "A RECORD IN PROGRESS";
}

function normalizeRoute(hash) {
    const route = hash.slice(1).replace(/\/+$/, "");
    return route || "/";
}

function route() {
    const requestedRoute = normalizeRoute(window.location.hash || "#/");
    const knownRoute = Object.prototype.hasOwnProperty.call(routeTitles, requestedRoute);
    const activeRoute = knownRoute ? requestedRoute : "/not-found";

    document.querySelectorAll(".route-page").forEach(page => {
        page.hidden = page.dataset.route !== activeRoute;
    });
    document.querySelectorAll("[data-route-link]").forEach(link => {
        if (link.dataset.routeLink === activeRoute) {
            link.setAttribute("aria-current", "page");
        } else {
            link.removeAttribute("aria-current");
        }
    });

    document.title = routeTitles[activeRoute] || "Page not found — Pokémon TCG";
    const toggle = document.getElementById("nav-toggle");
    const nav = document.getElementById("main-nav");
    toggle.setAttribute("aria-expanded", "false");
    nav.classList.remove("is-open");
    window.scrollTo(0, 0);
}

function initNavigation() {
    if (!window.location.hash) {
        window.history.replaceState(null, "", window.location.pathname + window.location.search + "#/");
    }
    document.getElementById("nav-toggle").addEventListener("click", event => {
        const toggle = event.currentTarget;
        const nav = document.getElementById("main-nav");
        const expanded = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", String(!expanded));
        nav.classList.toggle("is-open", !expanded);
    });
    document.getElementById("main-nav").addEventListener("click", event => {
        if (event.target.closest("a")) {
            document.getElementById("nav-toggle").setAttribute("aria-expanded", "false");
            document.getElementById("main-nav").classList.remove("is-open");
        }
    });
    window.addEventListener("hashchange", route);
    route();
}

async function init() {
    initNavigation();
    try {
        const [recordData, hallResponse] = await Promise.all([
            loadRecords(),
            fetch(dataPath + "hall_of_fame.json")
        ]);
        if (!hallResponse.ok) throw new Error("Could not load hall_of_fame.json (HTTP " + hallResponse.status + ").");
        render(recordData, await hallResponse.json());
    } catch (error) {
        const pageError = document.getElementById("page-error");
        pageError.textContent = "The records could not be loaded. " + error.message;
        pageError.hidden = false;
        document.querySelectorAll(".loading-message").forEach(message => {
            message.textContent = "Records are temporarily unavailable.";
        });
    }
}

init();
