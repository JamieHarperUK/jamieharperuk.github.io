const records = [
    { key: "live", label: "Pokémon TCG Live", file: "tcg_live.json", color: "live", mark: "L" },
    { key: "pocket", label: "Pokémon TCG Pocket", file: "tcg_pocket.json", color: "pocket", mark: "P" },
    { key: "play", label: "Pokémon TCG Play!", file: "tcg_play.json", color: "play", mark: "P!" }
];

const pokemmoFormat = { key: "pokemmo", label: "PokeMMO", color: "pokemmo", mark: "MMO" };

const dataPath = "source/data/";
let cardLibrary = { cards: { live: [], pocket: [], play: [] } };

function legacyLibraryCardId(format, index, card) {
    const identity = [format, index, card.name || "", card.imageUrl || ""].join("|");
    let hash = 2166136261;
    for (let position = 0; position < identity.length; position += 1) {
        hash = Math.imul(hash ^ identity.charCodeAt(position), 16777619);
    }
    return "legacy-" + format + "-" + (hash >>> 0).toString(36);
}
const siteSocials = {
    // Data for dynamic social modals.
    /*
        - If 1 or more of a social's elements are set then the relevant icon shows in footer.
        - Clicking the icon opens a small modal.
        - If JUST the Username is set, then there is ONLY a button to copy it to clipboard.
        - If Username AND URL are set, then there is a button to copy the username AND a button to open the URL in a new tab.
    */
    twitter: { username: "JamieHarperUK", url: "https://twitter.com/JamieHarperUK" },
    facebook: { username: null, url: null },
    instagram: { username: null, url: null },
    discord: { username: "netninja1", url: null }
};
const routeTitles = {
    "/": "Pokémon journey — Jamie Harper",
    "/formats/live": "Pokémon TCG Live — Jamie Harper",
    "/formats/pocket": "Pokémon TCG Pocket — Jamie Harper",
    "/formats/play": "Pokémon TCG Play! — Jamie Harper",
    "/pokemmo": "PokeMMO — Jamie Harper",
    "/hall-of-fame": "Hall of Fame — Jamie Harper",
    "/decks": "Deck archive — Jamie Harper",
    "/disclaimer": "Disclaimer — Pokémon journey"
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

const socialPlatforms = {
    twitter: { name: "X / Twitter", icon: "X" },
    facebook: { name: "Facebook", icon: "f" },
    instagram: { name: "Instagram", icon: "◎" },
    discord: { name: "Discord", icon: "D" }
};

function getSocialDetails(social) {
    const username = typeof social.username === "string" ? social.username.trim() : "";
    const rawUrl = typeof social.url === "string" ? social.url.trim() : "";
    let url = "";
    if (rawUrl) {
        const link = document.createElement("a");
        link.href = rawUrl;
        if (link.protocol === "http:" || link.protocol === "https:") url = link.href;
    }
    return { username, url };
}

function openSiteSocialDialog(key) {
    const platform = socialPlatforms[key];
    const details = getSocialDetails(siteSocials[key]);
    const dialog = document.getElementById("social-dialog");
    const username = document.getElementById("social-dialog-username");
    const actions = document.getElementById("social-dialog-actions");
    const status = document.getElementById("social-dialog-status");

    document.getElementById("social-dialog-title").textContent = platform.name;
    username.replaceChildren();
    actions.replaceChildren();
    status.textContent = "";

    if (details.username) {
        username.append(
            document.createTextNode("Username: "),
            makeElement("code", "", details.username)
        );
        const copyButton = makeElement("button", "social-dialog-action", "Copy username");
        copyButton.type = "button";
        copyButton.addEventListener("click", () => {
            if (!navigator.clipboard || !navigator.clipboard.writeText) {
                status.textContent = "Clipboard access is unavailable. Select the username above to copy it.";
                return;
            }
            navigator.clipboard.writeText(details.username).then(
                () => { status.textContent = "Username copied."; },
                () => { status.textContent = "Could not copy automatically. Select the username above to copy it."; }
            );
        });
        actions.append(copyButton);
    }

    if (details.url) {
        const profileLink = makeElement("a", "social-dialog-action", "Open profile");
        profileLink.href = details.url;
        profileLink.target = "_blank";
        profileLink.rel = "noopener noreferrer";
        actions.append(profileLink);
    }

    dialog.showModal();
}

function initSiteSocials() {
    const container = document.querySelector(".social-icons");
    const dialog = document.getElementById("social-dialog");
    container.replaceChildren();

    Object.entries(siteSocials).forEach(([key, social]) => {
        const platform = socialPlatforms[key];
        const details = getSocialDetails(social);
        if (!platform || (!details.username && !details.url)) return;

        const button = makeElement("button", "social-icon");
        button.type = "button";
        button.setAttribute("aria-label", "View " + platform.name + " details");
        button.append(makeElement("span", "", platform.icon));
        button.addEventListener("click", () => openSiteSocialDialog(key));
        container.append(button);
    });

    document.getElementById("social-dialog-close").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => {
        if (event.target === dialog) dialog.close();
    });
}

function makeOrganiserDetails(event) {
    const name = String(event.organiser || "").trim();
    if (!name) return null;

    const details = makeElement("p", "event-organiser");
    const url = String(event.organiser_url || "").trim();
    if (url) {
        const link = makeElement("a", "", name);
        link.href = url;
        if (link.protocol === "http:" || link.protocol === "https:") {
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            details.append(link);
            return details;
        }
    }

    details.textContent = name;
    return details;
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

function makePokeMMOFormatCard(data) {
    const regions = Array.isArray(data.regions) ? data.regions : [];
    const tournamentCount = regions.reduce((total, region) =>
        total + (Array.isArray(region.tournaments) ? region.tournaments.length : 0), 0);
    const card = makeElement("article", "format-card pokemmo-format-card");
    const top = makeElement("div", "format-card-top");
    top.append(
        makeElement("span", "format-mark", pokemmoFormat.mark),
        makeElement("span", "format-label", "Pokémon MMO adventure")
    );
    const title = makeElement("h3", "pokemmo-format-title", "PokeMMO");
    const description = makeElement("p", "pokemmo-format-description", "Regional teams, gym badges, and tournament records.");
    const stats = makeElement("div", "format-stats");
    [
        ["Regions", regions.length],
        ["Tournaments", tournamentCount]
    ].forEach(([label, value]) => {
        const stat = makeElement("div", "format-stat");
        stat.append(makeElement("span", "format-stat-value", String(value)), makeElement("span", "format-stat-label", label));
        stats.append(stat);
    });
    stats.style.gridTemplateColumns = "repeat(2, 1fr)";
    const link = makeElement("a", "format-card-link", "Open journey ↗");
    link.href = "#/pokemmo";
    card.append(top, title, description, stats, link);
    return card;
}

function makePokeMMOBadge(region, badgeId) {
    const catalogue = pokemmo_regions[region.regionKey];
    const badge = catalogue && catalogue.badges.find(item => item.id === badgeId);
    const item = makeElement("div", "pokemmo-badge");
    if (badge && badge.image) {
        const image = makeElement("img", "", "");
        image.src = badge.image;
        image.alt = "";
        item.append(image);
    } else {
        item.append(makeElement("span", "pokemmo-badge-mark", "✦"));
    }
    item.append(makeElement("span", "pokemmo-badge-name", badge ? badge.name : String(badgeId)));
    return item;
}

function makePokeMMORegion(region) {
    const card = makeElement("article", "pokemmo-region-card");
    const header = makeElement("div", "pokemmo-region-heading");
    const regionName = displayValue(region.name, "Unnamed region");
    const regionConfig = pokemmo_regions[region.regionKey];
    const knownBadges = regionConfig ? regionConfig.badges.length : 0;
    const acquiredBadges = Array.isArray(region.badges) ? region.badges : [];
    const party = Array.isArray(region.party) ? region.party : [];
    const tournaments = Array.isArray(region.tournaments) ? region.tournaments : [];
    header.append(
        makeElement("div", "pokemmo-region-title", regionName),
        makeElement("p", "pokemmo-region-summary",
            party.length + " / 6 party Pokémon · " + acquiredBadges.length +
            (knownBadges ? " / " + knownBadges : "") + " badges · " + tournaments.length +
            (tournaments.length === 1 ? " tournament" : " tournaments"))
    );
    card.append(header);

    const partySection = makeElement("section", "pokemmo-region-section");
    partySection.append(makeElement("h3", "", "Active party"));
    const partyGrid = makeElement("div", "pokemmo-party-grid");
    for (let index = 0; index < 6; index += 1) {
        const pokemon = party[index];
        const item = makeElement("article", "pokemmo-party-member" + (pokemon ? "" : " is-empty"));
        item.append(makeElement("span", "pokemmo-party-slot", "PARTY " + String(index + 1).padStart(2, "0")));
        if (pokemon) {
            item.append(makeElement("h4", "", displayValue(pokemon.nickname || pokemon.species, "Unnamed Pokémon")));
            if (pokemon.nickname && pokemon.species && pokemon.nickname !== pokemon.species) {
                item.append(makeElement("p", "pokemmo-species", pokemon.species));
            }
            if (pokemon.level !== null && pokemon.level !== undefined && pokemon.level !== "") {
                item.append(makeElement("p", "pokemmo-level", "Level " + pokemon.level));
            }
            const moves = Array.isArray(pokemon.moves) ? pokemon.moves.filter(Boolean) : [];
            if (moves.length) {
                const moveList = makeElement("ul", "pokemmo-moves");
                moves.forEach(move => moveList.append(makeElement("li", "", move)));
                item.append(moveList);
            }
        } else {
            item.append(makeElement("p", "", "Open party slot"));
        }
        partyGrid.append(item);
    }
    partySection.append(partyGrid);
    card.append(partySection);

    const badgeSection = makeElement("section", "pokemmo-region-section");
    const badgeHeading = makeElement("div", "pokemmo-section-heading");
    badgeHeading.append(
        makeElement("h3", "", "Acquired badges"),
        makeElement("span", "pokemmo-count", String(acquiredBadges.length) + (knownBadges ? " / " + knownBadges : ""))
    );
    badgeSection.append(badgeHeading);
    if (acquiredBadges.length) {
        const badgeGrid = makeElement("div", "pokemmo-badge-grid");
        acquiredBadges.forEach(badgeId => badgeGrid.append(makePokeMMOBadge(region, badgeId)));
        badgeSection.append(badgeGrid);
    } else {
        badgeSection.append(makeElement("p", "pokemmo-empty-copy", "No badges recorded yet."));
    }
    card.append(badgeSection);

    const tournamentSection = makeElement("section", "pokemmo-region-section");
    tournamentSection.append(makeElement("h3", "", "Tournament record"));
    if (tournaments.length) {
        const tournamentList = makeElement("div", "pokemmo-tournament-list");
        tournaments.forEach(tournament => {
            const item = makeElement("article", "pokemmo-tournament");
            item.append(
                makeElement("div", "pokemmo-tournament-title", displayValue(tournament.name, "Untitled tournament")),
                makeElement("p", "pokemmo-tournament-meta",
                    [tournament.date, tournament.format, tournament.result].filter(Boolean).join(" · "))
            );
            if (tournament.notes) item.append(makeElement("p", "pokemmo-tournament-notes", tournament.notes));
            tournamentList.append(item);
        });
        tournamentSection.append(tournamentList);
    } else {
        tournamentSection.append(makeElement("p", "pokemmo-empty-copy", "No tournament results recorded yet."));
    }
    card.append(tournamentSection);
    return card;
}

function renderPokeMMO(data) {
    const container = document.getElementById("pokemmo-region-list");
    const regions = data && Array.isArray(data.regions) ? data.regions : [];
    container.replaceChildren();
    if (!regions.length) {
        container.append(makeEmptyState(
            "Your regional journey starts here.",
            "Create a region in the manager to add its party, badges, and tournament record."
        ));
        return;
    }
    regions.forEach(region => container.append(makePokeMMORegion(region)));
}

function makeHallEvent(event, isMilestone = false) {
    const item = makeElement("article", "hall-event");
    const marker = makeElement("span", "event-marker", "✦");
    marker.setAttribute("aria-hidden", "true");
    const detail = makeElement("div", "event-detail");
    const organiserDetails = makeOrganiserDetails(event);
    detail.append(
        makeElement("h3", "", displayValue(event.name || event.title, "TCG milestone"))
    );
    if (organiserDetails) detail.append(organiserDetails);
    detail.append(
        makeElement("p", "", [
            isMilestone ? event.format : event.division,
            isMilestone ? event.description : event.qualification_period
        ].filter(Boolean).join(" · "))
    );
    detail.append(
        isMilestone ? makeElement("p", "", event.date) || makeElement("p", "", event.last_updated) : makeElement("p", "", event.qualification_period)
    );

    // if (isMilestone && event.description) detail.append(makeElement("p", "event-description", event.description));
    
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

function resolveDeckCard(deckCard, format) {
    if (!deckCard || typeof deckCard !== "object" || !deckCard.cardId) return deckCard || {};
    const formatCards = cardLibrary.cards[format.key] || [];
    const libraryCard = formatCards.find(card => card.id === deckCard.cardId);
    if (!libraryCard) {
        return {
            ...deckCard,
            name: "Unavailable library card",
            type: "Missing card",
            effect: "This deck references a card that is no longer in the " + format.label + " library."
        };
    }
    return { ...libraryCard, quantity: deckCard.quantity };
}

function makeDeckCard(deck, format) {
    const card = makeElement("button", "deck-card " + format.color);
    card.type = "button";
    card.addEventListener("click", () => openDeckDialog(deck, format));
    const icon = makeElement("span", "deck-symbol", format.mark);
    icon.setAttribute("aria-hidden", "true");
    const body = makeElement("span", "deck-card-body");
    const cards = (Array.isArray(deck.cards) ? deck.cards : []).map(item => resolveDeckCard(item, format));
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
    const cards = (Array.isArray(deck.cards) ? deck.cards : []).map(item => resolveDeckCard(item, format));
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
    if (!imageUrl) details.style.gridColumn = "1 / -1";
    details.append(
        makeElement("span", "published-deck-format", format.label + " · " + cardCategory(card)),
        makeElement("h2", "published-card-title", displayValue(card.name, "Unnamed card"))
    );
    appendDetail(details, "Card type", card.type);
    if (card.quantity !== undefined) appendDetail(details, "Quantity in deck", displayValue(card.quantity, "1"));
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

function openPublishedLibraryDialog(format) {
    const cards = cardLibrary.cards[format.key] || [];
    document.getElementById("published-library-format").textContent = format.label;
    document.getElementById("published-library-count").textContent =
        cards.length + (cards.length === 1 ? " card" : " cards");
    const list = document.getElementById("published-library-cards");
    list.replaceChildren();
    if (!cards.length) {
        list.append(makeEmptyState("No cards in the library yet.", "Cards for this format will appear here when added in the manager."));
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
                makeElement("span", "published-card-meta", [cardCategory(card), card.type].filter(Boolean).join(" · "))
            );
            button.append(info, makeElement("span", "published-card-arrow", "↗"));
            button.addEventListener("click", () => openPublishedCardDialog(card, format));
            list.append(button);
        });
    }
    document.getElementById("published-library-dialog").showModal();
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

function render(recordsByKey, hallOfFame, pokemmoData) {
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
    homeFormatGrid.append(makePokeMMOFormatCard(pokemmoData));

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

    document.getElementById("format-count").textContent = String(records.length + 1);
    renderPokeMMO(pokemmoData);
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
    const formatsMenu = document.getElementById("formats-menu");
    const onFormatRoute = activeRoute.startsWith("/formats/") || activeRoute === "/pokemmo";
    formatsMenu.open = false;
    if (onFormatRoute) {
        document.getElementById("formats-menu-toggle").setAttribute("aria-current", "page");
    } else {
        document.getElementById("formats-menu-toggle").removeAttribute("aria-current");
    }

    document.title = routeTitles[activeRoute] || "Page not found — Pokémon journey";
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
    initSiteSocials();
    try {
        const [recordData, hallResponse, pokemmoResponse, cardLibraryResponse] = await Promise.all([
            loadRecords(),
            fetch(dataPath + "hall_of_fame.json"),
            fetch(dataPath + "pokemmo.json"),
            fetch(dataPath + "card_library.json")
        ]);
        if (!hallResponse.ok) throw new Error("Could not load hall_of_fame.json (HTTP " + hallResponse.status + ").");
        if (!pokemmoResponse.ok) throw new Error("Could not load pokemmo.json (HTTP " + pokemmoResponse.status + ").");
        if (!cardLibraryResponse.ok) throw new Error("Could not load card_library.json (HTTP " + cardLibraryResponse.status + ").");
        const pokemmoData = await pokemmoResponse.json();
        if (!pokemmoData || !Array.isArray(pokemmoData.regions) ||
            !pokemmoData.regions.every(region =>
                region && typeof region === "object" && !Array.isArray(region) &&
                typeof region.regionKey === "string" && typeof region.name === "string" &&
                Array.isArray(region.badges) && Array.isArray(region.party) &&
                Array.isArray(region.tournaments) &&
                region.party.every(pokemon => pokemon && typeof pokemon === "object" && !Array.isArray(pokemon)) &&
                region.tournaments.every(tournament =>
                    tournament && typeof tournament === "object" && !Array.isArray(tournament)))) {
            throw new Error("pokemmo.json must contain a regions array of valid region records.");
        }
        const libraryData = await cardLibraryResponse.json();
        if (!libraryData || !libraryData.metadata || typeof libraryData.metadata !== "object" ||
            !libraryData.cards || typeof libraryData.cards !== "object" || Array.isArray(libraryData.cards) ||
            !["live", "pocket", "play"].every(format =>
                Array.isArray(libraryData.cards[format]) &&
                libraryData.cards[format].every(card =>
                    card && typeof card === "object" && !Array.isArray(card)))) {
            throw new Error("card_library.json must contain card arrays for Live, Pocket, and Play.");
        }
        ["live", "pocket", "play"].forEach(format => {
            const ids = new Set();
            libraryData.cards[format].forEach((card, index) => {
                if (typeof card.id !== "string" || !card.id.trim()) {
                    card.id = legacyLibraryCardId(format, index, card);
                }
                if (ids.has(card.id)) throw new Error("Card IDs must be unique within the " + format + " library.");
                ids.add(card.id);
            });
        });
        cardLibrary = libraryData;
        render(recordData, await hallResponse.json(), pokemmoData);
    } catch (error) {
        const pageError = document.getElementById("page-error");
        pageError.textContent = "The records could not be loaded. " + error.message;
        pageError.hidden = false;
        document.querySelectorAll(".loading-message").forEach(message => {
            message.textContent = "Records are temporarily unavailable.";
        });
    }
}

document.addEventListener("click", event => {
    const button = event.target.closest("[data-card-library-format]");
    if (!button) return;
    const format = records.find(record => record.key === button.dataset.cardLibraryFormat);
    if (format) openPublishedLibraryDialog(format);
});

init();
