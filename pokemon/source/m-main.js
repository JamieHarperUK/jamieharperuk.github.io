(() => {
    "use strict";

    const CONFIG = {
        repo: "jamieharperuk/jamieharperuk.github.io",
        oauthClientId: "Ov23liJxZCIXpxYWlATm",
        oauthScope: "public_repo read:user",
        brokerUrl: "https://ghwe.oakshiftsoftware.workers.dev",
        sessionKey: "pokemon-record-editor-session",
        sessionTtlSeconds: 8 * 60 * 60,
        pokemonStages: ["Basic", "Stage 1", "Stage 2"],
        energyTypes: [
            "Grass", "Fire", "Water", "Lightning", 
            "Psychic", "Fighting", "Darkness", "Metal", 
            "Fairy", "Dragon", "Colorless", "Special"
        ],
        trainerTypes: [
            "Item", "Supporter", "Pokémon Tool", 
            "Stadium", "Technical Machine"
        ],
        regions: pokemmo_regions,
        files: [
            { key: "play", label: "Pokémon TCG Play!", path: "pokemon/source/data/tcg_play.json" },
            { key: "live", label: "Pokémon TCG Live", path: "pokemon/source/data/tcg_live.json" },
            { key: "pocket", label: "Pokémon TCG Pocket", path: "pokemon/source/data/tcg_pocket.json" },
            { key: "pokemmo", label: "PokeMMO Journey", path: "pokemon/source/data/pokemmo.json" },
            { key: "card_library", label: "Card Library", path: "pokemon/source/data/card_library.json" },
            { key: "hall", label: "Hall of Fame", path: "pokemon/source/data/hall_of_fame.json" }
        ],
        images: {
            live: [
                // Pokémon
                "0014-reshiram.png", "0019-arcanine.png", "0020-magmar.png", 
                "0022-torchic.png", "0023-combusken.png", "0024-blaziken-ex.png",
                "0027-growlithe.png", "0031-chimchar.png", "0032-monferno.png",
                "0037-team-rockets-houndour.png", "0038-team-rockets-houndoom.png",
                "0039-pecharunt-ex.png", "0048-mega-darkrai-ex.png", 
                "0049-sandshrew.png", "0050-sandslash.png", "0051-inkay.png",
                "0052-meowth-ex.png", "0055-haunter.png", "0060-carvanha.png", 
                "0061-mega-sharpedo-ex.png", "0063-absol.png", "0063-darkrai.png", 
                "0064-purrloin.png", "0065-liepard.png", "0071-zarude.png", 
                "0092-umbreon-ex.png", "0092-gastly.png", "0097-ns-zorua.png", 
                "0098-zweilous.png", "0104-gengar-ex.png", "0107-magmortar.png", 
                "0114-eevee.png", "0119-hydreigon-ex.png", "0123-mega-malamar-ex.png",
                "0130-moltres.png", "0296-makuhita.png", "0297-hariyama.png", 
                "0336-seviper.png", "0337-lunatone.png", "0338-solrock.png", 
                "0383-groudon.png", "0442-spiritomb.png", "0447-riolu.png", 
                "0448-mega-Lucario-ex.png", "0717-yveltal.png", "0848-toxel.png", 
                "0849-toxtricity.png", "1014-okidogi.png",

                // Energy
                "basic-fighting-energy.png", "basic-darkness-energy.png",
                "basic-fire-energy.png", "neo-upper-energy.png",

                // Trainer (Items)
                "trainer-item-night-stretcher.png", "trainer-item-poke-pad.png",
                "trainer-item-premium-power-pro.png", "trainer-item-switch.png",
                "trainer-item-ultra-ball.png", "training-item-fighting-gong.png",
                "trainer-item-energy-search.png", "trainer-item-potion.png",
                "trainer-item-super-potion.png", "trainer-item-blowtorch.png",
                "trainer-item-adventure-lantern.png",
                "trainer-item-buddy-buddy-poffin.png",

                // Trainer (Pokémon Tools)
                "trainer-pokemon-tool-air-balloon.png",
                "trainer-pokemon-tool-maximum-belt.png",
                "trainer-pokemon-tool-brave-bangle.png",
                "trainer-pokemon-tool-powerglass.png",
                "trainer-pokemon-tool-punk-helmet.png",
                "trainer-pokemon-tool-counter-gain.png",
                "trainer-pokemon-tool-heros-cape.png",

                // Trainer (Stadiums)
                "trainer-stadium-gravity-mountain.png", 
                "trainer-stadium-risky-ruins.png",

                // Trainer (Supporters)
                "trainer-supporter-boss-orders.png", "trainer-supporter-hilda.png",
                "trainer-supporter-judge.png",
                "trainer-supporter-brocks-scouting.png",
                "trainer-supporter-lillies-determination.png",
                "trainer-supporter-salvatore.png", "trainer-supporter-tarragon.png",
                "trainer-supporter-team-rockets-petrel.png",
                "trainer-supporter-crispin.png",
                "trainer-supporter-wallys-compassion.png", 
                "trainer-supporter-grimsleys-move.png"
            ],
            pocket: [
                // Pokémon
                "deluxe-pack-ex-0004-charmander.png",
                "deluxe-pack-ex-0146-moltres-ex.png",
                "deluxe-pack-ex-0491-darkrai-ex.png",

                "dual-fusion-0005-charmeleon.png", "dual-fusion-0006-charizard.png",
                "dual-fusion-0092-gastly.png", "dual-fusion-0093-haunter.png",
                "dual-fusion-0094-gengar.png", "dual-fusion-0336-seviper.png",
                "dual-fusion-0757-salandit.png", "dual-fusion-0758-salazzle.png",
                "dual-fusion-0827-nickit.png", "dual-fusion-0828-thievul.png",

                "everyday-wonders-0302-mega-sableye-ex.png",

                "fantastical-parade-0643-reshiram.png",

                "genetic-apex-0004-charmander.png", "genetic-apex-0023-ekans.png",
                "genetic-apex-0024-arbok.png", "genetic-apex-0109-koffing.png",
                "genetic-apex-0109-weezing.png",

                "mega-rising-0359-mega-absol-ex.png",

                "team-rockets-ambition-0109-team-rockets-koffing.png",
                "team-rockets-ambition-0110-team-rockets-weezing-ex.png",
                "team-rockets-ambition-0126-team-rockets-magmar.png",
                "team-rockets-ambition-0228-team-rockets-houndour.png",
                "team-rockets-ambition-0229-team-rockets-houndoom.png",
                "team-rockets-ambition-0352-team-rockets-kecleon.png",
                "team-rockets-ambition-0676-team-rockets-furfrou.png",

                // Trainers
                "dual-fusion-sweet-honey.png", "dual-fusion-max-repel.png",

                "fantastical-parade-lucky-ice-pop.png",

                "mega-rising-copycat.png",

                "promo-a-poke-ball.png", "promo-a-potion.png",
                "promo-a-professors-research.png", "promo-a-x-speed.png",

                "space-time-smackdown-rocky-helmet.png",
                "space-time-smackdown-cyrus.png"
            ]
        }
    };
    const els = {
        login: document.getElementById("login-button"),
        logout: document.getElementById("logout-button"),
        account: document.getElementById("auth-account"),
        authStatus: document.getElementById("auth-status"),
        device: document.getElementById("device-instructions"),
        deviceCode: document.getElementById("device-code"),
        deviceLink: document.getElementById("device-link"),
        editorPanel: document.getElementById("editor-panel"),
        fileSelect: document.getElementById("file-select"),
        load: document.getElementById("load-button"),
        fileMeta: document.getElementById("file-meta"),
        editor: document.getElementById("record-editor"),
        editorTitle: document.getElementById("editor-heading"),
        dirty: document.getElementById("dirty-state"),
        save: document.getElementById("save-button"),
        discard: document.getElementById("discard-button"),
        editorStatus: document.getElementById("editor-status"),
        profilePanel: document.getElementById("profile-panel"),
        profileSummary: document.getElementById("profile-summary"),
        eventPanel: document.getElementById("event-panel"),
        eventTitle: document.getElementById("event-panel-title"),
        eventList: document.getElementById("event-list"),
        hallPanel: document.getElementById("hall-panel"),
        hallList: document.getElementById("hall-list"),
        deckPanel: document.getElementById("deck-panel"),
        deckTitle: document.getElementById("deck-panel-title"),
        deckList: document.getElementById("deck-list"),
        pokemmoPanel: document.getElementById("pokemmo-panel"),
        pokemmoRegionList: document.getElementById("pokemmo-region-list"),
        pokemmoRegionDialog: document.getElementById("pokemmo-region-dialog"),
        pokemmoRegionForm: document.getElementById("pokemmo-region-form"),
        pokemmoRegionTemplate: document.getElementById("pokemmo-region-template"),
        pokemmoBadgeEditor: document.getElementById("pokemmo-badge-editor"),
        pokemmoPokemonEditor: document.getElementById("pokemmo-pokemon-editor"),
        pokemmoTournamentList: document.getElementById("pokemmo-tournament-editor-list"),
        pokemmoTournamentDialog: document.getElementById("pokemmo-tournament-dialog"),
        pokemmoTournamentForm: document.getElementById("pokemmo-tournament-form"),
        profileDialog: document.getElementById("profile-dialog"),
        profileForm: document.getElementById("profile-form"),
        profileFields: document.getElementById("profile-fields"),
        eventDialog: document.getElementById("event-dialog"),
        eventForm: document.getElementById("event-form"),
        deckDialog: document.getElementById("deck-dialog"),
        deckForm: document.getElementById("deck-form"),
        cardDialog: document.getElementById("card-dialog"),
        cardForm: document.getElementById("card-form"),
        draftCards: document.getElementById("draft-card-list"),
        imageGallery: document.getElementById("image-gallery"),
        imageLabel: document.getElementById("image-library-label"),
        attackList: document.getElementById("attack-list"),
        cardLibraryPanel: document.getElementById("card-library-panel"),
        cardLibraryList: document.getElementById("manager-card-library-list"),
        cardPickerDialog: document.getElementById("card-picker-dialog"),
        cardPickerList: document.getElementById("card-picker-list"),
        managerLibraryDialog: document.getElementById("manager-card-library-dialog"),
        managerLibraryView: document.getElementById("manager-card-library-view"),
        managerCardDetailDialog: document.getElementById("manager-card-detail-dialog"),
        managerCardDetailContent: document.getElementById("manager-card-detail-content")
    };
    const state = {
        token: "",
        expiresAt: 0,
        branch: "",
        currentFile: null,
        currentSha: "",
        data: null,
        originalText: "",
        busy: false,
        eventIndex: -1,
        deckIndex: -1,
        cardIndex: -1,
        pokemmoRegionIndex: -1,
        pokemmoDraft: null,
        tournamentIndex: -1,
        draftDeck: null,
        selectedImage: "",
        libraryFormat: "live",
        libraryViewFormat: "live",
        cardMode: "library",
        cardLibraryCache: null,
        draggedItem: null
    };
    const knownCardFields = new Set([
        "id", "name", "quantity", "imageUrl", "stage", "type", "hp", "ability",
        "attacks", "weakness", "resistance", "retreat", "effect", "additionalInfo"
    ]);

    function setStatus(element, message, kind) {
        element.textContent = message;
        element.dataset.kind = kind || "info";
        element.classList.remove("manager-hidden");
    }

    function setBusy(busy) {
        state.busy = busy;
        els.login.disabled = busy;
        els.logout.disabled = busy;
        els.load.disabled = busy || !state.token;
        els.fileSelect.disabled = busy;
        els.save.disabled = busy || !state.currentSha || !isDirty();
        els.discard.disabled = busy || !state.currentSha || !isDirty();
        document.getElementById("edit-profile-button").disabled = busy;
        document.getElementById("add-event-button").disabled = busy;
        document.getElementById("add-hall-button").disabled = busy;
        document.getElementById("add-deck-button").disabled = busy;
        document.getElementById("add-pokemmo-region-button").disabled = busy;
        document.getElementById("add-library-card-button").disabled = busy;
        document.getElementById("view-manager-library-button").disabled = busy;
        document.getElementById("view-card-library-button").disabled = busy;
        document.querySelectorAll("[data-library-tab]").forEach(button => button.disabled = busy);
    }

    function clone(value) {
        return JSON.parse(JSON.stringify(value));
    }

    function formatDateNow() {
        return new Intl.DateTimeFormat("en-GB", {
            day: "numeric", month: "short", year: "numeric",
            hour: "numeric", minute: "2-digit"
        }).format(new Date());
    }

    function serializeData() {
        return JSON.stringify(state.data, null, 2) + "\n";
    }

    function isDirty() {
        return state.data !== null && serializeData() !== state.originalText;
    }

    function updateDirtyState() {
        const dirty = isDirty();
        els.dirty.textContent = dirty ? "Unsaved changes" : "No unsaved changes";
        els.dirty.style.color = dirty ? "var(--yellow)" : "";
        els.save.disabled = state.busy || !state.currentSha || !dirty;
        els.discard.disabled = state.busy || !state.currentSha || !dirty;
    }

    function safeLocalImage(imageUrl, formatKey) {
        const normalized = String(imageUrl || "").replace(/\\/g, "/");
        if (formatKey === "card_library") formatKey = state.libraryFormat;
        if (!["live", "pocket", "play"].includes(formatKey)) return "";
        if (!normalized.startsWith("source/images/" + formatKey + "/") || normalized.includes("..")) return "";
        const file = normalized.slice(("source/images/" + formatKey + "/").length);
        return (CONFIG.images[formatKey] || []).includes(file) ? normalized : "";
    }

    function imageName(file) {
        return file.replace(/\.png$/i, "").replace(/^\d{4}-/, "").replace(/-/g, " ")
            .replace(/\b[a-z]/g, character => character.toUpperCase());
    }

    function makeButton(text, className, action, index) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "manager-button " + (className || "");
        button.textContent = text;
        button.dataset.action = action;
        button.dataset.index = String(index);
        return button;
    }

    function makeDragHandle(type, index, label, count) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "manager-button drag-handle";
        button.textContent = "↕";
        button.draggable = true;
        button.dataset.sortHandle = type;
        button.dataset.sortIndex = String(index);
        button.setAttribute("aria-label", "Reorder " + label + ", position " + (index + 1) + " of " + count);
        button.title = "Drag to reorder, or use the up and down arrow keys";
        return button;
    }

    function makeEmpty(title, message) {
        const empty = document.createElement("div");
        empty.className = "crm-empty";
        const strong = document.createElement("strong");
        strong.textContent = title;
        const text = document.createElement("span");
        text.textContent = message;
        empty.append(strong, text);
        return empty;
    }

    function fileIsHall() {
        return state.currentFile && state.currentFile.key === "hall";
    }

    function fileIsCardLibrary() {
        return state.currentFile && state.currentFile.key === "card_library";
    }

    function currentLibraryCards(format = state.libraryFormat, data = state.data) {
        return data && data.cards && Array.isArray(data.cards[format]) ? data.cards[format] : [];
    }

    function createLibraryCardId(cards = []) {
        let id;
        do {
            id = "card-" + Date.now().toString(36) + "-" +
                Math.random().toString(36).slice(2, 10);
        } while (cards.some(card => card.id === id));
        return id;
    }

    function legacyLibraryCardId(format, index, card) {
        const identity = [format, index, card.name || "", card.imageUrl || ""].join("|");
        let hash = 2166136261;
        for (let position = 0; position < identity.length; position += 1) {
            hash = Math.imul(hash ^ identity.charCodeAt(position), 16777619);
        }
        return "legacy-" + format + "-" + (hash >>> 0).toString(36);
    }

    function updateLibraryCount() {
        if (!fileIsCardLibrary()) return;
        state.data.metadata.card_count = ["live", "pocket", "play"]
            .reduce((total, format) => total + currentLibraryCards(format).length, 0);
    }

    async function ensureCardLibraryCache() {
        if (state.cardLibraryCache) return state.cardLibraryCache;
        const libraryFile = CONFIG.files.find(item => item.key === "card_library");
        const response = await api("/repos/" + CONFIG.repo + "/contents/" +
            libraryFile.path + "?ref=" + encodeURIComponent(state.branch));
        const result = await response.json();
        if (result.encoding !== "base64" || typeof result.content !== "string" || !result.sha) {
            throw new Error("GitHub returned an unsupported card library response.");
        }
        const library = JSON.parse(decodeBase64(result.content));
        validateFileShape(library, libraryFile);
        state.cardLibraryCache = library;
        return library;
    }

    function currentDecks() {
        return Array.isArray(state.data && state.data.decks) ? state.data.decks : [];
    }

    function currentEvents() {
        if (!state.data) return [];
        if (fileIsHall()) return Array.isArray(state.data) ? state.data : [];
        return state.currentFile.key === "play" &&
            state.data.metadata && Array.isArray(state.data.metadata.events)
            ? state.data.metadata.events
            : [];
    }

    function renderProfile() {
        const metadata = state.data.metadata || {};
        const ranked = metadata.ranked || {};
        const level = metadata.level || {};
        const details = [
            ["Username", metadata.username || "Not set"],
            ["Player ID", metadata.id || "Not listed"]
        ];
        if (metadata.level && typeof metadata.level === "object") {
            details.push(
                ["Level", level.level === undefined || level.level === null ? "Not tracked" : level.level],
                ["Experience", level.experience === undefined || level.experience === null || level.experience === "" ? "Not tracked" : level.experience]
            );
        }
        if (metadata.ranked && typeof metadata.ranked === "object") {
            details.push(
                ["Rank", [ranked.league, ranked.stage].filter(Boolean).join(" · ") || "Not tracked"],
                ["Season / ladder", ranked.ladder || "Not tracked"],
                ["Rank points", ranked.points === undefined || ranked.points === null ? "Not tracked" : ranked.points]
            );
        }
        els.profileSummary.replaceChildren();
        details.forEach(([label, value]) => {
            const item = document.createElement("div");
            item.className = "summary-item";
            const caption = document.createElement("span");
            caption.textContent = label;
            const content = document.createElement("strong");
            content.textContent = String(value);
            item.append(caption, content);
            els.profileSummary.append(item);
        });
    }

    function renderEvents(container, emptyTitle, emptyText) {
        container.replaceChildren();
        const events = currentEvents();
        if (!events.length) {
            container.append(makeEmpty(emptyTitle, emptyText));
            return;
        }
        events.forEach((event, index) => {
            const row = document.createElement("article");
            row.className = "crm-event";
            const content = document.createElement("div");
            const title = document.createElement("h3");
            title.textContent = event.name || "Untitled event";
            const summary = document.createElement("p");
            const summaryParts = fileIsHall()
                ? [event.format, event.date, event.result, event.description]
                : [event.division, event.qualification_period, event.points ? "Points: " + event.points : "", event.ranking ? "Ranking: " + event.ranking : ""];
            summary.textContent = summaryParts
                .filter(Boolean).join(" · ");
            content.append(title, summary);
            const actions = document.createElement("div");
            actions.className = "crm-item-actions";
            actions.append(
                makeButton("Edit", "", "edit-event", index),
                makeButton("Remove", "danger", "delete-event", index)
            );
            row.append(content, actions);
            container.append(row);
        });
    }

    function cardQuantity(card) {
        const quantity = Number(card && card.quantity);
        return Number.isInteger(quantity) && quantity > 0 ? quantity : 1;
    }

    function formatCardImage(card, formatKey) {
        return safeLocalImage(card && card.imageUrl, formatKey);
    }

    function cardCategory(card) {
        return inferCardKind(card) === "pokemon" ? "Pokémon" :
            inferCardKind(card) === "trainer" ? "Trainer" : "Energy";
    }

    function libraryCardById(cardId, formatKey, library = state.cardLibraryCache) {
        return library && library.cards && Array.isArray(library.cards[formatKey])
            ? library.cards[formatKey].find(card => card.id === cardId)
            : null;
    }

    function resolveDeckCard(card, formatKey) {
        if (!card || !card.cardId) return card || {};
        const libraryCard = libraryCardById(card.cardId, formatKey);
        return libraryCard ? { ...libraryCard, quantity: card.quantity } : {
            ...card,
            name: "Unavailable library card",
            type: "Missing card"
        };
    }

    function sortableItems(type) {
        return type === "library"
            ? currentLibraryCards()
            : state.draftDeck && Array.isArray(state.draftDeck.cards) ? state.draftDeck.cards : [];
    }

    function renderSortableList(type) {
        if (type === "library") {
            renderCardLibrary();
            updateDirtyState();
        } else {
            renderDraftCards();
        }
    }

    function reorderSortableItem(type, fromIndex, toIndex) {
        const items = sortableItems(type);
        if (!Number.isInteger(fromIndex) || !Number.isInteger(toIndex) ||
            fromIndex < 0 || fromIndex >= items.length || toIndex < 0 || toIndex >= items.length ||
            fromIndex === toIndex) return false;
        const item = items.splice(fromIndex, 1)[0];
        items.splice(toIndex, 0, item);
        renderSortableList(type);
        return true;
    }

    function bindSortableList(container, type, rowSelector) {
        function getRow(target) {
            return target instanceof Element ? target.closest(rowSelector) : null;
        }

        function clearDragStyles() {
            container.querySelectorAll(rowSelector).forEach(row =>
                row.classList.remove("is-dragging", "is-drop-target"));
        }

        container.addEventListener("dragstart", event => {
            const handle = event.target instanceof Element
                ? event.target.closest("[data-sort-handle]")
                : null;
            if (!handle || handle.dataset.sortHandle !== type) return;
            const row = getRow(handle);
            if (!row) return;
            state.draggedItem = { type, fromIndex: Number(row.dataset.sortIndex) };
            row.classList.add("is-dragging");
            if (event.dataTransfer) {
                event.dataTransfer.effectAllowed = "move";
                event.dataTransfer.setData("text/plain", type + ":" + state.draggedItem.fromIndex);
            }
        });

        container.addEventListener("dragover", event => {
            if (!state.draggedItem || state.draggedItem.type !== type) return;
            event.preventDefault();
            if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
            const row = getRow(event.target);
            container.querySelectorAll(rowSelector).forEach(item =>
                item.classList.toggle("is-drop-target", item === row));
        });

        container.addEventListener("drop", event => {
            if (!state.draggedItem || state.draggedItem.type !== type) return;
            event.preventDefault();
            const draggedItem = state.draggedItem;
            const row = getRow(event.target);
            let destination = row ? Number(row.dataset.sortIndex) : sortableItems(type).length;
            if (row && event.clientY > row.getBoundingClientRect().top + row.getBoundingClientRect().height / 2) {
                destination += 1;
            }
            if (draggedItem.fromIndex < destination) destination -= 1;
            const lastIndex = sortableItems(type).length - 1;
            destination = Math.max(0, Math.min(destination, lastIndex));
            state.draggedItem = null;
            clearDragStyles();
            reorderSortableItem(type, draggedItem.fromIndex, destination);
        });

        container.addEventListener("dragend", () => {
            state.draggedItem = null;
            clearDragStyles();
        });

        container.addEventListener("keydown", event => {
            const handle = event.target instanceof Element
                ? event.target.closest("[data-sort-handle]")
                : null;
            if (!handle || handle.dataset.sortHandle !== type ||
                (event.key !== "ArrowUp" && event.key !== "ArrowDown")) return;
            event.preventDefault();
            const fromIndex = Number(handle.dataset.sortIndex);
            const toIndex = fromIndex + (event.key === "ArrowUp" ? -1 : 1);
            if (reorderSortableItem(type, fromIndex, toIndex)) {
                const nextHandle = container.querySelector(
                    '[data-sort-handle="' + type + '"][data-sort-index="' + toIndex + '"]'
                );
                if (nextHandle) nextHandle.focus();
            }
        });
    }

    function renderCardLibrary() {
        document.querySelectorAll("[data-library-tab]").forEach(button => {
            const selected = button.dataset.libraryTab === state.libraryFormat;
            button.setAttribute("aria-selected", String(selected));
        });
        els.cardLibraryList.replaceChildren();
        const cards = currentLibraryCards();
        if (!cards.length) {
            els.cardLibraryList.append(makeEmpty(
                "No " + state.libraryFormat + " cards yet.",
                "Add a card to make it available for decks in this format."
            ));
            return;
        }
        cards.forEach((card, index) => {
            const row = document.createElement("article");
            row.className = "library-card-row";
            row.dataset.sortIndex = String(index);
            const imageUrl = formatCardImage(card, state.libraryFormat);
            const image = imageUrl ? document.createElement("img") : document.createElement("span");
            if (imageUrl) {
                image.src = imageUrl;
                image.alt = "";
                image.draggable = false;
            } else {
                image.className = "library-card-placeholder";
                image.textContent = "NO ART";
            }
            const details = document.createElement("div");
            const title = document.createElement("strong");
            title.textContent = card.name || "Untitled card";
            const meta = document.createElement("small");
            meta.textContent = [cardCategory(card), card.type].filter(Boolean).join(" · ");
            details.append(title, meta);
            const actions = document.createElement("div");
            actions.className = "library-card-actions";
            actions.append(
                makeDragHandle("library", index, card.name || "Untitled card", cards.length),
                makeButton("View", "", "view-library-card", index),
                makeButton("Edit", "", "edit-library-card", index),
                makeButton("Remove", "danger", "delete-library-card", index)
            );
            row.append(image, details, actions);
            els.cardLibraryList.append(row);
        });
    }

    function libraryFormatLabel(format) {
        return format === "play" ? "Play!" : format === "pocket" ? "Pocket" : "Live";
    }

    function openManagerCardDetail(card, format) {
        const content = els.managerCardDetailContent;
        content.replaceChildren();
        document.getElementById("manager-card-detail-title").textContent =
            card.name || "Card details";
        const layout = document.createElement("div");
        layout.className = "library-card-detail";
        const imageUrl = formatCardImage(card, format);
        if (imageUrl) {
            const image = document.createElement("img");
            image.src = imageUrl;
            image.alt = card.name || "Card artwork";
            layout.append(image);
        }
        const details = document.createElement("div");
        details.className = "library-card-info";
        if (!imageUrl) details.style.gridColumn = "1 / -1";
        const title = document.createElement("h3");
        title.textContent = card.name || "Unnamed card";
        const type = document.createElement("p");
        type.textContent = [libraryFormatLabel(format), cardCategory(card), card.type]
            .filter(Boolean).join(" · ");
        details.append(title, type);
        const fields = [
            ["Stage", card.stage], ["HP", card.hp], ["Ability", card.ability],
            ["Effect / rules text", card.effect], 
            ["Additional information", card.additionalInfo], ["Weakness", card.weakness], 
            ["Resistance", card.resistance], ["Retreat cost", card.retreat]
        ].filter(([, value]) => value !== undefined && value !== null && value !== "" &&
            (!Array.isArray(value) || value.length));
        if (fields.length) {
            const list = document.createElement("dl");
            fields.forEach(([label, value]) => {
                const term = document.createElement("dt");
                term.textContent = label;
                const description = document.createElement("dd");
                description.textContent = Array.isArray(value) ? value.join(", ") : String(value);
                list.append(term, description);
            });
            details.append(list);
        }
        if (Array.isArray(card.attacks) && card.attacks.length) {
            const heading = document.createElement("h3");
            heading.textContent = "Attacks";
            details.append(heading);
            card.attacks.forEach(attack => {
                const item = document.createElement("p");
                const cost = Array.isArray(attack.energyCost) ? attack.energyCost.join(", ") : attack.energyCost || "Not specified";
                item.textContent = [attack.name, "Energy: " + cost, "Damage: " + (attack.damage || "—"), attack.effect]
                    .filter(Boolean).join(" · ");
                details.append(item);
            });
        }
        layout.append(details);
        content.append(layout);
        els.managerCardDetailDialog.showModal();
    }

    function openManagerLibraryDialog(format) {
        const library = fileIsCardLibrary() ? state.data : state.cardLibraryCache;
        const cards = library && library.cards && Array.isArray(library.cards[format])
            ? library.cards[format]
            : [];
        document.getElementById("manager-card-library-title").textContent =
            libraryFormatLabel(format) + " Card Library";
        document.getElementById("manager-card-library-caption").textContent =
            cards.length + (cards.length === 1 ? " card" : " cards");
        els.managerLibraryView.replaceChildren();
        if (!cards.length) {
            els.managerLibraryView.append(makeEmpty("No cards in this library.", "Add cards in the Card Library editor to browse them here."));
        } else {
            cards.forEach((card, index) => {
                const row = document.createElement("article");
                row.className = "library-card-row";
                const imageUrl = formatCardImage(card, format);
                const image = imageUrl ? document.createElement("img") : document.createElement("span");
                if (imageUrl) {
                    image.src = imageUrl;
                    image.alt = "";
                } else {
                    image.className = "library-card-placeholder";
                    image.textContent = "NO ART";
                }
                const details = document.createElement("div");
                const title = document.createElement("strong");
                title.textContent = card.name || "Untitled card";
                const meta = document.createElement("small");
                meta.textContent = [cardCategory(card), card.type].filter(Boolean).join(" · ");
                details.append(title, meta);
                const action = makeButton("View details", "", "show-library-detail", index);
                action.dataset.format = format;
                row.append(image, details, action);
                els.managerLibraryView.append(row);
            });
        }
        state.libraryViewFormat = format;
        els.managerLibraryDialog.showModal();
    }

    function openCardPicker() {
        const cards = state.cardLibraryCache.cards[state.currentFile.key] || [];
        document.getElementById("card-picker-title").textContent =
            "Add " + libraryFormatLabel(state.currentFile.key) + " cards to deck";
        els.cardPickerList.replaceChildren();
        document.getElementById("card-picker-error").classList.add("manager-hidden");
        document.getElementById("card-picker-error").textContent = "";
        if (!cards.length) {
            els.cardPickerList.append(makeEmpty(
                "No cards in this format's library.",
                "Add cards to the Card Library file before building a deck."
            ));
        } else {
            cards.forEach((card, index) => {
                const row = document.createElement("div");
                row.className = "card-picker-row";
                const imageUrl = formatCardImage(card, state.currentFile.key);
                const image = imageUrl ? document.createElement("img") : document.createElement("span");
                if (imageUrl) {
                    image.src = imageUrl;
                    image.alt = "";
                } else {
                    image.className = "library-card-placeholder";
                    image.textContent = "NO ART";
                }
                const details = document.createElement("div");
                const title = document.createElement("strong");
                title.textContent = card.name || "Untitled card";
                const meta = document.createElement("small");
                meta.textContent = [cardCategory(card), card.type].filter(Boolean).join(" · ");
                details.append(title, meta);
                const quantity = document.createElement("input");
                quantity.className = "manager-input";
                quantity.type = "number";
                quantity.min = "1";
                quantity.max = "99";
                quantity.value = "1";
                quantity.setAttribute("aria-label", "Quantity for " + (card.name || "card"));
                const add = makeButton("Add", "primary", "add-library-card-to-deck", index);
                row.append(image, details, quantity, add);
                els.cardPickerList.append(row);
            });
        }
        els.cardPickerDialog.showModal();
    }

    function renderDecks() {
        const decks = currentDecks();
        els.deckList.replaceChildren();
        if (!decks.length) {
            els.deckList.append(makeEmpty("No decks yet.", "Start a deck and add cards from this format's local image library."));
            return;
        }
        decks.forEach((deck, index) => {
            const row = document.createElement("article");
            row.className = "crm-deck";
            const cards = (Array.isArray(deck.cards) ? deck.cards : [])
                .map(card => resolveDeckCard(card, state.currentFile.key));
            const firstWithImage = cards.find(card => formatCardImage(card, state.currentFile.key));
            let artwork;
            if (firstWithImage) {
                artwork = document.createElement("img");
                artwork.className = "crm-deck-art";
                artwork.src = formatCardImage(firstWithImage, state.currentFile.key);
                artwork.alt = firstWithImage.name || "Deck card";
            } else {
                artwork = document.createElement("span");
                artwork.className = "crm-deck-art crm-deck-placeholder";
                artwork.textContent = state.currentFile.key.toUpperCase();
                artwork.setAttribute("aria-hidden", "true");
            }
            const content = document.createElement("div");
            const title = document.createElement("h3");
            title.textContent = deck.name || "Untitled deck";
            const total = cards.reduce((sum, card) => sum + cardQuantity(card), 0);
            const details = document.createElement("p");
            details.textContent = total + " cards · " + cards.length + " card types";
            content.append(title, details);
            const actions = document.createElement("div");
            actions.className = "crm-item-actions";
            actions.append(
                makeButton("Edit", "", "edit-deck", index),
                makeButton("Remove", "danger", "delete-deck", index)
            );
            row.append(artwork, content, actions);
            els.deckList.append(row);
        });
    }

    function renderPokeMMORegions() {
        const regions = Array.isArray(state.data.regions) ? state.data.regions : [];
        els.pokemmoRegionList.replaceChildren();
        if (!regions.length) {
            els.pokemmoRegionList.append(makeEmpty(
                "No regional records yet.",
                "Add a PokeMMO region to start recording its party, badges, and tournament results."
            ));
            return;
        }
        regions.forEach((region, index) => {
            const row = document.createElement("article");
            row.className = "crm-region-card";
            const details = document.createElement("div");
            const title = document.createElement("h3");
            title.textContent = region.name || "Unnamed region";
            const badges = Array.isArray(region.badges) ? region.badges.length : 0;
            const party = Array.isArray(region.party) ? region.party.length : 0;
            const tournaments = Array.isArray(region.tournaments) ? region.tournaments.length : 0;
            const summary = document.createElement("p");
            summary.textContent = party + " / 6 Pokémon · " + badges + " badges · " +
                tournaments + (tournaments === 1 ? " tournament" : " tournaments");
            details.append(title, summary);
            const actions = document.createElement("div");
            actions.className = "crm-item-actions";
            actions.append(
                makeButton("Edit", "", "edit-pokemmo-region", index),
                makeButton("Remove", "danger", "delete-pokemmo-region", index)
            );
            row.append(details, actions);
            els.pokemmoRegionList.append(row);
        });
    }

    function makePokemonField(labelText, fieldName, value, type, rowIndex) {
        const wrapper = document.createElement("div");
        wrapper.className = "manager-field";
        const label = document.createElement("label");
        label.className = "manager-label";
        label.textContent = labelText;
        const input = document.createElement("input");
        input.className = "manager-input";
        input.type = type || "text";
        input.value = value === null || value === undefined ? "" : String(value);
        input.dataset.pokemonField = fieldName;
        label.htmlFor = "pokemmo-party-" + rowIndex + "-" + fieldName;
        input.id = label.htmlFor;
        wrapper.append(label, input);
        return wrapper;
    }

    function readPokeMMOPartyRows() {
        return Array.from(els.pokemmoPokemonEditor.querySelectorAll("[data-pokemon-row]"))
            .map((row, index) => {
                const original = state.pokemmoDraft.party[index] || {};
                const field = name => row.querySelector('[data-pokemon-field="' + name + '"]').value.trim();
                const moves = Array.from(row.querySelectorAll("[data-pokemon-move]"))
                    .map(input => input.value.trim()).filter(Boolean);
                return {
                    ...original,
                    species: field("species"),
                    nickname: field("nickname"),
                    level: field("level"),
                    moves
                };
            });
    }

    function renderPokeMMOParty() {
        els.pokemmoPokemonEditor.replaceChildren();
        const party = state.pokemmoDraft.party || [];
        if (!party.length) {
            els.pokemmoPokemonEditor.append(makeEmpty("Party is empty.", "Add up to six Pokémon for this region."));
        }
        party.forEach((pokemon, index) => {
            const row = document.createElement("article");
            row.className = "pokemmo-pokemon-row";
            row.dataset.pokemonRow = "true";
            const header = document.createElement("div");
            header.className = "pokemmo-pokemon-row-head";
            const title = document.createElement("strong");
            title.textContent = "Pokémon " + (index + 1);
            header.append(title, makeButton("Remove", "danger", "remove-pokemmo-pokemon", index));
            const fields = document.createElement("div");
            fields.className = "pokemmo-pokemon-fields";
            fields.append(
                makePokemonField("Species / Pokémon", "species", pokemon.species, "text", index),
                makePokemonField("Nickname", "nickname", pokemon.nickname, "text", index),
                makePokemonField("Level", "level", pokemon.level, "number", index)
            );
            const level = fields.querySelector('[data-pokemon-field="level"]');
            level.min = "1";
            level.max = "100";
            level.step = "1";
            const moves = document.createElement("div");
            moves.className = "pokemmo-pokemon-moves";
            const moveValues = Array.isArray(pokemon.moves) ? pokemon.moves : [];
            for (let moveIndex = 0; moveIndex < 4; moveIndex += 1) {
                moves.append(makePokemonField("Move " + (moveIndex + 1), "move-" + moveIndex, moveValues[moveIndex], "text", index));
            }
            moves.querySelectorAll("input").forEach((input, moveIndex) => {
                input.dataset.pokemonMove = String(moveIndex);
            });
            fields.append(moves);
            row.append(header, fields);
            els.pokemmoPokemonEditor.append(row);
        });
        document.getElementById("add-pokemmo-pokemon-button").disabled = party.length >= 6;
    }

    function renderPokeMMOBadges() {
        const regionKey = els.pokemmoRegionTemplate.value;
        const isCustom = regionKey === "custom";
        document.getElementById("pokemmo-official-badges-field").classList.toggle("manager-hidden", isCustom);
        document.getElementById("pokemmo-custom-badges-field").classList.toggle("manager-hidden", !isCustom);
        const customBadges = document.getElementById("pokemmo-custom-badges");
        customBadges.value = isCustom ? (state.pokemmoDraft.badges || []).join(", ") : "";
        els.pokemmoBadgeEditor.replaceChildren();
        const region = CONFIG.regions[regionKey];
        if (!region) return;
        const selected = new Set(state.pokemmoDraft.badges || []);
        region.badges.forEach(badge => {
            const label = document.createElement("label");
            label.className = "pokemmo-badge-choice" + (selected.has(badge.id) ? " is-selected" : "");
            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.value = badge.id;
            checkbox.checked = selected.has(badge.id);
            const badgeName = document.createElement("span");
            badgeName.textContent = badge.name;
            label.append(checkbox);
            if (badge.image) {
                const image = document.createElement("img");
                image.src = badge.image;
                image.alt = "";
                label.append(image);
            }
            label.append(badgeName);
            els.pokemmoBadgeEditor.append(label);
        });
    }

    function renderPokeMMOTournaments() {
        const tournaments = state.pokemmoDraft.tournaments || [];
        els.pokemmoTournamentList.replaceChildren();
        if (!tournaments.length) {
            els.pokemmoTournamentList.append(makeEmpty("No tournaments added.", "Tournament results for this region can be recorded here."));
            return;
        }
        tournaments.forEach((tournament, index) => {
            const row = document.createElement("article");
            row.className = "pokemmo-tournament-editor-item";
            const details = document.createElement("div");
            const title = document.createElement("h4");
            title.textContent = tournament.name || "Untitled tournament";
            const summary = document.createElement("p");
            summary.textContent = [tournament.date, tournament.format, tournament.result].filter(Boolean).join(" · ");
            details.append(title, summary);
            const actions = document.createElement("div");
            actions.className = "crm-item-actions";
            actions.append(
                makeButton("Edit", "", "edit-pokemmo-tournament", index),
                makeButton("Remove", "danger", "delete-pokemmo-tournament", index)
            );
            row.append(details, actions);
            els.pokemmoTournamentList.append(row);
        });
    }

    function openPokeMMORegionDialog(index) {
        state.pokemmoRegionIndex = index;
        const editing = index >= 0;
        const existing = editing ? state.data.regions[index] : null;
        state.pokemmoDraft = existing
            ? clone(existing)
            : { regionKey: "", name: "", badges: [], party: [], tournaments: [] };
        const select = els.pokemmoRegionTemplate;
        select.replaceChildren();
        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = "Choose a region";
        select.append(placeholder);
        Object.entries(CONFIG.regions).forEach(([key, region]) => {
            const option = document.createElement("option");
            option.value = key;
            option.textContent = region.name;
            const alreadyCreated = state.data.regions.some((item, itemIndex) =>
                itemIndex !== index && item.regionKey === key);
            option.disabled = alreadyCreated;
            select.append(option);
        });
        const customOption = document.createElement("option");
        customOption.value = "custom";
        customOption.textContent = "Custom region…";
        select.append(customOption);
        const knownRegion = CONFIG.regions[state.pokemmoDraft.regionKey];
        select.value = editing ? (knownRegion ? state.pokemmoDraft.regionKey : "custom") : "";
        select.disabled = editing;
        document.getElementById("pokemmo-region-dialog-title").textContent = editing ? "Edit " + (existing.name || "region") : "Create region";
        document.getElementById("pokemmo-custom-region-name").value = knownRegion ? "" : state.pokemmoDraft.name || "";
        document.getElementById("pokemmo-custom-region-field").classList.toggle("manager-hidden", select.value !== "custom");
        document.getElementById("pokemmo-region-error").classList.add("manager-hidden");
        document.getElementById("pokemmo-region-error").textContent = "";
        renderPokeMMOBadges();
        renderPokeMMOParty();
        renderPokeMMOTournaments();
        els.pokemmoRegionDialog.showModal();
    }

    function openPokeMMOTournamentDialog(index) {
        state.tournamentIndex = index;
        const tournament = index >= 0 ? state.pokemmoDraft.tournaments[index] : {};
        document.getElementById("pokemmo-tournament-dialog-title").textContent = index >= 0 ? "Edit tournament" : "Add tournament";
        document.getElementById("pokemmo-tournament-name").value = tournament.name || "";
        document.getElementById("pokemmo-tournament-date").value = tournament.date || "";
        document.getElementById("pokemmo-tournament-format").value = tournament.format || "";
        document.getElementById("pokemmo-tournament-result").value = tournament.result || "";
        document.getElementById("pokemmo-tournament-notes").value = tournament.notes || "";
        document.getElementById("pokemmo-tournament-error").classList.add("manager-hidden");
        document.getElementById("pokemmo-tournament-error").textContent = "";
        els.pokemmoTournamentDialog.showModal();
    }

    function savePokeMMOTournament(event) {
        event.preventDefault();
        const name = document.getElementById("pokemmo-tournament-name").value.trim();
        if (!name) throw new Error("Enter a tournament name.");
        const existing = state.tournamentIndex >= 0
            ? state.pokemmoDraft.tournaments[state.tournamentIndex]
            : {};
        const tournament = {
            ...existing,
            name,
            date: document.getElementById("pokemmo-tournament-date").value,
            format: document.getElementById("pokemmo-tournament-format").value.trim(),
            result: document.getElementById("pokemmo-tournament-result").value.trim(),
            notes: document.getElementById("pokemmo-tournament-notes").value.trim()
        };
        if (state.tournamentIndex >= 0) state.pokemmoDraft.tournaments[state.tournamentIndex] = tournament;
        else state.pokemmoDraft.tournaments.push(tournament);
        els.pokemmoTournamentDialog.close();
        renderPokeMMOTournaments();
    }

    function savePokeMMORegion(event) {
        event.preventDefault();
        const regionKey = els.pokemmoRegionTemplate.value;
        if (!regionKey) throw new Error("Choose a region.");
        const custom = regionKey === "custom";
        const name = custom
            ? document.getElementById("pokemmo-custom-region-name").value.trim()
            : CONFIG.regions[regionKey].name;
        if (!name) throw new Error("Enter a custom region name.");
        const duplicate = state.data.regions.some((region, index) => {
            if (index === state.pokemmoRegionIndex) return false;
            if (!custom && region.regionKey === regionKey) return true;
            return custom && region.regionKey === "custom" &&
                String(region.name).toLowerCase() === name.toLowerCase();
        });
        if (duplicate) throw new Error("A record for this region already exists.");
        const partyRows = readPokeMMOPartyRows();
        if (partyRows.length > 6) throw new Error("A region can have up to six active Pokémon.");
        const party = partyRows.map((pokemon, index) => {
            if (!pokemon.species) throw new Error("Enter a species or Pokémon name for party member " + (index + 1) + ".");
            let level = null;
            if (pokemon.level !== "") {
                level = Number(pokemon.level);
                if (!Number.isInteger(level) || level < 1 || level > 100) {
                    throw new Error("Pokémon levels must be whole numbers from 1 to 100.");
                }
            }
            return { ...pokemon, level };
        });
        let badges;
        if (custom) {
            badges = Array.from(new Set(splitList(document.getElementById("pokemmo-custom-badges").value)));
        } else {
            const known = CONFIG.regions[regionKey].badges;
            const knownIds = new Set(known.map(badge => badge.id));
            const selected = Array.from(els.pokemmoBadgeEditor.querySelectorAll("input:checked"))
                .map(input => input.value);
            const preserved = (state.pokemmoDraft.badges || []).filter(id => !knownIds.has(id));
            badges = Array.from(new Set(selected.concat(preserved)));
        }
        const existing = state.pokemmoRegionIndex >= 0
            ? state.data.regions[state.pokemmoRegionIndex]
            : {};
        const region = {
            ...existing,
            regionKey: custom ? "custom" : regionKey,
            name,
            badges,
            party,
            tournaments: state.pokemmoDraft.tournaments || []
        };
        if (state.pokemmoRegionIndex >= 0) state.data.regions[state.pokemmoRegionIndex] = region;
        else state.data.regions.push(region);
        els.pokemmoRegionDialog.close();
        state.pokemmoDraft = null;
        renderEditor();
    }

    function handlePokeMMORegionListClick(event) {
        const button = event.target.closest("button[data-action]");
        if (!button) return;
        const index = Number(button.dataset.index);
        if (button.dataset.action === "edit-pokemmo-region") openPokeMMORegionDialog(index);
        if (button.dataset.action === "delete-pokemmo-region" &&
            window.confirm("Remove this regional PokeMMO record?")) {
            state.data.regions.splice(index, 1);
            renderEditor();
        }
    }

    function handlePokeMMOPokemonClick(event) {
        const button = event.target.closest("button[data-action='remove-pokemmo-pokemon']");
        if (!button) return;
        state.pokemmoDraft.party = readPokeMMOPartyRows();
        state.pokemmoDraft.party.splice(Number(button.dataset.index), 1);
        renderPokeMMOParty();
    }

    function handlePokeMMOTournamentClick(event) {
        const button = event.target.closest("button[data-action]");
        if (!button) return;
        const index = Number(button.dataset.index);
        if (button.dataset.action === "edit-pokemmo-tournament") openPokeMMOTournamentDialog(index);
        if (button.dataset.action === "delete-pokemmo-tournament") {
            state.pokemmoDraft.tournaments.splice(index, 1);
            renderPokeMMOTournaments();
        }
    }

    function renderEditor() {
        const hall = fileIsHall();
        const pokemmo = state.currentFile.key === "pokemmo";
        const library = fileIsCardLibrary();
        els.editorTitle.textContent = state.currentFile.label;
        els.profilePanel.classList.toggle("manager-hidden", hall || pokemmo || library);
        els.eventPanel.classList.toggle("manager-hidden", hall || pokemmo || library || state.currentFile.key !== "play");
        els.deckPanel.classList.toggle("manager-hidden", hall || pokemmo || library);
        els.hallPanel.classList.toggle("manager-hidden", !hall);
        els.pokemmoPanel.classList.toggle("manager-hidden", !pokemmo);
        els.cardLibraryPanel.classList.toggle("manager-hidden", !library);
        if (pokemmo) {
            renderPokeMMORegions();
        } else if (hall) {
            renderEvents(els.hallList, "No Hall of Fame entries.", "Add a milestone when there is one to celebrate.");
        } else if (library) {
            renderCardLibrary();
        } else {
            renderProfile();
            renderDecks();
            if (state.currentFile.key === "play") {
                renderEvents(els.eventList, "No championship events.", "Add a Play! event or qualification record.");
            }
            els.deckTitle.textContent = "Deck lists · " + state.currentFile.label;
        }
        els.editor.classList.remove("manager-hidden");
        updateDirtyState();
    }

    function encodeBase64(value) {
        const bytes = new TextEncoder().encode(value);
        let binary = "";
        for (let offset = 0; offset < bytes.length; offset += 0x8000) {
            binary += String.fromCharCode.apply(null, bytes.subarray(offset, offset + 0x8000));
        }
        return btoa(binary);
    }

    function decodeBase64(value) {
        const binary = atob(value.replace(/\s/g, ""));
        const bytes = new Uint8Array(binary.length);
        for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
        return new TextDecoder().decode(bytes);
    }

    async function api(path, options = {}) {
        if (!state.token) throw new Error("Sign in with GitHub first.");
        const response = await fetch("https://api.github.com" + path, {
            ...options,
            headers: {
                Accept: "application/vnd.github+json",
                Authorization: "Bearer " + state.token,
                ...(options.headers || {})
            }
        });
        if (!response.ok) {
            const message = await response.text();
            if (response.status === 401) signOut("Your GitHub session has expired. Please sign in again.");
            throw new Error("GitHub API returned " + response.status + (message ? ": " + message : "."));
        }
        return response;
    }

    function saveSession(token, tokenData) {
        const expiresIn = Number(tokenData.expires_in) || CONFIG.sessionTtlSeconds;
        const expiresAt = Date.now() + expiresIn * 1000;
        sessionStorage.setItem(CONFIG.sessionKey, JSON.stringify({ token, expiresAt }));
        state.token = token;
        state.expiresAt = expiresAt;
    }

    function clearSession() {
        sessionStorage.removeItem(CONFIG.sessionKey);
        state.token = "";
        state.expiresAt = 0;
        state.branch = "";
    }

    function clearEditor() {
        state.currentFile = null;
        state.currentSha = "";
        state.data = null;
        state.cardLibraryCache = null;
        state.originalText = "";
        els.editor.classList.add("manager-hidden");
        els.fileMeta.textContent = "No record loaded";
        els.editorStatus.classList.add("manager-hidden");
        updateDirtyState();
    }

    function signOut(message) {
        clearSession();
        clearEditor();
        els.editorPanel.classList.add("manager-hidden");
        els.account.textContent = "Not signed in";
        els.device.classList.remove("active");
        setBusy(false);
        if (message) setStatus(els.authStatus, message, "info");
    }

    async function verifyRepository() {
        const response = await api("/repos/" + CONFIG.repo);
        const repository = await response.json();
        const fullName = String(repository.full_name || "").toLowerCase();
        const permissions = repository.permissions || {};
        if (fullName !== CONFIG.repo.toLowerCase()) {
            throw new Error("The authenticated repository did not match the configured site.");
        }
        if (!(permissions.push || permissions.admin || permissions.maintain)) {
            throw new Error("Your GitHub account does not have write access to " + CONFIG.repo + ".");
        }
        state.branch = repository.default_branch;
        if (!state.branch) throw new Error("The repository did not report a default branch.");
        els.editorPanel.classList.remove("manager-hidden");
        els.account.textContent = "Signed in as " + state.user;
        setStatus(els.authStatus, "Connected to " + CONFIG.repo + " on branch " + state.branch + ".", "success");
        setBusy(false);
    }

    async function completeSignIn() {
        const response = await api("/user");
        const profile = await response.json();
        state.user = profile.login;
        await verifyRepository();
    }

    async function startDeviceFlow() {
        if (state.busy) return;
        setBusy(true);
        setStatus(els.authStatus, "Starting GitHub device authorization…", "info");
        const popup = window.open("about:blank", "pokemon-record-github-login", "popup=yes,width=840,height=900");
        try {
            const body = new URLSearchParams();
            body.set("client_id", CONFIG.oauthClientId);
            body.set("scope", CONFIG.oauthScope);
            const startResponse = await fetch(CONFIG.brokerUrl + "/github/device/code", {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
                body
            });
            if (!startResponse.ok) throw new Error("Could not start GitHub sign-in: " + await startResponse.text());
            const device = await startResponse.json();
            if (!device.device_code || !device.user_code) throw new Error("GitHub returned an incomplete device authorization response.");
            const verifyUrl = device.verification_uri_complete || device.verification_uri || "https://github.com/login/device";
            els.deviceCode.textContent = device.user_code;
            els.deviceLink.href = verifyUrl;
            els.device.classList.add("active");
            if (popup) {
                popup.location.href = verifyUrl;
                popup.focus();
            }
            setStatus(els.authStatus, "Approve the sign-in request in GitHub. Waiting for authorization…", "info");
            await pollDeviceToken(device.device_code, Number(device.interval) || 5);
        } catch (error) {
            if (popup && !popup.closed) popup.close();
            setStatus(els.authStatus, error.message, "error");
            setBusy(false);
        }
    }

    async function pollDeviceToken(deviceCode, intervalSeconds) {
        const broker = CONFIG.brokerUrl.replace(/\/$/, "");
        for (let attempt = 0; attempt < 120; attempt += 1) {
            await new Promise(resolve => setTimeout(resolve, intervalSeconds * 1000));
            const body = new URLSearchParams();
            body.set("client_id", CONFIG.oauthClientId);
            body.set("device_code", deviceCode);
            body.set("grant_type", "urn:ietf:params:oauth:grant-type:device_code");
            const response = await fetch(broker + "/github/oauth/access_token", {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
                body
            });
            if (!response.ok) throw new Error("GitHub token polling failed: " + await response.text());
            const result = await response.json();
            if (result.access_token) {
                saveSession(result.access_token, result);
                els.device.classList.remove("active");
                await completeSignIn();
                return;
            }
            if (result.error === "authorization_pending") continue;
            if (result.error === "slow_down") {
                intervalSeconds += 5;
                continue;
            }
            throw new Error("GitHub sign-in stopped: " + (result.error || "unknown error") + ".");
        }
        throw new Error("GitHub sign-in timed out. Start again to request a new device code.");
    }

    function validateFileShape(data, file) {
        if (file.key === "hall") {
            if (!Array.isArray(data)) throw new Error("The Hall of Fame file must contain a JSON array.");
            return;
        }
        if (file.key === "card_library") {
            if (!data || Array.isArray(data) || typeof data !== "object" ||
                !data.metadata || typeof data.metadata !== "object" ||
                !data.cards || typeof data.cards !== "object" || Array.isArray(data.cards) ||
                !["live", "pocket", "play"].every(format => Array.isArray(data.cards[format]))) {
                throw new Error("The card library must contain metadata and Live, Pocket, and Play card arrays.");
            }
            ["live", "pocket", "play"].forEach(format => {
                data.cards[format].forEach((card, index) => {
                    if (!card || typeof card !== "object" || Array.isArray(card) ||
                        typeof card.name !== "string" || !card.name.trim()) {
                        throw new Error("Card " + (index + 1) + " in " + format + " must have a name and valid card details.");
                    }
                    if (typeof card.id !== "string" || !card.id.trim()) {
                        card.id = legacyLibraryCardId(format, index, card);
                    }
                    if (data.cards[format].some((other, otherIndex) =>
                        otherIndex !== index && other.id === card.id)) {
                        throw new Error("Card IDs must be unique within the " + format + " library.");
                    }
                });
            });
            return;
        }
        if (file.key === "pokemmo") {
            if (!data || Array.isArray(data) || typeof data !== "object" || !Array.isArray(data.regions)) {
                throw new Error("The PokeMMO file must contain a regions array.");
            }
            data.regions.forEach((region, index) => {
                if (!region || typeof region !== "object" || Array.isArray(region) ||
                    typeof region.regionKey !== "string" || typeof region.name !== "string" ||
                    !Array.isArray(region.party) || !Array.isArray(region.badges) ||
                    !Array.isArray(region.tournaments) ||
                    region.party.some(pokemon => !pokemon || typeof pokemon !== "object" || Array.isArray(pokemon)) ||
                    region.tournaments.some(tournament =>
                        !tournament || typeof tournament !== "object" || Array.isArray(tournament))) {
                    throw new Error("PokeMMO region " + (index + 1) + " has an invalid record shape.");
                }
                if (region.party.length > 6) {
                    throw new Error("PokeMMO region " + (index + 1) + " contains more than six party Pokémon.");
                }
            });
            return;
        }
        if (!data || Array.isArray(data) || typeof data !== "object" ||
            !data.metadata || typeof data.metadata !== "object" || !Array.isArray(data.decks)) {
            throw new Error("This file does not match the expected profile format (metadata and decks).");
        }
    }

    async function loadFile(forceDiscard) {
        if (!state.token || state.busy) return;
        if (isDirty() && !forceDiscard &&
            !window.confirm("Discard your unsaved changes and load another record?")) return;
        const selected = CONFIG.files.find(file => file.path === els.fileSelect.value);
        if (!selected) throw new Error("Choose a configured record file.");
        setBusy(true);
        setStatus(els.authStatus, "Loading " + selected.label + "…", "info");
        try {
            const response = await api("/repos/" + CONFIG.repo + "/contents/" + selected.path + "?ref=" + encodeURIComponent(state.branch));
            const file = await response.json();
            if (file.encoding !== "base64" || typeof file.content !== "string" || !file.sha) {
                throw new Error("GitHub returned an unsupported file response.");
            }
            const content = decodeBase64(file.content);
            const data = JSON.parse(content);
            validateFileShape(data, selected);
            let libraryData = null;
            if (["play", "live", "pocket"].includes(selected.key)) {
                const libraryFile = CONFIG.files.find(item => item.key === "card_library");
                const libraryResponse = await api("/repos/" + CONFIG.repo + "/contents/" +
                    libraryFile.path + "?ref=" + encodeURIComponent(state.branch));
                const libraryContent = await libraryResponse.json();
                if (libraryContent.encoding !== "base64" ||
                    typeof libraryContent.content !== "string" || !libraryContent.sha) {
                    throw new Error("GitHub returned an unsupported card library response.");
                }
                libraryData = JSON.parse(decodeBase64(libraryContent.content));
                validateFileShape(libraryData, libraryFile);
            }
            state.currentFile = selected;
            state.currentSha = file.sha;
            state.data = data;
            state.cardLibraryCache = libraryData || (selected.key === "card_library" ? data : null);
            if (selected.key === "card_library") state.libraryFormat = "live";
            state.originalText = serializeData();
            els.fileMeta.textContent = selected.path + " · " + state.branch;
            renderEditor();
            setStatus(els.editorStatus, selected.label + " loaded. Use the forms below to make changes.", "success");
        } finally {
            setBusy(false);
            updateDirtyState();
        }
    }

    function addFormField(container, labelText, id, value, type, wide) {
        const wrapper = document.createElement("div");
        wrapper.className = "manager-field" + (wide ? " wide" : "");
        const label = document.createElement("label");
        label.className = "manager-label";
        label.htmlFor = id;
        label.textContent = labelText;
        const input = document.createElement("input");
        input.className = "manager-input";
        input.id = id;
        input.type = type || "text";
        input.value = value === null || value === undefined ? "" : String(value);
        wrapper.append(label, input);
        container.append(wrapper);
        return input;
    }

    function openProfileDialog() {
        const metadata = state.data.metadata || {};
        const level = metadata.level || {};
        const ranked = metadata.ranked || {};
        els.profileFields.replaceChildren();
        document.getElementById("profile-form-error").classList.add("manager-hidden");
        document.getElementById("profile-form-error").textContent = "";
        addFormField(els.profileFields, "Username", "profile-username", metadata.username, "text");
        addFormField(els.profileFields, "Player ID", "profile-id", metadata.id, "text");
        if (metadata.level && typeof metadata.level === "object") {
            addFormField(els.profileFields, "Level", "profile-level", level.level, "number");
            const [currentExperience, nextLevelExperience] = splitExperience(level.experience);
            const currentInput = addFormField(
                els.profileFields,
                "Current experience",
                "profile-experience-current",
                currentExperience,
                "number"
            );
            const targetInput = addFormField(
                els.profileFields,
                "Next-level experience target",
                "profile-experience-target",
                nextLevelExperience,
                "number"
            );
            [currentInput, targetInput].forEach(input => {
                input.min = "0";
                input.step = "1";
            });
        }
        if (metadata.ranked && typeof metadata.ranked === "object") {
            addFormField(els.profileFields, "Ladder / season", "profile-ladder", ranked.ladder, "text");
            addFormField(els.profileFields, "League", "profile-league", ranked.league, "text");
            addFormField(els.profileFields, "Stage / rank", "profile-stage", ranked.stage, "text");
            addFormField(els.profileFields, "Rank points", "profile-points", ranked.points, "number");
        }
        els.profileDialog.showModal();
    }

    function numberOrNull(value) {
        if (value === "") return null;
        const number = Number(value);
        if (!Number.isFinite(number)) throw new Error("Enter a valid number.");
        return number;
    }

    function splitExperience(value) {
        if (value === null || value === undefined || value === "") return ["", ""];
        const normalized = String(value).trim();
        const progress = normalized.match(/^(\d+)\s*\/\s*(\d+)$/);
        if (progress) return [progress[1], progress[2]];
        if (/^\d+$/.test(normalized)) return [normalized, ""];
        throw new Error("Experience must be a whole number or use the format current / target.");
    }

    function experienceString(currentValue, targetValue) {
        const current = currentValue === "" ? null : Number(currentValue);
        const target = targetValue === "" ? null : Number(targetValue);
        if (current !== null && (!Number.isSafeInteger(current) || current < 0)) {
            throw new Error("Current experience must be a non-negative whole number.");
        }
        if (target !== null && (!Number.isSafeInteger(target) || target < 0)) {
            throw new Error("Next-level experience must be a non-negative whole number.");
        }
        if (current === null && target !== null) {
            throw new Error("Enter current experience before the next-level target.");
        }
        if (current === null) return "";
        return target === null ? String(current) : current + " / " + target;
    }

    function saveProfile(event) {
        event.preventDefault();
        const metadata = state.data.metadata;
        const username = document.getElementById("profile-username").value.trim();
        const id = document.getElementById("profile-id").value.trim() || null;
        let updatedLevel = null;
        let updatedRanked = null;
        if (metadata.level && typeof metadata.level === "object") {
            updatedLevel = {
                level: numberOrNull(document.getElementById("profile-level").value),
                experience: experienceString(
                    document.getElementById("profile-experience-current").value,
                    document.getElementById("profile-experience-target").value
                )
            };
        }
        if (metadata.ranked && typeof metadata.ranked === "object") {
            updatedRanked = {
                ladder: document.getElementById("profile-ladder").value.trim(),
                league: document.getElementById("profile-league").value.trim(),
                stage: document.getElementById("profile-stage").value.trim(),
                points: numberOrNull(document.getElementById("profile-points").value)
            };
        }
        metadata.username = username;
        metadata.id = id;
        if (updatedLevel) Object.assign(metadata.level, updatedLevel);
        if (updatedRanked) Object.assign(metadata.ranked, updatedRanked);
        els.profileDialog.close();
        renderEditor();
    }

    function eventCollection() {
        if (fileIsHall()) return state.data;
        if (!state.data.metadata) state.data.metadata = {};
        if (!Array.isArray(state.data.metadata.events)) state.data.metadata.events = [];
        return state.data.metadata.events;
    }

    function openEventDialog(index) {
        state.eventIndex = index;
        const existing = index >= 0 ? currentEvents()[index] : {};
        const isHall = fileIsHall();
        document.getElementById("event-dialog-title").textContent = index >= 0
            ? (isHall ? "Edit Hall of Fame milestone" : "Edit event")
            : (isHall ? "Add Hall of Fame milestone" : "Add championship event");
        document.getElementById("event-division-label").textContent = isHall ? "Related format" : "Division";
        document.getElementById("event-period-label").textContent = isHall ? "Date / season" : "Qualification period / season";
        document.getElementById("event-points-label").textContent = isHall ? "Recognition / result" : "Points / result";
        document.getElementById("event-ranking-label").textContent = isHall ? "Description" : "Ranking";
        document.getElementById("event-ranking-field").classList.toggle("manager-hidden", isHall);
        document.getElementById("event-description-field").classList.toggle("manager-hidden", !isHall);
        document.getElementById("event-name").value = existing.name || "";
        document.getElementById("event-organiser").value = isHall ? existing.organiser || "" : "";
        document.getElementById("event-organiser-url").value = isHall ? existing.organiser_url || "" : "";
        document.getElementById("event-division").value = isHall ? existing.format || "" : existing.division || "";
        document.getElementById("event-period").value = isHall ? existing.date || "" : existing.qualification_period || "";
        document.getElementById("event-points").value = isHall ? existing.result || "" : existing.points === undefined ? "" : existing.points;
        document.getElementById("event-ranking").value = existing.ranking === undefined ? "" : existing.ranking;
        document.getElementById("event-description").value = existing.description || "";
        document.getElementById("event-updated").value = existing.last_updated || formatDateNow();
        els.eventDialog.showModal();
    }

    function saveEvent(event) {
        event.preventDefault();
        const events = eventCollection();
        const oldEvent = state.eventIndex >= 0 ? events[state.eventIndex] : {};
        const isHall = fileIsHall();
        const next = isHall
            ? {
                ...oldEvent,
                name: document.getElementById("event-name").value.trim(),
                organiser: document.getElementById("event-organiser").value.trim(),
                organiser_url: document.getElementById("event-organiser-url").value.trim(),
                format: document.getElementById("event-division").value.trim(),
                date: document.getElementById("event-period").value.trim(),
                result: document.getElementById("event-points").value.trim(),
                description: document.getElementById("event-description").value.trim(),
                last_updated: document.getElementById("event-updated").value.trim()
            }
            : {
                ...oldEvent,
                name: document.getElementById("event-name").value.trim(),
                division: document.getElementById("event-division").value.trim(),
                qualification_period: document.getElementById("event-period").value.trim(),
                points: document.getElementById("event-points").value.trim() || "N/A",
                ranking: document.getElementById("event-ranking").value.trim() || "N/A",
                last_updated: document.getElementById("event-updated").value.trim()
            };
        if (state.eventIndex >= 0) events[state.eventIndex] = next;
        else events.push(next);
        els.eventDialog.close();
        renderEditor();
    }

    function openDeckDialog(index) {
        state.deckIndex = index;
        const existing = index >= 0 ? currentDecks()[index] : { name: "", cards: [] };
        state.draftDeck = clone(existing);
        if (!Array.isArray(state.draftDeck.cards)) state.draftDeck.cards = [];
        document.getElementById("deck-dialog-title").textContent = index >= 0 ? "Edit deck" : "Build a deck";
        document.getElementById("deck-name").value = state.draftDeck.name || "";
        renderDraftCards();
        els.deckDialog.showModal();
    }

    function renderDraftCards() {
        els.draftCards.replaceChildren();
        if (!state.draftDeck.cards.length) {
            els.draftCards.append(makeEmpty("No cards added.", "Select cards from this format's library."));
            return;
        }
        state.draftDeck.cards.forEach((card, index) => {
            const row = document.createElement("div");
            row.className = "draft-card";
            row.dataset.sortIndex = String(index);
            const resolved = resolveDeckCard(card, state.currentFile.key);
            const imageUrl = safeLocalImage(resolved.imageUrl, state.currentFile.key);
            let image;
            if (imageUrl) {
                image = document.createElement("img");
                image.src = imageUrl;
                image.alt = card.name || "Card artwork";
                image.draggable = false;
            } else {
                image = document.createElement("span");
                image.className = "draft-card-placeholder";
                image.textContent = "NO ART";
                image.setAttribute("aria-hidden", "true");
            }
            const text = document.createElement("span");
            const title = document.createElement("strong");
            title.textContent = resolved.name || "Untitled card";
            const info = document.createElement("small");
            info.textContent = "×" + cardQuantity(card) + " · " +
                [cardCategory(resolved), resolved.type, card.cardId ? "" : "Legacy card"].filter(Boolean).join(" · ");
            text.append(title, info);
            const actions = document.createElement("span");
            actions.className = "crm-item-actions";
            const quantity = document.createElement("input");
            quantity.className = "manager-input deck-card-quantity";
            quantity.type = "number";
            quantity.min = "1";
            quantity.max = "99";
            quantity.value = String(cardQuantity(card));
            quantity.setAttribute("aria-label", "Quantity for " + (resolved.name || "deck card"));
            quantity.dataset.quantityIndex = String(index);
            actions.append(
                makeDragHandle("deck", index, resolved.name || "Untitled card", state.draftDeck.cards.length),
                quantity,
                makeButton("×", "danger", "delete-card", index)
            );
            row.append(image, text, actions);
            els.draftCards.append(row);
        });
    }

    function inferCardKind(card) {
        if ("stage" in card || "hp" in card || Array.isArray(card.attacks)) return "pokemon";
        if ("additionalInfo" in card || CONFIG.trainerTypes.includes(card.type)) return "trainer";
        return "energy";
    }

    function typeOptions(kind) {
        if (kind === "trainer") return CONFIG.trainerTypes;
        return CONFIG.energyTypes;
    }

    function updateCardKindFields() {
        const kind = document.getElementById("card-kind").value;
        document.querySelectorAll(".pokemon-field").forEach(field => field.classList.toggle("manager-hidden", kind !== "pokemon"));
        document.querySelectorAll(".trainer-field").forEach(field => field.classList.toggle("manager-hidden", kind !== "trainer"));
        document.querySelectorAll(".effect-field").forEach(field => field.classList.toggle("manager-hidden", kind === "pokemon"));
        const select = document.getElementById("card-type");
        const oldValue = select.value;
        select.replaceChildren();
        typeOptions(kind).forEach(type => {
            const option = document.createElement("option");
            option.value = type;
            option.textContent = type;
            select.append(option);
        });
        if (oldValue && typeOptions(kind).includes(oldValue)) select.value = oldValue;
        renderImageGallery();
    }

    function openCardDialog(index) {
        state.cardIndex = index;
        state.cardMode = "library";
        const existing = index >= 0 ? currentLibraryCards()[index] : {};
        const kind = existing && Object.keys(existing).length ? inferCardKind(existing) : "pokemon";
        state.selectedImage = safeLocalImage(existing.imageUrl, state.currentFile.key);
        document.getElementById("card-dialog-title").textContent = index >= 0 ? "Edit library card" : "Add library card";
        document.getElementById("card-dialog-description").textContent =
            "Card details are stored in the " + state.libraryFormat + " library.";
        document.getElementById("card-form-error").classList.add("manager-hidden");
        document.getElementById("card-form-error").textContent = "";
        document.getElementById("card-quantity-field").classList.add("manager-hidden");
        document.getElementById("card-name").value = existing.name || "";
        document.getElementById("card-quantity").required = false;
        document.getElementById("card-kind").value = kind;
        document.getElementById("card-stage").value = existing.stage || "";
        document.getElementById("card-hp").value = existing.hp === undefined ? "" : existing.hp;
        document.getElementById("card-ability").value = existing.ability || "";
        document.getElementById("card-effect").value = existing.effect || "";
        document.getElementById("card-additional").value = existing.additionalInfo || "";
        document.getElementById("card-weakness").value = Array.isArray(existing.weakness) ? existing.weakness.join(", ") : "";
        document.getElementById("card-resistance").value = Array.isArray(existing.resistance) ? existing.resistance.join(", ") : "";
        document.getElementById("card-retreat").value = Array.isArray(existing.retreat) ? existing.retreat.join(", ") : "";
        document.getElementById("attack-list").replaceChildren();
        (Array.isArray(existing.attacks) ? existing.attacks : []).forEach(attack => addAttackRow(attack));
        updateCardKindFields();
        if (existing.type && typeOptions(kind).includes(existing.type)) document.getElementById("card-type").value = existing.type;
        renderImageGallery();
        els.cardForm.querySelector('[type="submit"]').textContent = index >= 0 ? "Save card" : "Add to library";
        els.cardDialog.showModal();
    }

    function addAttackRow(attack) {
        const row = document.createElement("div");
        row.className = "attack-row";
        row.dataset.attackRow = "true";
        const name = document.createElement("input");
        name.className = "manager-input";
        name.placeholder = "Attack name";
        name.value = attack.name || "";
        name.setAttribute("aria-label", "Attack name");
        const energyCost = document.createElement("input");
        energyCost.className = "manager-input";
        energyCost.placeholder = "Energy cost, e.g. Fighting, Colorless";
        energyCost.value = Array.isArray(attack.energyCost)
            ? attack.energyCost.join(", ")
            : String(attack.energyCost || "");
        energyCost.setAttribute("aria-label", "Attack energy cost");
        const damage = document.createElement("input");
        damage.className = "manager-input";
        damage.type = "number";
        damage.min = "0";
        damage.placeholder = "Damage";
        damage.value = attack.damage === undefined ? "" : attack.damage;
        damage.setAttribute("aria-label", "Attack damage");
        const effect = document.createElement("input");
        effect.className = "manager-input";
        effect.placeholder = "Attack effect";
        effect.value = attack.effect || "";
        effect.setAttribute("aria-label", "Attack effect");
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "manager-button danger";
        remove.textContent = "×";
        remove.setAttribute("aria-label", "Remove attack");
        remove.addEventListener("click", () => row.remove());
        row.append(name, energyCost, damage, effect, remove);
        els.attackList.append(row);
    }

    function renderImageGallery() {
        const formatKey = state.cardMode === "library"
            ? state.libraryFormat
            : state.currentFile && state.currentFile.key;
        const files = CONFIG.images[formatKey] || [];
        els.imageGallery.replaceChildren();
        els.imageLabel.textContent = files.length
            ? files.length + " local images · " + formatKey
            : "No local card images are available for this format yet.";
        const noImage = document.createElement("button");
        noImage.type = "button";
        noImage.className = "image-choice no-image" + (!state.selectedImage ? " selected" : "");
        noImage.textContent = "No image";
        noImage.dataset.image = "";
        els.imageGallery.append(noImage);
        files.forEach(file => {
            const path = "source/images/" + formatKey + "/" + file;
            const button = document.createElement("button");
            button.type = "button";
            button.className = "image-choice" + (state.selectedImage === path ? " selected" : "");
            button.dataset.image = path;
            const image = document.createElement("img");
            image.src = path;
            image.alt = "";
            image.loading = "lazy";
            const caption = document.createElement("span");
            caption.textContent = imageName(file);
            button.append(image, caption);
            els.imageGallery.append(button);
        });
    }

    function splitList(value) {
        return value.split(",").map(item => item.trim()).filter(Boolean);
    }

    function buildCardFromForm() {
        const kind = document.getElementById("card-kind").value;
        const name = document.getElementById("card-name").value.trim();
        if (!name) throw new Error("Enter a card name.");
        const type = document.getElementById("card-type").value;
        const common = {
            name,
            imageUrl: state.selectedImage
        };
        if (state.cardMode !== "library") {
            const quantity = Number(document.getElementById("card-quantity").value);
            if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
                throw new Error("Quantity must be a whole number between 1 and 99.");
            }
            common.quantity = quantity;
        }
        if (kind === "pokemon") {
            const hpInput = document.getElementById("card-hp").value;
            const hp = hpInput === "" ? 0 : Number(hpInput);
            if (!Number.isFinite(hp) || hp < 0) throw new Error("Enter a valid HP value.");
            return {
                ...common,
                stage: document.getElementById("card-stage").value.trim(),
                type,
                hp,
                ability: document.getElementById("card-ability").value.trim(),
                attacks: Array.from(els.attackList.querySelectorAll("[data-attack-row]")).map(row => {
                    const inputs = row.querySelectorAll("input");
                    return {
                        name: inputs[0].value.trim(),
                        energyCost: splitList(inputs[1].value),
                        damage: inputs[2].value === "" ? 0 : Number(inputs[2].value),
                        effect: inputs[3].value.trim()
                    };
                }).filter(attack => attack.name || attack.effect || attack.damage || attack.energyCost.length),
                weakness: splitList(document.getElementById("card-weakness").value),
                resistance: splitList(document.getElementById("card-resistance").value),
                retreat: splitList(document.getElementById("card-retreat").value)
            };
        }
        if (kind === "trainer") {
            return {
                ...common,
                type,
                effect: document.getElementById("card-effect").value.trim(),
                additionalInfo: document.getElementById("card-additional").value.trim()
            };
        }
        return {
            ...common,
            type,
            effect: document.getElementById("card-effect").value.trim()
        };
    }

    function saveCard(event) {
        event.preventDefault();
        const card = buildCardFromForm();
        const cards = currentLibraryCards();
        const oldCard = state.cardIndex >= 0 ? cards[state.cardIndex] : {};
        const preserved = Object.fromEntries(Object.entries(oldCard).filter(([key]) => !knownCardFields.has(key)));
        const next = {
            ...preserved,
            ...card,
            id: oldCard.id || createLibraryCardId(cards)
        };
        if (state.cardIndex >= 0) cards[state.cardIndex] = next;
        else cards.push(next);
        els.cardDialog.close();
        updateLibraryCount();
        renderEditor();
    }

    function saveDeck(event) {
        event.preventDefault();
        const name = document.getElementById("deck-name").value.trim();
        if (!name) {
            document.getElementById("deck-name").focus();
            return;
        }
        const decks = currentDecks();
        const oldDeck = state.deckIndex >= 0 ? decks[state.deckIndex] : {};
        const next = { ...oldDeck, name, cards: state.draftDeck.cards };
        if (state.deckIndex >= 0) decks[state.deckIndex] = next;
        else decks.push(next);
        els.deckDialog.close();
        renderEditor();
    }

    function handleDeckListClick(event) {
        const button = event.target.closest("button[data-action]");
        if (!button) return;
        const index = Number(button.dataset.index);
        if (button.dataset.action === "edit-deck") openDeckDialog(index);
        if (button.dataset.action === "delete-deck" && window.confirm("Remove this deck from the record?")) {
            currentDecks().splice(index, 1);
            renderEditor();
        }
    }

    function handleEventListClick(event) {
        const button = event.target.closest("button[data-action]");
        if (!button) return;
        const index = Number(button.dataset.index);
        if (button.dataset.action === "edit-event") openEventDialog(index);
        if (button.dataset.action === "delete-event" && window.confirm("Remove this event from the record?")) {
            currentEvents().splice(index, 1);
            renderEditor();
        }
    }

    function handleDraftCardClick(event) {
        const button = event.target.closest("button[data-action]");
        if (!button) return;
        const index = Number(button.dataset.index);
        if (button.dataset.action === "delete-card") {
            state.draftDeck.cards.splice(index, 1);
            renderDraftCards();
        }
    }

    function handleDraftCardChange(event) {
        const input = event.target.closest("input[data-quantity-index]");
        if (!input) return;
        const quantity = Number(input.value);
        if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
            input.setCustomValidity("Quantity must be a whole number between 1 and 99.");
            input.reportValidity();
            input.value = String(cardQuantity(state.draftDeck.cards[Number(input.dataset.quantityIndex)]));
            return;
        }
        input.setCustomValidity("");
        state.draftDeck.cards[Number(input.dataset.quantityIndex)].quantity = quantity;
        renderDraftCards();
    }

    function handleCardPickerClick(event) {
        const button = event.target.closest("button[data-action='add-library-card-to-deck']");
        if (!button) return;
        const row = button.closest(".card-picker-row");
        const quantity = Number(row.querySelector("input").value);
        if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
            row.querySelector("input").setCustomValidity("Quantity must be a whole number between 1 and 99.");
            row.querySelector("input").reportValidity();
            return;
        }
        row.querySelector("input").setCustomValidity("");
        const card = (state.cardLibraryCache.cards[state.currentFile.key] || [])[Number(button.dataset.index)];
        if (!card || !card.id) throw new Error("The selected library card is missing a valid ID.");
        const existing = state.draftDeck.cards.find(item => item.cardId === card.id);
        if (existing) {
            const nextQuantity = cardQuantity(existing) + quantity;
            if (nextQuantity > 99) throw new Error("A deck card quantity cannot exceed 99.");
            existing.quantity = nextQuantity;
        } else {
            state.draftDeck.cards.push({ cardId: card.id, quantity });
        }
        renderDraftCards();
        button.textContent = "Added";
        button.disabled = true;
    }

    function handleLibraryListClick(event) {
        const button = event.target.closest("button[data-action]");
        if (!button) return;
        const index = Number(button.dataset.index);
        if (button.dataset.action === "edit-library-card") openCardDialog(index);
        if (button.dataset.action === "view-library-card") {
            openManagerCardDetail(currentLibraryCards()[index], state.libraryFormat);
        }
        if (button.dataset.action === "delete-library-card" &&
            window.confirm("Remove this card from the " + state.libraryFormat + " library? Deck entries that use it will be shown as unavailable.")) {
            currentLibraryCards().splice(index, 1);
            updateLibraryCount();
            renderEditor();
        }
    }

    function handleManagerLibraryViewClick(event) {
        const button = event.target.closest("button[data-action='show-library-detail']");
        if (!button) return;
        const format = button.dataset.format;
        const library = fileIsCardLibrary() ? state.data : state.cardLibraryCache;
        const card = library && library.cards && library.cards[format]
            ? library.cards[format][Number(button.dataset.index)]
            : null;
        if (card) openManagerCardDetail(card, format);
    }

    async function saveFile() {
        if (!state.currentFile || !state.currentSha || state.busy) throw new Error("Load a record before committing.");
        if (!isDirty()) return;
        const content = serializeData();
        setBusy(true);
        setStatus(els.editorStatus, "Checking the latest file version before publishing…", "info");
        try {
            const filePath = "/repos/" + CONFIG.repo + "/contents/" + state.currentFile.path;
            const latestResponse = await api(filePath + "?ref=" + encodeURIComponent(state.branch));
            const latest = await latestResponse.json();
            if (latest.sha !== state.currentSha) {
                throw new Error("This file changed on GitHub since it was loaded. Reload it, then reapply your changes.");
            }
            const response = await api(filePath, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    message: "Update " + state.currentFile.label + " via Pokémon Journey Studio",
                    content: encodeBase64(content),
                    sha: latest.sha,
                    branch: state.branch
                })
            });
            const result = await response.json();
            state.currentSha = result.content.sha;
            state.originalText = content;
            if (fileIsCardLibrary()) state.cardLibraryCache = state.data;
            setStatus(els.editorStatus, "Record committed successfully.", "success");
            updateDirtyState();
        } finally {
            setBusy(false);
            updateDirtyState();
        }
    }

    function discardChanges() {
        if (!isDirty() || !window.confirm("Discard all unsaved changes in this record?")) return;
        state.data = JSON.parse(state.originalText);
        if (fileIsCardLibrary()) state.cardLibraryCache = state.data;
        renderEditor();
        setStatus(els.editorStatus, "Unsaved changes discarded.", "info");
    }

    async function restoreSession() {
        const stored = sessionStorage.getItem(CONFIG.sessionKey);
        if (!stored) return;
        try {
            const session = JSON.parse(stored);
            if (!session.token || !session.expiresAt || Date.now() >= session.expiresAt) {
                clearSession();
                return;
            }
            state.token = session.token;
            state.expiresAt = session.expiresAt;
            setBusy(true);
            setStatus(els.authStatus, "Restoring your GitHub session…", "info");
            await completeSignIn();
        } catch (error) {
            signOut("Could not restore the GitHub session. " + error.message);
        } finally {
            setBusy(false);
        }
    }

    CONFIG.files.forEach(file => {
        const option = document.createElement("option");
        option.value = file.path;
        option.textContent = file.label;
        els.fileSelect.append(option);
    });

    els.login.addEventListener("click", startDeviceFlow);
    els.logout.addEventListener("click", () => {
        if (isDirty() && !window.confirm("Sign out and discard your unsaved changes?")) return;
        signOut("Signed out. Your GitHub token was removed from this browser session.");
    });
    els.load.addEventListener("click", async () => {
        try {
            await loadFile(false);
        } catch (error) {
            setStatus(els.editorStatus.classList.contains("manager-hidden") ? els.authStatus : els.editorStatus, error.message, "error");
            setBusy(false);
        }
    });
    document.getElementById("edit-profile-button").addEventListener("click", openProfileDialog);
    document.getElementById("add-event-button").addEventListener("click", () => openEventDialog(-1));
    document.getElementById("add-hall-button").addEventListener("click", () => openEventDialog(-1));
    document.getElementById("add-deck-button").addEventListener("click", () => openDeckDialog(-1));
    document.getElementById("view-card-library-button").addEventListener("click", () => {
        try {
            openManagerLibraryDialog(state.currentFile.key);
        } catch (error) {
            setStatus(els.editorStatus, error.message, "error");
        }
    });
    document.getElementById("view-manager-library-button").addEventListener("click", () => {
        try {
            openManagerLibraryDialog(state.libraryFormat);
        } catch (error) {
            setStatus(els.editorStatus, error.message, "error");
        }
    });
    document.getElementById("add-library-card-button").addEventListener("click", () => openCardDialog(-1));
    document.querySelector(".card-library-tabs").addEventListener("click", event => {
        const button = event.target.closest("[data-library-tab]");
        if (!button) return;
        state.libraryFormat = button.dataset.libraryTab;
        renderCardLibrary();
    });
    els.cardLibraryList.addEventListener("click", handleLibraryListClick);
    bindSortableList(els.cardLibraryList, "library", ".library-card-row[data-sort-index]");
    els.managerLibraryView.addEventListener("click", handleManagerLibraryViewClick);
    els.cardPickerList.addEventListener("click", event => {
        try {
            handleCardPickerClick(event);
        } catch (error) {
            const message = document.getElementById("card-picker-error");
            message.textContent = error.message;
            message.classList.remove("manager-hidden");
        }
    });
    document.getElementById("add-card-button").addEventListener("click", async () => {
        try {
            await ensureCardLibraryCache();
            openCardPicker();
        } catch (error) {
            setStatus(els.editorStatus, error.message, "error");
        }
    });
    document.getElementById("add-pokemmo-region-button").addEventListener("click", () => openPokeMMORegionDialog(-1));
    document.getElementById("add-pokemmo-pokemon-button").addEventListener("click", () => {
        if (!state.pokemmoDraft || state.pokemmoDraft.party.length >= 6) return;
        state.pokemmoDraft.party = readPokeMMOPartyRows();
        state.pokemmoDraft.party.push({ species: "", nickname: "", level: "", moves: [] });
        renderPokeMMOParty();
    });
    document.getElementById("add-pokemmo-tournament-button").addEventListener("click", () => openPokeMMOTournamentDialog(-1));
    els.pokemmoRegionTemplate.addEventListener("change", () => {
        if (state.pokemmoRegionIndex >= 0 || !state.pokemmoDraft) return;
        const regionKey = els.pokemmoRegionTemplate.value;
        state.pokemmoDraft.regionKey = regionKey;
        state.pokemmoDraft.name = regionKey === "custom" ? "" : (CONFIG.regions[regionKey] || {}).name || "";
        state.pokemmoDraft.badges = [];
        if (regionKey === "custom") document.getElementById("pokemmo-custom-region-name").value = "";
        document.getElementById("pokemmo-custom-region-field")
            .classList.toggle("manager-hidden", regionKey !== "custom");
        renderPokeMMOBadges();
    });
    els.pokemmoBadgeEditor.addEventListener("change", event => {
        const label = event.target.closest(".pokemmo-badge-choice");
        if (label) label.classList.toggle("is-selected", event.target.checked);
    });
    els.pokemmoPokemonEditor.addEventListener("click", handlePokeMMOPokemonClick);
    els.pokemmoRegionList.addEventListener("click", handlePokeMMORegionListClick);
    els.pokemmoTournamentList.addEventListener("click", handlePokeMMOTournamentClick);
    els.pokemmoRegionForm.addEventListener("submit", event => {
        try {
            savePokeMMORegion(event);
        } catch (error) {
            const message = document.getElementById("pokemmo-region-error");
            message.textContent = error.message;
            message.classList.remove("manager-hidden");
        }
    });
    els.pokemmoTournamentForm.addEventListener("submit", event => {
        try {
            savePokeMMOTournament(event);
        } catch (error) {
            const message = document.getElementById("pokemmo-tournament-error");
            message.textContent = error.message;
            message.classList.remove("manager-hidden");
        }
    });
    document.getElementById("profile-form").addEventListener("submit", event => {
        try {
            saveProfile(event);
        } catch (error) {
            const message = document.getElementById("profile-form-error");
            message.textContent = error.message;
            message.classList.remove("manager-hidden");
        }
    });
    document.getElementById("event-form").addEventListener("submit", saveEvent);
    document.getElementById("deck-form").addEventListener("submit", saveDeck);
    document.getElementById("card-form").addEventListener("submit", event => {
        try {
            saveCard(event);
        } catch (error) {
            const message = document.getElementById("card-form-error");
            message.textContent = error.message;
            message.classList.remove("manager-hidden");
        }
    });
    document.getElementById("add-attack-button").addEventListener("click", () => addAttackRow({}));
    document.getElementById("card-kind").addEventListener("change", updateCardKindFields);
    document.getElementById("image-gallery").addEventListener("click", event => {
        const button = event.target.closest("button[data-image]");
        if (!button) return;
        state.selectedImage = button.dataset.image;
        const formatKey = state.cardMode === "library" ? state.libraryFormat : state.currentFile.key;
        const selectedAsset = (CONFIG.images[formatKey] || []).find(file =>
            "source/images/" + formatKey + "/" + file === state.selectedImage);
        if (selectedAsset && !document.getElementById("card-name").value.trim()) {
            document.getElementById("card-name").value = imageName(selectedAsset);
        }
        renderImageGallery();
    });
    document.getElementById("draft-card-list").addEventListener("click", handleDraftCardClick);
    document.getElementById("draft-card-list").addEventListener("change", handleDraftCardChange);
    bindSortableList(els.draftCards, "deck", ".draft-card[data-sort-index]");
    document.getElementById("deck-list").addEventListener("click", handleDeckListClick);
    document.getElementById("event-list").addEventListener("click", handleEventListClick);
    document.getElementById("hall-list").addEventListener("click", handleEventListClick);
    document.getElementById("save-button").addEventListener("click", async () => {
        try {
            await saveFile();
        } catch (error) {
            setStatus(els.editorStatus, error.message, "error");
            setBusy(false);
        }
    });
    document.getElementById("discard-button").addEventListener("click", discardChanges);
    document.querySelectorAll("[data-close-dialog]").forEach(button => {
        button.addEventListener("click", () => document.getElementById(button.dataset.closeDialog).close());
    });
    els.fileSelect.addEventListener("change", () => {
        if (!state.currentFile || els.fileSelect.value === state.currentFile.path) return;
        if (isDirty() && !window.confirm("Discard your unsaved changes and switch records?")) {
            els.fileSelect.value = state.currentFile.path;
            return;
        }
        clearEditor();
    });
    window.addEventListener("beforeunload", event => {
        if (isDirty()) {
            event.preventDefault();
            event.returnValue = "";
        }
    });
    restoreSession();
})();