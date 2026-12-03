const records = [
    { key: "play", label: "Pokémon TCG Play!", file: "tcg_play.json", color: "play", mark: "P!" },
    { key: "live", label: "Pokémon TCG Live", file: "tcg_live.json", color: "live", mark: "L" },
    { key: "pocket", label: "Pokémon TCG Pocket", file: "tcg_pocket.json", color: "pocket", mark: "P" }
];

const dataPath = "source/data/";

function makeElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
}

function displayValue(value, fallback = "—") {
    return value === null || value === undefined || value === "" ? fallback : String(value);
}

function makeFormatCard(record, data) {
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

    card.append(top, username, rank, stats, footer);
    return card;
}

function makeHallEvent(event) {
    const item = makeElement("article", "hall-event");
    const marker = makeElement("span", "event-marker", "✦");
    marker.setAttribute("aria-hidden", "true");
    const detail = makeElement("div", "event-detail");
    detail.append(
        makeElement("h3", "", displayValue(event.name, "TCG milestone")),
        makeElement("p", "", [event.division, event.qualification_period].filter(Boolean).join(" · "))
    );
    const result = makeElement("div", "event-result");
    result.append(
        makeElement("span", "event-points", displayValue(event.points, "—")),
        makeElement("span", "event-result-label", "Championship points")
    );
    item.append(marker, detail, result);
    if (event.ranking) {
        result.append(makeElement("span", "event-ranking", "Ranking: " + event.ranking));
    }
    return item;
}

function makeDeckCard(deck, format) {
    const card = makeElement("article", "deck-card " + format.color);
    const icon = makeElement("span", "deck-symbol", format.mark);
    icon.setAttribute("aria-hidden", "true");
    const body = makeElement("div", "deck-card-body");
    const cards = Array.isArray(deck.cards) ? deck.cards : [];
    body.append(
        makeElement("span", "deck-format", format.label),
        makeElement("h3", "", displayValue(deck.name, "Untitled deck")),
        makeElement("p", "", cards.length + (cards.length === 1 ? " card entry" : " card entries"))
    );
    card.append(icon, body);
    return card;
}

async function loadRecords() {
    const data = await Promise.all(records.map(async record => {
        const response = await fetch(dataPath + record.file);
        if (!response.ok) throw new Error("Could not load " + record.file + " (HTTP " + response.status + ").");
        return [record.key, await response.json()];
    }));
    return Object.fromEntries(data);
}

function render(recordsByKey, hallOfFame) {
    const formatGrid = document.getElementById("format-grid");
    const deckGrid = document.getElementById("deck-grid");
    const eventList = document.getElementById("hall-events");
    const allDecks = [];

    formatGrid.replaceChildren();
    records.forEach(record => {
        const data = recordsByKey[record.key] || {};
        formatGrid.append(makeFormatCard(record, data));
        (Array.isArray(data.decks) ? data.decks : []).forEach(deck => allDecks.push({ deck, record }));
    });

    deckGrid.replaceChildren();
    document.getElementById("format-count").textContent = String(records.length);
    document.getElementById("deck-count").textContent = String(allDecks.length);
    if (allDecks.length) {
        allDecks.forEach(({ deck, record }) => deckGrid.append(makeDeckCard(deck, record)));
    } else {
        const empty = makeElement("div", "empty-state");
        empty.append(
            makeElement("span", "empty-state-icon", "✳"),
            makeElement("h3", "", "The next list is still in the works."),
            makeElement("p", "", "Deck lists will appear here as they are added to the record.")
        );
        deckGrid.append(empty);
    }

    eventList.replaceChildren();
    const playMetadata = recordsByKey.play && recordsByKey.play.metadata || {};
    const playEvents = Array.isArray(playMetadata.events) ? playMetadata.events : [];
    const events = playEvents.concat(Array.isArray(hallOfFame) ? hallOfFame : []);
    if (events.length) {
        events.forEach(event => eventList.append(makeHallEvent(event)));
    } else {
        eventList.append(makeElement("p", "empty-event", "No milestones have been added just yet."));
    }

    document.getElementById("player-name").textContent = playMetadata.username
        ? playMetadata.username.toUpperCase() + " / PLAYER RECORD"
        : "PLAYER RECORD";
    const updateDates = events.map(event => event.last_updated).filter(Boolean);
    document.getElementById("last-updated").textContent = updateDates.length
        ? "LAST UPDATED " + updateDates[0].toUpperCase()
        : "A RECORD IN PROGRESS";
}

async function init() {
    try {
        const [recordData, hallResponse] = await Promise.all([
            loadRecords(),
            fetch(dataPath + "hall_of_fame.json")
        ]);
        if (!hallResponse.ok) throw new Error("Could not load hall_of_fame.json (HTTP " + hallResponse.status + ").");
        render(recordData, await hallResponse.json());
    } catch (error) {
        document.getElementById("format-grid").replaceChildren(
            makeElement("p", "load-error", "The records could not be loaded. " + error.message)
        );
        document.getElementById("hall-events").replaceChildren();
        document.getElementById("deck-grid").replaceChildren();
        const pageError = document.getElementById("page-error");
        pageError.textContent = "Please refresh the page or try again later.";
        pageError.hidden = false;
    }
}

init();
