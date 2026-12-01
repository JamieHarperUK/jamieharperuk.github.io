"use strict";

const skillAttributes = {
    Athletics: "Strength",
    Stealth: "Dexterity",
    Survival: "Wisdom",
    Investigation: "Intelligence",
    "Pokémon Knowledge": "Intelligence",
    Medicine: "Wisdom",
    Persuasion: "Charisma",
    Deception: "Charisma",
    Performance: "Charisma",
    Crafting: "Intelligence"
};
const startingAttributes = [4, 3, 3, 2, 2, 1];
const levelXp = [0, 3, 6, 10, 15, 21, 27, 34];
const characterStorageKey = "odyssey-beyond-character-v1";
const skillSheet = document.getElementById("sheet-view");
let rulesData;
let sheetSchema;
let character;
let isRolling = false;

const statusMessage = (message) => {
    document.getElementById("app-status").textContent = message;
};

function freshCharacter() {
    const bio = {};
    for (const [label] of sheetSchema.bio) bio[label] = "";
    const attributes = {};
    sheetSchema.attributes.forEach(([label], index) => {
        attributes[label] = startingAttributes[index];
    });
    const skills = {};
    for (const [label] of sheetSchema.skills) skills[label] = false;
    return {
        bio,
        attributes,
        skills,
        pokemon: [],
        inventory: [
            { name: "Backpack", quantity: 1, notes: "" },
            { name: "Poké Ball", quantity: 2, notes: "" },
            { name: "Potion", quantity: 1, notes: "" },
            { name: "Tent", quantity: 1, notes: "" }
        ],
        level: 1,
        xp: 0,
        funds: 500
    };
}

function loadCharacter() {
    try {
        const saved = localStorage.getItem(characterStorageKey);
        if (!saved) return freshCharacter();
        const parsed = JSON.parse(saved);
        const clean = freshCharacter();
        if (parsed && typeof parsed === "object") {
            clean.bio = { ...clean.bio, ...(parsed.bio || {}) };
            clean.attributes = { ...clean.attributes, ...(parsed.attributes || {}) };
            clean.skills = { ...clean.skills, ...(parsed.skills || {}) };
            clean.pokemon = Array.isArray(parsed.pokemon) ? parsed.pokemon.slice(0, 6).map((savedPokemon) => {
                const pokemon = savedPokemon && typeof savedPokemon === "object" ? savedPokemon : {};
                let attacks = Array.isArray(pokemon.attacks)
                    ? pokemon.attacks.slice(0, 4).map((attack) => ({ ...attack }))
                    : [];
                if (!Array.isArray(pokemon.attacks) && typeof pokemon.attacks === "string" && pokemon.attacks.trim()) {
                    attacks = [{ energy: "", name: pokemon.attacks, damage: "" }];
                }
                return { ...pokemon, attacks };
            }) : [];
            clean.inventory = Array.isArray(parsed.inventory) ? parsed.inventory : clean.inventory;
            clean.level = Math.min(8, Math.max(1, Number(parsed.level) || 1));
            clean.xp = Math.max(0, Number(parsed.xp) || 0);
            clean.funds = Math.max(0, Number(parsed.funds) || 0);
        }
        return clean;
    } catch (error) {
        statusMessage("Your saved character could not be loaded: " + error.message);
        return freshCharacter();
    }
}

function saveCharacter() {
    try {
        localStorage.setItem(characterStorageKey, JSON.stringify(character));
        statusMessage("Character sheet saved in this browser.");
    } catch (error) {
        statusMessage("Your character could not be saved in this browser: " + error.message);
    }
}

function safeInline(parent, value) {
    const template = document.createElement("template");
    template.innerHTML = String(value);
    const allowed = new Set(["B", "STRONG", "I", "EM", "BR", "CODE"]);
    function copyNode(target, source) {
        if (source.nodeType === Node.TEXT_NODE) {
            target.appendChild(document.createTextNode(source.textContent));
            return;
        }
        if (source.nodeType !== Node.ELEMENT_NODE) return;
        if (!allowed.has(source.tagName)) {
            source.childNodes.forEach((child) => copyNode(target, child));
            return;
        }
        const element = document.createElement(source.tagName.toLowerCase());
        source.childNodes.forEach((child) => copyNode(element, child));
        target.appendChild(element);
    }
    template.content.childNodes.forEach((node) => copyNode(parent, node));
}

function isTable(value) {
    return Array.isArray(value) && value.length > 0 &&
        value.every((row) => Array.isArray(row) && row.every((cell) =>
            typeof cell === "string" || typeof cell === "number"));
}

function renderRuleContent(parent, value) {
    if (typeof value === "string" || typeof value === "number") {
        const paragraph = document.createElement("p");
        safeInline(paragraph, value);
        if (String(value).trim()) parent.appendChild(paragraph);
        return;
    }
    if (Array.isArray(value)) {
        if (!value.length) return;
        if (isTable(value)) {
            const wrapper = document.createElement("div");
            wrapper.className = "table-wrap";
            const table = document.createElement("table");
            const head = document.createElement("thead");
            const headerRow = document.createElement("tr");
            value[0].forEach((cell) => {
                const th = document.createElement("th");
                safeInline(th, cell);
                headerRow.appendChild(th);
            });
            head.appendChild(headerRow);
            table.appendChild(head);
            const body = document.createElement("tbody");
            value.slice(1).forEach((row) => {
                const tr = document.createElement("tr");
                row.forEach((cell) => {
                    const td = document.createElement("td");
                    safeInline(td, cell);
                    tr.appendChild(td);
                });
                body.appendChild(tr);
            });
            table.appendChild(body);
            wrapper.appendChild(table);
            parent.appendChild(wrapper);
            return;
        }
        const list = document.createElement("ul");
        value.forEach((entry) => {
            const item = document.createElement("li");
            renderRuleContent(item, entry);
            list.appendChild(item);
        });
        parent.appendChild(list);
        return;
    }
    if (value && typeof value === "object") {
        const subsection = document.createElement("section");
        subsection.className = "rule-subsection";
        if (value.subtitle) {
            const heading = document.createElement("h3");
            heading.textContent = value.subtitle;
            subsection.appendChild(heading);
        }
        (value.content || []).forEach((entry) => renderRuleContent(subsection, entry));
        parent.appendChild(subsection);
    }
}

function searchableText(value) {
    if (Array.isArray(value)) return value.map(searchableText).join(" ");
    if (value && typeof value === "object") {
        return [value.title, value.subtitle, searchableText(value.content)].filter(Boolean).join(" ");
    }
    return String(value || "").replace(/<[^>]*>/g, " ");
}

function renderHome() {
    const view = document.getElementById("home-view");
    const sectionCount = rulesData.sections.length;
    const quick = rulesData.sections.find((section) => section.title === "Quick Reference");
    view.innerHTML = `
        <section class="hero">
            <div class="hero-copy">
                <p class="eyebrow">A tabletop adventure toolkit</p>
                <h1 id="welcome-title">Your next great adventure<br><span>starts here.</span></h1>
                <p>Build a Trainer, explore a shared world, and bring your Pokémon stories to the table. Odyssey Beyond puts character-led roleplay first, with a streamlined card-based battle system.</p>
                <div class="hero-actions">
                    <button class="button button-primary" type="button" data-open-view="sheet">Create your character <span aria-hidden="true">→</span></button>
                    <button class="button button-quiet" type="button" data-open-view="rules">Explore the rules</button>
                </div>
            </div>
            <div class="hero-art" role="img" aria-label="Illustrated landscape for Odyssey Beyond">
                <img src="source/images/pob_landscape.png" alt="">
                <div class="hero-stamp"><span>PLAY</span><strong>YOUR<br>STORY</strong></div>
            </div>
        </section>
        <section class="welcome-grid" aria-label="Get started">
            <article class="welcome-card"><span class="card-icon">✦</span><p class="eyebrow">The handbook</p><h2>${sectionCount} sections, one searchable guide</h2><p>Browse character creation, exploration, battles, Pokémon, items, progression, and guidance for the DM.</p><button class="text-button" type="button" data-open-view="rules">Browse all rules <span aria-hidden="true">→</span></button></article>
            <article class="welcome-card"><span class="card-icon">◈</span><p class="eyebrow">Your Trainer</p><h2>A sheet that stays with you</h2><p>Record your story, attributes, proficiencies, Pokémon, and gear. Your progress saves in this browser.</p><button class="text-button" type="button" data-open-view="sheet">Open character creator <span aria-hidden="true">→</span></button></article>
            <article class="welcome-card"><span class="card-icon">⚄</span><p class="eyebrow">At the table</p><h2>Make the next roll</h2><p>Roll skill and catching checks with proficiency, background bonuses, advantage, or disadvantage.</p><button class="text-button" type="button" data-open-view="tools">Open dice &amp; tools <span aria-hidden="true">→</span></button></article>
        </section>
        ${quick ? `<section class="quick-callout"><div><p class="eyebrow">At a glance</p><h2>Ready when the dice are.</h2><p>Skill checks use a D20, an attribute modifier, and proficiency when it applies.</p></div><div class="formula">D20 <span>+</span> attribute modifier <span>+</span> proficiency</div><button class="button button-light" type="button" data-open-view="tools">Roll a check</button></section>` : ""}
        <p class="disclaimer">An unofficial fan-made tabletop roleplaying resource. Not affiliated with or endorsed by The Pokémon Company.</p>`;
}

function renderRules() {
    const view = document.getElementById("rules-view");
    view.innerHTML = `
        <div class="page-heading"><p class="eyebrow">The handbook · version ${rulesData.metadata.version}</p><h1 id="rules-title">Rules reference</h1><p>Everything you need to bring an Odyssey Beyond adventure to the table.</p></div>
        <div class="rules-layout">
            <aside class="rules-sidebar">
                <label class="search-label" for="rules-search">Search the rules</label>
                <input id="rules-search" type="search" placeholder="Try “advantage” or “Pokémon”" autocomplete="off">
                <nav aria-label="Rule sections"><ol id="rules-nav"></ol></nav>
                <p class="search-count" id="search-count" aria-live="polite"></p>
            </aside>
            <div id="rules-content" class="rules-content"></div>
        </div>`;
    const nav = view.querySelector("#rules-nav");
    const content = view.querySelector("#rules-content");
    rulesData.sections.forEach((section, index) => {
        const id = "rule-" + index;
        const navItem = document.createElement("li");
        const link = document.createElement("a");
        link.href = "#" + id;
        link.textContent = section.title;
        navItem.appendChild(link);
        nav.appendChild(navItem);

        const article = document.createElement("article");
        article.className = "rule-article";
        article.id = id;
        article.dataset.search = searchableText(section).toLocaleLowerCase();
        const heading = document.createElement("h2");
        heading.textContent = section.title;
        article.appendChild(heading);
        (section.content || []).forEach((entry) => renderRuleContent(article, entry));
        content.appendChild(article);
    });
    view.querySelector("#rules-search").addEventListener("input", filterRules);
    nav.addEventListener("click", (event) => {
        if (event.target.closest("a")) {
            nav.querySelectorAll("a").forEach((link) => link.classList.remove("selected"));
            event.target.closest("a").classList.add("selected");
        }
    });
    filterRules();
}

function filterRules() {
    const view = document.getElementById("rules-view");
    const query = view.querySelector("#rules-search").value.trim().toLocaleLowerCase();
    let visible = 0;
    view.querySelectorAll(".rule-article").forEach((article, index) => {
        const matches = !query || article.dataset.search.includes(query);
        article.hidden = !matches;
        view.querySelectorAll("#rules-nav a")[index].parentElement.hidden = !matches;
        if (matches) visible++;
    });
    view.querySelector("#search-count").textContent = query ? `${visible} matching section${visible === 1 ? "" : "s"}` : `${rulesData.sections.length} sections`;
}

function fieldControl(section, label, type, value, maxLength, options) {
    const wrapper = document.createElement("label");
    wrapper.className = "field";
    wrapper.appendChild(Object.assign(document.createElement("span"), { textContent: label }));
    let control;
    if (options) {
        control = document.createElement("select");
        options.forEach((option) => {
            const item = document.createElement("option");
            item.value = option.value;
            item.textContent = option.label;
            control.appendChild(item);
        });
        control.value = String(value ?? "");
    } else if (type === "LongText") {
        control = document.createElement("textarea");
        control.rows = maxLength > 300 ? 4 : 3;
        control.value = value || "";
        control.maxLength = maxLength;
    } else {
        control = document.createElement("input");
        control.type = type === "Number" ? "number" : "text";
        control.value = value ?? "";
        control.maxLength = type === "Number" ? undefined : maxLength;
        if (type === "Number") {
            control.min = "0";
            control.max = String(Math.pow(10, Math.min(maxLength, 6)) - 1);
        }
    }
    control.dataset.field = section + ":" + label;
    wrapper.appendChild(control);
    return wrapper;
}

function proficiencyCountAtLevel(level) {
    return 3 + [3, 5, 7].filter((rewardLevel) => level >= rewardLevel).length;
}

function attributeIncreasesAtLevel(level) {
    return [2, 4, 6, 8].filter((rewardLevel) => level >= rewardLevel).length;
}

function validAttributeProgression(values, level) {
    const upgrades = attributeIncreasesAtLevel(level);
    function assign(index, remaining, available) {
        if (index === values.length) return remaining === 0;
        for (let i = 0; i < available.length; i++) {
            const base = available[i];
            const increase = values[index] - base;
            if (increase < 0 || increase > remaining) continue;
            const next = available.slice();
            next.splice(i, 1);
            if (assign(index + 1, remaining - increase, next)) return true;
        }
        return false;
    }
    return assign(0, upgrades, startingAttributes.slice());
}

function renderSheet() {
    const view = skillSheet;
    view.innerHTML = `
        <div class="print-sheet-header">
            <img src="source/images/pob_logo.png" alt="Odyssey Beyond">
            <div><p class="eyebrow">Trainer character record</p><h1>Odyssey Beyond</h1><p>A story-first Pokémon tabletop adventure</p></div>
            <span class="print-version">Rules ${rulesData.metadata.version}</span>
        </div>
        <div class="page-heading"><p class="eyebrow">Character creator · autosaves in this browser</p><h1 id="sheet-title">Your Trainer sheet</h1><p>Start with the story, then shape your Trainer and their Pokémon partners.</p></div>
        <div class="sheet-toolbar">
            <span id="save-indicator" class="save-indicator">Saved on this device</span>
            <div class="toolbar-actions">
                <button class="button button-outline" id="export-character" type="button">Export JSON</button>
                <button class="button button-outline" id="print-character" type="button">Print / save PDF</button>
                <button class="button button-danger" id="reset-character" type="button">Start over</button>
            </div>
        </div>
        <div class="sheet-layout">
            <form id="character-form" class="sheet-main" autocomplete="off">
                <section class="sheet-card"><div class="section-title"><div><p class="eyebrow">01 · The person</p><h2>Trainer identity</h2></div></div><div id="bio-fields" class="form-grid"></div></section>
                <section class="sheet-card"><div class="section-title"><div><p class="eyebrow">02 · The build</p><h2>Attributes &amp; skills</h2></div><span class="counter" id="attribute-counter"></span></div><p class="helper-text">Starting scores are 4, 3, 3, 2, 2, and 1. Level rewards can raise an attribute by 1, to a maximum of 5.</p><div id="attribute-fields" class="attribute-grid"></div><div id="attribute-feedback" class="inline-feedback" aria-live="polite"></div><div class="level-controls"></div><h3 class="subheading">Skill proficiencies <span class="counter" id="skill-counter"></span></h3><p class="helper-text">Choose three at level 1. Gain another proficiency at levels 3, 5, and 7.</p><div id="skill-fields" class="skill-grid"></div></section>
                <section class="sheet-card"><div class="section-title"><div><p class="eyebrow">03 · Your companions</p><h2>Pokémon roster <span class="counter" id="pokemon-count"></span></h2></div><button class="button button-small button-outline" id="add-pokemon" type="button">＋ Add Pokémon</button></div><p class="helper-text">Record the printed card details. Your active roster can hold up to six Pokémon; starting characters begin with two Basic Pokémon.</p><div id="pokemon-list" class="collection-list"></div></section>
                <section class="sheet-card"><div class="section-title"><div><div><p class="eyebrow">04 · Pack for the road</p><h2>Inventory</h2></div></div><button class="button button-small button-outline" id="add-item" type="button">＋ Add item</button></div><div class="funds-row"></div><div id="inventory-list" class="collection-list"></div></section>
            </form>
            <aside class="sheet-aside">
                <section class="aside-card"><p class="eyebrow">Character snapshot</p><h2 id="character-name">Your adventure awaits</h2><p id="character-summary">Fill in your Trainer details to see your progress here.</p><div class="snapshot-stat"><span>Level</span><strong id="summary-level">1</strong></div><div class="snapshot-stat"><span>Experience</span><strong id="summary-xp">0 XP</strong></div><div class="snapshot-stat"><span>Proficiencies</span><strong id="summary-skills">0 / 3</strong></div><div class="snapshot-stat"><span>Pokémon</span><strong id="summary-pokemon">0 / 6</strong></div><div id="sheet-notices" class="sheet-notices"></div></section>
                <section class="aside-card note-card"><p class="eyebrow">A note on cards</p><p>Physical Pokémon TCG cards are the source of battle statistics. Record their printed details here; the card remains the authoritative reference.</p></section>
            </aside>
        </div>`;

    const bioFields = view.querySelector("#bio-fields");
    sheetSchema.bio.forEach(([label, type, limit]) => {
        const wide = limit > 100 ? "wide-field" : "";
        const field = fieldControl("bio", label, limit > 100 ? "LongText" : type, character.bio[label], limit);
        if (wide) field.classList.add(wide);
        bioFields.appendChild(field);
    });

    const attributeOptions = [1, 2, 3, 4, 5].map((score) => ({ value: score, label: `${score} · modifier ${score - 3 > 0 ? "+" : ""}${score - 3}` }));
    const attributeFields = view.querySelector("#attribute-fields");
    sheetSchema.attributes.forEach(([label]) => {
        attributeFields.appendChild(fieldControl("attributes", label, "Number", character.attributes[label], 1, attributeOptions));
    });
    const levelControls = view.querySelector(".level-controls");
    levelControls.appendChild(fieldControl("meta", "Level", "Number", character.level, 1,
        Array.from({ length: 8 }, (_, index) => ({ value: index + 1, label: `Level ${index + 1}` }))));
    levelControls.appendChild(fieldControl("meta", "Experience points", "Number", character.xp, 4));

    const skillFields = view.querySelector("#skill-fields");
    sheetSchema.skills.forEach(([label]) => {
        const wrapper = document.createElement("label");
        wrapper.className = "skill-option";
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = Boolean(character.skills[label]);
        checkbox.dataset.field = "skills:" + label;
        const copy = document.createElement("span");
        copy.textContent = label;
        const attribute = document.createElement("small");
        attribute.textContent = skillAttributes[label];
        wrapper.append(checkbox, copy, attribute);
        skillFields.appendChild(wrapper);
    });

    const pokemonList = view.querySelector("#pokemon-list");
    if (!character.pokemon.length) {
        pokemonList.appendChild(emptyCollection("No Pokémon added yet. Add the cards for your starting partners."));
    }
    character.pokemon.forEach((pokemon, index) => {
        const card = document.createElement("article");
        card.className = "collection-card";
        card.innerHTML = `<div class="collection-heading"><strong>Pokémon ${index + 1}</strong><button type="button" class="remove-button" data-remove="pokemon" data-index="${index}" aria-label="Remove Pokémon ${index + 1}">Remove</button></div>`;
        const grid = document.createElement("div");
        grid.className = "collection-fields pokemon-fields";
        [
            ["name", "Name", "text"], ["hp", "HP", "number"], ["type", "Type", "text"],
            ["stage", "Evolution stage", "text"], ["weakness", "Weakness", "text"],
            ["retreat", "Retreat cost", "text"], ["notes", "Card / relationship notes", "textarea"]
        ].forEach(([key, label, type]) => {
            const field = document.createElement("label");
            field.className = key === "notes" ? "field wide-field" : "field";
            field.appendChild(Object.assign(document.createElement("span"), { textContent: label }));
            const input = type === "textarea" ? document.createElement("textarea") : document.createElement("input");
            if (type !== "textarea") input.type = type;
            if (type === "textarea") input.rows = 2;
            if (type === "number") input.min = "0";
            input.value = pokemon[key] || "";
            input.dataset.collection = "pokemon";
            input.dataset.index = index;
            input.dataset.key = key;
            field.appendChild(input);
            grid.appendChild(field);
        });
        card.appendChild(grid);

        const attackSection = document.createElement("section");
        attackSection.className = "pokemon-attacks";
        const attackHeading = document.createElement("div");
        attackHeading.className = "attacks-heading";
        const attackTitle = document.createElement("h4");
        attackTitle.textContent = "Printed attacks";
        const attackCount = document.createElement("span");
        attackCount.className = "counter";
        attackCount.textContent = `${(pokemon.attacks || []).length} / 4`;
        const addAttack = document.createElement("button");
        addAttack.type = "button";
        addAttack.className = "button button-small button-outline";
        addAttack.dataset.addAttack = String(index);
        addAttack.textContent = "＋ Add attack";
        addAttack.disabled = (pokemon.attacks || []).length >= 4;
        attackHeading.append(attackTitle, attackCount, addAttack);
        attackSection.appendChild(attackHeading);
        const attackList = document.createElement("div");
        attackList.className = "attack-list";
        (pokemon.attacks || []).forEach((attack, attackIndex) => {
            const attackCard = document.createElement("div");
            attackCard.className = "attack-card";
            const attackCardHeading = document.createElement("div");
            attackCardHeading.className = "attack-card-heading";
            const title = document.createElement("strong");
            title.textContent = `Attack ${attackIndex + 1}`;
            const removeAttack = document.createElement("button");
            removeAttack.type = "button";
            removeAttack.className = "remove-button";
            removeAttack.dataset.removeAttack = String(attackIndex);
            removeAttack.dataset.pokemonIndex = String(index);
            removeAttack.setAttribute("aria-label", `Remove attack ${attackIndex + 1}`);
            removeAttack.textContent = "Remove";
            attackCardHeading.append(title, removeAttack);
            attackCard.appendChild(attackCardHeading);
            const attackFields = document.createElement("div");
            attackFields.className = "attack-fields";
            [
                ["energy", "Energy requirement", "e.g. 1 Fire, 2 Colorless"],
                ["name", "Attack name", "Printed attack name"],
                ["damage", "Damage", "e.g. 30 or 20+"]
            ].forEach(([key, label, placeholder]) => {
                const field = document.createElement("label");
                field.className = "field";
                field.appendChild(Object.assign(document.createElement("span"), { textContent: label }));
                const input = document.createElement("input");
                input.type = "text";
                input.maxLength = key === "damage" ? 20 : 80;
                input.placeholder = placeholder;
                input.value = attack[key] || "";
                input.dataset.attackIndex = String(attackIndex);
                input.dataset.pokemonIndex = String(index);
                input.dataset.key = key;
                field.appendChild(input);
                attackFields.appendChild(field);
            });
            attackCard.appendChild(attackFields);
            attackList.appendChild(attackCard);
        });
        if (!(pokemon.attacks || []).length) {
            attackList.appendChild(emptyCollection("No attacks added. Add up to four attacks from the card."));
        }
        attackSection.appendChild(attackList);
        card.appendChild(attackSection);
        pokemonList.appendChild(card);
    });

    const inventoryList = view.querySelector("#inventory-list");
    if (!character.inventory.length) inventoryList.appendChild(emptyCollection("Your inventory is empty."));
    character.inventory.forEach((item, index) => {
        const row = document.createElement("div");
        row.className = "inventory-row";
        [["name", "Item", "text"], ["quantity", "Qty", "number"], ["notes", "Notes", "text"]].forEach(([key, label, type]) => {
            const field = document.createElement("label");
            field.className = "field";
            field.appendChild(Object.assign(document.createElement("span"), { textContent: label }));
            const input = document.createElement("input");
            input.type = type;
            input.value = item[key] ?? "";
            if (type === "number") input.min = "0";
            input.dataset.collection = "inventory";
            input.dataset.index = index;
            input.dataset.key = key;
            field.appendChild(input);
            row.appendChild(field);
        });
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "remove-button";
        remove.dataset.remove = "inventory";
        remove.dataset.index = index;
        remove.textContent = "Remove";
        row.appendChild(remove);
        inventoryList.appendChild(row);
    });

    const fundsField = fieldControl("meta", "Pokédollars", "Number", character.funds, 6);
    fundsField.classList.add("funds-field");
    view.querySelector(".funds-row").appendChild(fundsField);
    updateSheetSummary();
    bindSheetEvents();
}

function emptyCollection(message) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = message;
    return empty;
}

function readFormValues() {
    const form = skillSheet.querySelector("#character-form");
    form.querySelectorAll("[data-field]").forEach((control) => {
        const [section, key] = control.dataset.field.split(":");
        const value = control.type === "checkbox" ? control.checked : control.value;
        if (section === "meta") character[key === "Level" ? "level" : key === "Experience points" ? "xp" : "funds"] = Number(value) || 0;
        else character[section][key] = value;
    });
    form.querySelectorAll("[data-collection]").forEach((control) => {
        const collection = character[control.dataset.collection];
        if (!collection[control.dataset.index]) collection[control.dataset.index] = {};
        collection[control.dataset.index][control.dataset.key] =
            control.type === "number" ? (Number(control.value) || 0) : control.value;
    });
    form.querySelectorAll("[data-attack-index]").forEach((control) => {
        const pokemon = character.pokemon[control.dataset.pokemonIndex];
        if (!pokemon) return;
        if (!Array.isArray(pokemon.attacks)) pokemon.attacks = [];
        const attackIndex = Number(control.dataset.attackIndex);
        if (!pokemon.attacks[attackIndex]) pokemon.attacks[attackIndex] = { energy: "", name: "", damage: "" };
        pokemon.attacks[attackIndex][control.dataset.key] = control.value;
    });
}

function updateSheetSummary() {
    const level = Number(character.level) || 1;
    const proficient = Object.values(character.skills).filter(Boolean).length;
    const targetSkills = proficiencyCountAtLevel(level);
    const scores = sheetSchema.attributes.map(([label]) => Number(character.attributes[label]));
    const attributesValid = validAttributeProgression(scores, level);
    const xpMatches = character.xp >= levelXp[level - 1] &&
        (level === 8 || character.xp < levelXp[level]);
    skillSheet.querySelector("#attribute-counter").textContent = `${attributeIncreasesAtLevel(level)} level-up increase${attributeIncreasesAtLevel(level) === 1 ? "" : "s"} available`;
    skillSheet.querySelector("#skill-counter").textContent = `${proficient} / ${targetSkills} selected`;
    skillSheet.querySelector("#pokemon-count").textContent = `${character.pokemon.length} / 6`;
    skillSheet.querySelector("#character-name").textContent = character.bio.Name || "Your adventure awaits";
    skillSheet.querySelector("#character-summary").textContent =
        [character.bio.Occupation, character.bio["Home Town"]].filter(Boolean).join(" · ") || "Fill in your Trainer details to see your progress here.";
    skillSheet.querySelector("#summary-level").textContent = String(level);
    skillSheet.querySelector("#summary-xp").textContent = `${character.xp} XP`;
    skillSheet.querySelector("#summary-skills").textContent = `${proficient} / ${targetSkills}`;
    skillSheet.querySelector("#summary-pokemon").textContent = `${character.pokemon.length} / 6`;
    const feedback = skillSheet.querySelector("#attribute-feedback");
    feedback.textContent = attributesValid
        ? "Attribute scores match the starting array and level rewards."
        : "Check the starting scores and level-up increases; attributes must stay between 1 and 5.";
    feedback.classList.toggle("error", !attributesValid);
    const notices = [];
    if (proficient !== targetSkills) notices.push(`Select exactly ${targetSkills} skill proficiencies for level ${level}.`);
    if (!xpMatches) notices.push(`Level ${level} normally corresponds to ${levelXp[level - 1]}${level < 8 ? `–${levelXp[level] - 1}` : "+"} XP.`);
    if (character.pokemon.length < 2) notices.push("Starting characters begin with two Basic Pokémon.");
    skillSheet.querySelector("#sheet-notices").replaceChildren(...notices.map((notice) => {
        const p = document.createElement("p");
        p.textContent = notice;
        return p;
    }));
    const addPokemon = skillSheet.querySelector("#add-pokemon");
    addPokemon.disabled = character.pokemon.length >= 6;
}

function bindSheetEvents() {
    const form = skillSheet.querySelector("#character-form");
    form.addEventListener("input", onSheetEdit);
    form.addEventListener("change", onSheetEdit);
    form.addEventListener("click", (event) => {
        const addAttack = event.target.closest("[data-add-attack]");
        if (addAttack) {
            readFormValues();
            const pokemon = character.pokemon[Number(addAttack.dataset.addAttack)];
            if (pokemon && pokemon.attacks.length < 4) {
                pokemon.attacks.push({ energy: "", name: "", damage: "" });
                saveCharacter();
                renderSheet();
            }
            return;
        }
        const removeAttack = event.target.closest("[data-remove-attack]");
        if (removeAttack) {
            readFormValues();
            const pokemon = character.pokemon[Number(removeAttack.dataset.pokemonIndex)];
            if (pokemon) pokemon.attacks.splice(Number(removeAttack.dataset.removeAttack), 1);
            saveCharacter();
            renderSheet();
            return;
        }
        const remove = event.target.closest("[data-remove]");
        if (!remove) return;
        readFormValues();
        character[remove.dataset.remove].splice(Number(remove.dataset.index), 1);
        saveCharacter();
        renderSheet();
    });
    skillSheet.querySelector("#add-pokemon").addEventListener("click", () => {
        readFormValues();
        if (character.pokemon.length >= 6) return;
        character.pokemon.push({ attacks: [{ energy: "", name: "", damage: "" }] });
        saveCharacter();
        renderSheet();
    });
    skillSheet.querySelector("#add-item").addEventListener("click", () => {
        readFormValues();
        character.inventory.push({ name: "", quantity: 1, notes: "" });
        saveCharacter();
        renderSheet();
    });
    skillSheet.querySelector("#export-character").addEventListener("click", exportCharacter);
    skillSheet.querySelector("#print-character").addEventListener("click", () => window.print());
    skillSheet.querySelector("#reset-character").addEventListener("click", () => {
        if (!window.confirm("Start a new character? This replaces the character saved in this browser.")) return;
        character = freshCharacter();
        saveCharacter();
        renderSheet();
    });
}

function onSheetEdit(event) {
    readFormValues();
    if (event.target.dataset.field === "meta:Level") {
        const level = Math.min(8, Math.max(1, Number(event.target.value) || 1));
        character.level = level;
        event.target.value = String(level);
    }
    if (event.target.dataset.field === "meta:Experience points") character.xp = Math.max(0, Number(event.target.value) || 0);
    if (event.target.dataset.field === "meta:Pokédollars") character.funds = Math.max(0, Number(event.target.value) || 0);
    updateSheetSummary();
    saveCharacter();
}

function exportCharacter() {
    readFormValues();
    const blob = new Blob([JSON.stringify(character, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    const safeName = (character.bio.Name || "trainer").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    link.download = `odyssey-beyond-${safeName || "trainer"}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
    statusMessage("Character exported as JSON.");
}

function renderTools() {
    const view = document.getElementById("tools-view");
    view.innerHTML = `
        <div class="page-heading"><p class="eyebrow">At the table</p><h1 id="tools-title">Dice &amp; quick tools</h1><p>Make a rules-based check, or keep the essentials close during play.</p></div>
        <div class="tools-layout">
            <section class="tool-card dice-card"><p class="eyebrow">Check roller</p><h2>What are you attempting?</h2>
                <form id="roll-form">
                    <label class="field"><span>Check type</span><select id="check-type"><option value="skill">Skill check</option><option value="catch">Catching check</option></select></label>
                    <label class="field"><span>Skill</span><select id="roll-skill"></select></label>
                    <label class="field"><span>Attribute</span><select id="roll-attribute"></select></label>
                    <label class="field"><span>Difficulty</span><select id="roll-target"><option value="0">No target (show total only)</option><option value="8">Very Easy · 8</option><option value="11">Easy · 11</option><option value="14" selected>Moderate · 14</option><option value="17">Difficult · 17</option><option value="20">Very Difficult · 20</option></select></label>
                    <label class="field"><span>Capture equipment</span><select id="capture-bonus"><option value="0">No equipment bonus</option><option value="0">Poké Ball · +0</option><option value="2">Great Ball · +2</option><option value="4">Ultra Ball · +4</option></select></label>
                    <fieldset class="roll-options"><legend>Roll conditions</legend><label><input id="background-bonus" type="checkbox"> Use my background bonus (+2)</label><div class="advantage-options"><label><input type="radio" name="advantage" value="normal" checked> Normal</label><label><input type="radio" name="advantage" value="advantage"> Advantage</label><label><input type="radio" name="advantage" value="disadvantage"> Disadvantage</label></div></fieldset>
                    <button class="button button-primary roll-button" type="submit">Roll D20</button>
                </form>
                <div id="roll-result" class="roll-result" aria-live="polite"><span>YOUR RESULT</span><p>Choose your check and roll when ready.</p></div>
            </section>
            <aside class="tool-card quick-tools"><p class="eyebrow">Pocket reference</p><h2>The essentials</h2>
                <div class="reference-block"><h3>Skill check</h3><p class="formula-small">D20 + attribute modifier + proficiency</p><p>Proficiency adds +2 when you are trained in the skill.</p></div>
                <div class="reference-block"><h3>Difficulty targets</h3><ul><li>Very Easy <strong>8</strong></li><li>Easy <strong>11</strong></li><li>Moderate <strong>14</strong></li><li>Difficult <strong>17</strong></li><li>Very Difficult <strong>20</strong></li></ul></div>
                <div class="reference-block"><h3>Advantage / disadvantage</h3><p>Roll two D20s and keep the higher result with advantage, or the lower result with disadvantage. They cancel each other out.</p></div>
                <div class="reference-block"><h3>Battle snapshot</h3><p>One Active Pokémon, up to three Benched. Generate and attach one Energy each turn. The first battler cannot attack on their first turn. First to three knockout points wins.</p></div>
                <button class="text-button" type="button" data-open-view="rules">Read the full rules <span aria-hidden="true">→</span></button>
            </aside>
        </div>`;
    const skillSelect = view.querySelector("#roll-skill");
    sheetSchema.skills.forEach(([skill]) => {
        const option = document.createElement("option");
        option.value = skill;
        option.textContent = skill;
        skillSelect.appendChild(option);
    });
    const attributeSelect = view.querySelector("#roll-attribute");
    sheetSchema.attributes.forEach(([attribute]) => {
        const option = document.createElement("option");
        option.value = attribute;
        option.textContent = attribute;
        attributeSelect.appendChild(option);
    });
    skillSelect.addEventListener("change", updateRollAttribute);
    view.querySelector("#check-type").addEventListener("change", updateRollMode);
    view.querySelector("#roll-form").addEventListener("submit", rollCheck);
    updateRollAttribute();
    updateRollMode();
}

function updateRollAttribute() {
    const skill = document.getElementById("roll-skill").value;
    const isCatch = document.getElementById("check-type").value === "catch";
    document.getElementById("roll-attribute").value = isCatch ? "Wisdom" : skillAttributes[skill] || "Strength";
}

function updateRollMode() {
    const isCatch = document.getElementById("check-type").value === "catch";
    const attribute = document.getElementById("roll-attribute");
    const equipment = document.getElementById("capture-bonus");
    attribute.disabled = isCatch;
    equipment.disabled = !isCatch;
    if (isCatch) attribute.value = "Wisdom";
    else updateRollAttribute();
}

async function rollCheck(event) {
    event.preventDefault();
    if (isRolling) return;
    isRolling = true;
    const isCatch = document.getElementById("check-type").value === "catch";
    const skill = document.getElementById("roll-skill").value;
    const attribute = isCatch ? "Wisdom" : document.getElementById("roll-attribute").value;
    const score = Math.max(1, Math.min(5, Number(character.attributes[attribute]) || 1));
    const modifier = score - 3;
    const proficient = Boolean(character.skills[skill]);
    const proficiencyBonus = proficient ? 2 : 0;
    const backgroundBonus = document.getElementById("background-bonus").checked ? 2 : 0;
    const equipmentBonus = isCatch ? Number(document.getElementById("capture-bonus").value) : 0;
    const target = Number(document.getElementById("roll-target").value);
    const mode = document.querySelector('input[name="advantage"]:checked').value;
    const dice = [1 + Math.floor(Math.random() * 20)];
    if (mode !== "normal") dice.push(1 + Math.floor(Math.random() * 20));
    const kept = dice.length === 1 ? dice[0] : mode === "advantage" ? Math.max(...dice) : Math.min(...dice);
    const total = kept + modifier + proficiencyBonus + backgroundBonus + equipmentBonus;
    const success = target > 0 && total >= target;
    const result = document.getElementById("roll-result");
    const rollButton = document.querySelector(".roll-button");
    result.classList.toggle("success", success);
    result.classList.toggle("failure", target > 0 && !success);
    result.classList.add("rolling");
    result.setAttribute("aria-busy", "true");
    result.innerHTML = `<span>ROLLING THE D20</span><div class="d20-scene" aria-hidden="true"><div class="d20-die"><span id="rolling-die-value">${1 + Math.floor(Math.random() * 20)}</span></div></div><p>Finding your result…</p>`;
    rollButton.disabled = true;
    statusMessage("Rolling the D20.");

    let animationTimer;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        animationTimer = window.setInterval(() => {
            const face = result.querySelector("#rolling-die-value");
            if (face) face.textContent = String(1 + Math.floor(Math.random() * 20));
        }, 85);
        await new Promise((resolve) => window.setTimeout(resolve, 1050));
    }
    if (animationTimer) window.clearInterval(animationTimer);

    result.classList.remove("rolling");
    result.innerHTML = `<span>${success ? "SUCCESS" : target > 0 ? "NOT THIS TIME" : "CHECK TOTAL"}</span><strong>${total}</strong><p>D20${dice.length > 1 ? ` rolls ${dice.join(" &amp; ")}, kept ${kept}` : ` roll ${kept}`} ${modifier >= 0 ? "+" : "−"}${Math.abs(modifier)} attribute${proficiencyBonus ? ` +${proficiencyBonus} proficiency` : ""}${backgroundBonus ? " +2 background" : ""}${equipmentBonus ? ` +${equipmentBonus} equipment` : ""}${target > 0 ? ` · target ${target}` : ""}</p>`;
    result.removeAttribute("aria-busy");
    rollButton.disabled = false;
    isRolling = false;
    statusMessage(`Roll result ${total}${target > 0 ? success ? ", success." : ", below target." : "."}`);
}

function openView(name) {
    document.querySelectorAll(".view").forEach((view) => {
        const active = view.id === name + "-view";
        view.hidden = !active;
        view.classList.toggle("active", active);
    });
    document.querySelectorAll(".nav-button").forEach((button) => {
        const active = button.dataset.view === name;
        button.classList.toggle("active", active);
        if (active) button.setAttribute("aria-current", "page");
        else button.removeAttribute("aria-current");
    });
    if (name === "sheet") renderSheet();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

async function initialize() {
    const scriptUrl = document.currentScript ? document.currentScript.src : document.querySelector('script[src$="main.js"]').src;
    const dataUrl = new URL("data/", scriptUrl);
    try {
        const [rulesResponse, sheetResponse] = await Promise.all([
            fetch(new URL("core_rules.json", dataUrl)),
            fetch(new URL("character_sheet.json", dataUrl))
        ]);
        if (!rulesResponse.ok) throw new Error(`Could not load core_rules.json (${rulesResponse.status}).`);
        if (!sheetResponse.ok) throw new Error(`Could not load character_sheet.json (${sheetResponse.status}).`);
        [rulesData, sheetSchema] = await Promise.all([rulesResponse.json(), sheetResponse.json()]);
        if (!rulesData.sections || !sheetSchema.sheet_data) throw new Error("The rules or character sheet data has an unexpected format.");
        sheetSchema = sheetSchema.sheet_data;
        character = loadCharacter();
        renderHome();
        renderRules();
        renderSheet();
        renderTools();
        document.getElementById("rules-version").textContent = rulesData.metadata.version;
        document.querySelectorAll(".nav-button").forEach((button) => {
            button.addEventListener("click", () => openView(button.dataset.view));
        });
        document.body.addEventListener("click", (event) => {
            const button = event.target.closest("[data-open-view]");
            if (button) openView(button.dataset.openView);
        });
    } catch (error) {
        document.getElementById("home-view").innerHTML =
            `<div class="load-error"><h1>We couldn't load the adventure.</h1><p>${String(error.message).replace(/[&<>"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[character])}</p><p>Check that both JSON files are available alongside this page, then refresh.</p></div>`;
        statusMessage("The site could not load its rules and character data.");
    }
}

initialize();
