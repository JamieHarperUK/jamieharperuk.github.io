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
        makeElement("span", "rank-stage", [ranked.ladder, ranked.stage].filter(Boolean).join(" · ") || "Rank details coming soon")
    );

    const stats = makeElement("div", "format-stats");
    const statValues = [];
    if (metadata.level && typeof metadata.level === "object") {
        statValues.push(
            ["Level", level.level === undefined ? "—" : displayValue(level.level)],
            ["Experience", level.experience === undefined ? "—" : displayValue(level.experience)]
        );
    }
    if (ranked.points !== undefined && ranked.points !== null) {
        statValues.push(["Rank points", displayValue(ranked.points)]);
    }
    if (statValues.length) stats.style.gridTemplateColumns = "repeat(" + statValues.length + ", 1fr)";
    statValues.forEach(([label, value]) => {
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

    card.append(top, username, rank);
    if (statValues.length) card.append(stats);
    card.append(footer);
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
    const card = makeElement("button", "deck-card " + format.color);
    card.type = "button";
    card.addEventListener("click", () => openDeckDialog(deck, format));
    const icon = makeElement("span", "deck-symbol", format.mark);
    icon.setAttribute("aria-hidden", "true");
    const body = makeElement("span", "deck-card-body");
    const cards = Array.isArray(deck.cards) ? deck.cards : [];
    const totalCards = cards.reduce((total, item) => {
        const quantity = Number(item && item.quantity);
        return total + (Number.isFinite(quantity) && quantity > 0 ? quantity : 1);
    }, 0);
    body.append(
        makeElement("span", "deck-format", format.label),
        makeElement("span", "deck-card-name", displayValue(deck.name, "Untitled deck")),
        makeElement("span", "deck-card-count", totalCards + (totalCards === 1 ? " card" : " cards"))
    );
    const artwork = makeElement("span", "deck-art");
    const illustratedCards = cards.filter(item => localCardImage(item, format)).slice(0, 4);
    illustratedCards.forEach(item => {
        const image = makeElement("img", "", "");
        image.src = localCardImage(item, format);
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

function localCardImage(card, format) {
    const imageUrl = String(card && card.imageUrl || "").replace(/\\/g, "/");
    const prefix = "source/images/" + format.key + "/";
    return imageUrl.startsWith(prefix) && !imageUrl.includes("..") ? imageUrl : "";
}

function cardTotal(cards) {
    return cards.reduce((total, item) => {
        const quantity = Number(item && item.quantity);
        return total + (Number.isFinite(quantity) && quantity > 0 ? quantity : 1);
    }, 0);
}

function cardCategory(card) {
    if (card && ("stage" in card || "hp" in card || Array.isArray(card.attacks))) return "Pokémon";
    if (card && ("additionalInfo" in card || ["Item", "Supporter", "Pokémon Tool", "Stadium", "Technical Machine"].includes(card.type))) return "Trainer";
    return "Energy";
}

function appendDetail(container, label, value) {
    if (value === undefined || value === null || value === "") return;
    if (Array.isArray(value) && !value.length) return;
    const detail = makeElement("div", "published-detail");
    detail.append(makeElement("span", "published-detail-label", label));
    detail.append(makeElement("p", "", Array.isArray(value) ? value.join(", ") : String(value)));
    container.append(detail);
}

function energyCosts(attack) {
    if (Array.isArray(attack.energyCost)) return attack.energyCost.map(String).filter(Boolean);
    return typeof attack.energyCost === "string"
        ? attack.energyCost.split(",").map(value => value.trim()).filter(Boolean)
        : [];
}

function openDeckDialog(deck, format) {
    const cards = Array.isArray(deck.cards) ? deck.cards : [];
    const totalCards = cardTotal(cards);
    document.getElementById("published-deck-format").textContent = format.label;
    document.getElementById("published-deck-title").textContent = displayValue(deck.name, "Untitled deck");
    document.getElementById("published-deck-count").textContent = totalCards + " card" + (totalCards === 1 ? "" : "s") + " total";
    const list = document.getElementById("published-deck-cards");
    list.replaceChildren();
    if (!cards.length) {
        list.append(makeEmptyState("No cards in this deck.", "Add cards to this deck in the manager to see its list here."));
    } else {
        cards.forEach(card => {
            const button = makeElement("button", "published-card");
            button.type = "button";
            const imageUrl = localCardImage(card, format);
            if (imageUrl) {
                const image = makeElement("img", "published-card-image", "");
                image.src = imageUrl;
                image.alt = "";
                image.loading = "lazy";
                button.append(image);
            } else {
                button.append(makeElement("span", "published-card-placeholder", "✦"));
            }
            const info = makeElement("span", "published-card-info");
            info.append(
                makeElement("span", "published-card-name", displayValue(card.name, "Unnamed card")),
                makeElement("span", "published-card-meta", [cardCategory(card), card.type].filter(Boolean).join(" · ")),
                makeElement("span", "published-card-quantity", "Quantity: " + displayValue(card.quantity, "1"))
            );
            button.append(info, makeElement("span", "published-card-arrow", "↗"));
            button.addEventListener("click", () => openPublishedCardDialog(card, format));
            list.append(button);
        });
    }
    document.getElementById("published-deck-dialog").showModal();
}

function openPublishedCardDialog(card, format) {
    const dialog = document.getElementById("published-card-dialog");
    const content = document.getElementById("published-card-content");
    content.replaceChildren();
    const imageUrl = localCardImage(card, format);
    if (imageUrl) {
        const image = makeElement("img", "published-card-detail-image", "");
        image.src = imageUrl;
        image.alt = displayValue(card.name, "Card artwork");
        content.append(image);
    }

    const details = makeElement("div", "published-card-details");
    details.append(
        makeElement("span", "published-deck-format", format.label + " · " + cardCategory(card)),
        makeElement("h2", "published-card-title", displayValue(card.name, "Unnamed card"))
    );
    appendDetail(details, "Card type", card.type);
    appendDetail(details, "Quantity in deck", displayValue(card.quantity, "1"));
    appendDetail(details, "Stage", card.stage);
    appendDetail(details, "HP", card.hp);
    appendDetail(details, "Ability", card.ability);
    appendDetail(details, "Effect / rules text", card.effect);
    appendDetail(details, "Additional information", card.additionalInfo);
    appendDetail(details, "Weakness", card.weakness);
    appendDetail(details, "Retreat cost", card.retreat);

    if (Array.isArray(card.attacks) && card.attacks.length) {
        const attacks = makeElement("section", "published-attacks");
        attacks.append(makeElement("h3", "", "Attacks"));
        card.attacks.forEach(attack => {
            const item = makeElement("article", "published-attack");
            const heading = makeElement("div", "published-attack-heading");
            heading.append(
                makeElement("h4", "", displayValue(attack.name, "Attack")),
                makeElement("span", "published-attack-damage", attack.damage === undefined || attack.damage === "" ? "Damage —" : "Damage " + attack.damage)
            );
            item.append(heading);
            const costs = energyCosts(attack);
            const costList = makeElement("div", "published-energy-cost");
            costList.append(makeElement("span", "published-detail-label", "Energy cost"));
            if (costs.length) {
                const badges = makeElement("span", "energy-cost-badges");
                costs.forEach(cost => badges.append(makeElement("span", "energy-cost-badge", cost)));
                costList.append(badges);
            } else {
                costList.append(makeElement("span", "published-no-cost", "Not specified"));
            }
            item.append(costList);
            if (attack.effect) item.append(makeElement("p", "published-attack-effect", attack.effect));
            attacks.append(item);
        });
        details.append(attacks);
    }
    content.append(details);
    dialog.showModal();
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
