// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - //
const clanConfig = {
    info: {
        name: "Raider Support Operations",
        tag: "RSO",
        description: "A support-first fan community for ARC Raiders.",
        discordInviteUrl: "https://dc.gg/rso"
    },
    ranks: [
        [
            "Raider",
            "A new RSO trainee member."
        ],
        [
            "Soldier",
            "The first rank within the RSO. Can usually lead a squad of 'Raider's."
        ],
        [
            "Officer",
            "A senior rank within the RSO. Trained to effectively lead squads comprised of 'Soldier's and 'Raider's."
        ],
        [
            "Coordinator",
            "The most senior rank within the RSO. Usually responsible for creating or leading a 'Cadre' (a sub-group within the RSO - up to 4 squads, minimum of 1 squad)."
        ]
    ],
    roles: [
        [
            "Weapons Specialist",
            "Provides support in the way of firepower and backup in dangerous combat situations."
        ],
        [
            "Combat Engineer",
            "Has the ability to craft and create resources and equipment on-the-go while deployed."
        ],
        [
            "Combat Medic",
            "A vital team member who aims to provide medical care to those in need."
        ],
        [
            "Operative",
            "Provides a general universal coverage of support, a role usually occupying 2 spaces in a squad."
        ],
        [
            "Raiding Guide",
            "A specialist who guides new or returning players in understanding and getting comfortable with the game."
        ]
    ],
    cadres: [
        {
            name: "Core",
            description: "The core roster / cadre of the RSO. Members at the rank of 'Raider' usually remain here until they rank up, allowing transfer to another Cadre should they wish.",
            logo: "source/rso-logo.png"
        }
    ]
};
// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - //

const rosterGrid = document.querySelector("#roster-grid");
const rosterStatus = document.querySelector("#roster-status");
const searchInput = document.querySelector("#roster-search");
const cadreFilter = document.querySelector("#cadre-filter");
let rosterMembers = [];

function makeElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
}

function renderRanks() {
    const rankList = document.querySelector("#rank-list");
    clanConfig.ranks.forEach(([name, description], index) => {
        const row = makeElement("article", "rank-row");
        const number = makeElement("span", "rank-number", String(index + 1).padStart(2, "0"));
        const copy = makeElement("div", "rank-copy");
        copy.append(makeElement("h3", "", name), makeElement("p", "", description));
        row.append(number, copy, makeElement("span", "rank-arrow", "↗"));
        rankList.append(row);
    });
}

function renderCadres() {
    const cadreList = document.querySelector("#cadre-list");
    const cadreCount = document.querySelector("#cadre-count");
    const panelCount = document.querySelector("#cadre-panel-count");
    cadreCount.textContent = String(clanConfig.cadres.length).padStart(2, "0");
    panelCount.textContent = String(clanConfig.cadres.length).padStart(2, "0");

    clanConfig.cadres.forEach((cadre, index) => {
        const card = makeElement("article", "cadre-card");
        const image = document.createElement("img");
        image.src = cadre.logo;
        image.alt = "";
        image.width = 54;
        image.height = 54;
        const copy = makeElement("div", "cadre-copy");
        copy.append(makeElement("span", "cadre-index", `UNIT ${String(index + 1).padStart(2, "0")}`));
        copy.append(makeElement("h3", "", cadre.name), makeElement("p", "", cadre.description));
        card.append(image, copy);
        cadreList.append(card);

        const option = document.createElement("option");
        option.value = cadre.name;
        option.textContent = cadre.name;
        cadreFilter.append(option);
    });
}

function renderRoles() {
    const roleGrid = document.querySelector("#role-grid");
    const roleSelect = document.querySelector("#join-role");
    clanConfig.roles.forEach(([name, description], index) => {
        const article = makeElement("article", "role-card");
        article.append(
            makeElement("span", "role-index", `0${index + 1}`),
            makeElement("h3", "", name),
            makeElement("p", "", description),
            makeElement("span", "role-line", "")
        );
        roleGrid.append(article);

        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        roleSelect.append(option);
    });
}

function renderRoster() {
    const query = searchInput.value.trim().toLocaleLowerCase();
    const selectedCadre = cadreFilter.value;
    const filteredMembers = rosterMembers.filter((member) => {
        const matchesQuery = [member.display_name, member.rank, member.role, member.cadre]
            .some((value) => String(value || "").toLocaleLowerCase().includes(query));
        return matchesQuery && (selectedCadre === "all" || member.cadre === selectedCadre);
    });

    rosterGrid.replaceChildren();
    rosterStatus.textContent = `${filteredMembers.length} ${filteredMembers.length === 1 ? "operative" : "operatives"} listed`;

    if (filteredMembers.length === 0) {
        rosterGrid.append(makeElement("p", "roster-empty", rosterMembers.length ? "No operatives match that search." : "The roster is being assembled. Check back soon."));
        return;
    }

    filteredMembers.forEach((member, index) => {
        const card = makeElement("article", "operative-card");
        const top = makeElement("div", "operative-top");
        const avatar = makeElement("span", "operative-avatar", (member.display_name || "?").slice(0, 2).toUpperCase());
        const callsign = makeElement("span", "operative-id", `RSO / ${String(index + 1).padStart(2, "0")}`);
        top.append(avatar, callsign);
        const details = makeElement("div", "operative-details");
        details.append(makeElement("h3", "", member.display_name || "Unknown operative"));
        details.append(makeElement("p", "operative-rank", member.rank || "Raider"));
        const footer = makeElement("div", "operative-footer");
        footer.append(makeElement("span", "operative-role", member.role || "Unassigned"));
        footer.append(makeElement("span", "operative-cadre", member.cadre || "Unassigned cadre"));
        card.append(top, details, footer);
        rosterGrid.append(card);
    });
}

function formatUpdatedAt(metadata) {
    const [date, time] = metadata?.last_updated || [];
    return date ? `ROSTER LAST UPDATED / ${date}${time ? ` · ${time}` : ""}` : "";
}

async function loadRoster() {
    try {
        const response = await fetch("source/data/roster.json", { cache: "no-store" });
        if (!response.ok) throw new Error(`Roster request failed (${response.status})`);
        const data = await response.json();
        rosterMembers = Array.isArray(data.roster) ? data.roster : [];
        document.querySelector("#member-count").textContent = String(rosterMembers.length).padStart(2, "0");
        document.querySelector("#roster-updated").textContent = formatUpdatedAt(data.metadata);
        renderRoster();
    } catch (error) {
        rosterStatus.textContent = "Roster unavailable";
        rosterGrid.replaceChildren(makeElement("p", "roster-empty", "We couldn't load the roster just now. Please try again later."));
        document.querySelector("#member-count").textContent = "—";
        console.error("Unable to load RSO roster:", error);
    }
}

function setupNavigation() {
    const toggle = document.querySelector(".menu-toggle");
    const navigation = document.querySelector("#primary-nav");
    const facilityMenus = navigation.querySelectorAll(".nav-dropdown");
    toggle.addEventListener("click", () => {
        const isOpen = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", String(!isOpen));
        toggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
        navigation.classList.toggle("is-open", !isOpen);
    });
    navigation.addEventListener("click", (event) => {
        if (event.target.closest("a")) {
            toggle.setAttribute("aria-expanded", "false");
            toggle.setAttribute("aria-label", "Open navigation");
            navigation.classList.remove("is-open");
            facilityMenus.forEach((menu) => { menu.open = false; });
        }
    });
}

function setupHashRoutes() {
    const rulesPage = document.querySelector("#rules");
    const exchangePage = document.querySelector(".exchange-page");
    const missionsPage = document.querySelector("#missions");
    const homeSections = [...document.querySelectorAll("main > section:not(.route-page)")];
    const homeTitle = document.title;

    function renderRoute() {
        const hash = window.location.hash;
        const isRulesPage = hash === "#rules";
        const isExchangePage = hash === "#exchange" || hash.startsWith("#exchange-");
        const isMissionsPage = hash === "#missions" || hash.startsWith("#missions-");
        const isStandalonePage = isRulesPage || isExchangePage || isMissionsPage;
        homeSections.forEach((section) => {
            section.hidden = isStandalonePage;
        });
        rulesPage.hidden = !isRulesPage;
        exchangePage.hidden = !isExchangePage;
        missionsPage.hidden = !isMissionsPage;
        document.title = isRulesPage
            ? "Server Rules | Raider Support Operations"
            : isExchangePage
                ? "The Exchange | Raider Support Operations"
                : isMissionsPage
                    ? "RSO Missions | Raider Support Operations"
                    : homeTitle;

        if (isRulesPage || hash === "#exchange" || hash === "#missions") {
            window.scrollTo(0, 0);
            return;
        }

        const targetId = hash.slice(1);
        if (targetId) {
            requestAnimationFrame(() => document.getElementById(targetId)?.scrollIntoView());
        } else {
            window.scrollTo(0, 0);
        }
    }

    window.addEventListener("hashchange", renderRoute);
    renderRoute();
}

function setupDiscordLinks() {
    const inviteUrl = clanConfig.info.discordInviteUrl.trim();

    document.querySelectorAll("[data-discord-link]").forEach((link) => {
        if (!inviteUrl) {
            link.removeAttribute("href");
            link.setAttribute("aria-disabled", "true");
            link.setAttribute("tabindex", "-1");
            link.textContent = link.dataset.pendingLabel || "Discord Link Pending";
            return;
        }

        link.href = inviteUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.removeAttribute("aria-disabled");
        link.removeAttribute("tabindex");
        const arrow = makeElement("span", "", "↗");
        arrow.setAttribute("aria-hidden", "true");
        link.replaceChildren(document.createTextNode("Join Discord "), arrow);
    });
}

async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return;
    }
    const temporaryInput = makeElement("textarea");
    temporaryInput.value = text;
    temporaryInput.setAttribute("readonly", "");
    temporaryInput.style.position = "fixed";
    temporaryInput.style.opacity = "0";
    document.body.append(temporaryInput);
    temporaryInput.select();
    const copied = document.execCommand("copy");
    temporaryInput.remove();
    if (!copied) throw new Error("Clipboard access was denied");
}

function setupJoinForm() {
    const form = document.querySelector("#join-form");
    const feedback = document.querySelector("#form-feedback");
    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const formData = new FormData(form);
        const intro = `Hi RSO, I'm ${formData.get("name")}. I usually play as a ${formData.get("role")}, and I'd like to run with the crew.`;
        const button = form.querySelector("button[type='submit'] span:first-child");
        try {
            await copyText(intro);
            feedback.textContent = "Intro copied. Paste it wherever you connect with the crew.";
            button.textContent = "Copied to clipboard";
        } catch (error) {
            feedback.textContent = "Clipboard access wasn't available. Please try again in a secure browser context.";
            console.error("Unable to copy RSO intro:", error);
        }
    });
}

searchInput.addEventListener("input", renderRoster);
cadreFilter.addEventListener("change", renderRoster);
renderRanks();
renderCadres();
renderRoles();
setupNavigation();
setupHashRoutes();
setupDiscordLinks();
setupJoinForm();
loadRoster();