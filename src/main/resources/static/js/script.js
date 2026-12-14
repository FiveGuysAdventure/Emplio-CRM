// ---------- SIDER ----------
let currentLeads = [];
let currentPage = 1;
let originalLeads = [];
let sortDirection = null; // null = standard, "asc" eller "desc"
const PAGE_SIZE = 20;


function showAllLeadsPage() {
    return `
        <section class="leads-overview-page">
            <h1>Leads Liste</h1>

            <div class="panel">

                <div class="leads-toolbar">

                    <div class="company-search">
                        <input
                            type="search"
                            id="company-search-input"
                            placeholder="Søg efter virksomhed eller CVR..."
                        >

                        <button id="company-search-button" aria-label="Søg">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="22"
                                height="22"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="2"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                            >
                                <circle cx="11" cy="11" r="7"></circle>
                                <path d="m20 20-4-4"></path>
                            </svg>
                        </button>
                    </div>

                    <button type="button" id="sort-employees-button" class="sort-button">
                        Medarbejdere ↕
                    </button>

                </div>

              <p class="not-interested-message" role="status"></p>
<div class="leads-list" id="leads-body" role="list" data-show-not-interested></div>

            </div>
        </section>
    `;
}
function showActiveLeadsPage() {
    return `
        <section class="active-leads-page">
            <h1>Active Leads</h1>
            <div class="panel">
                <div class="leads-list" id="leads-body" role="list"></div>
            </div>
        </section>
    `;
}

function showContactHistoryPage() {
    return `
        <section class="contact-history-page">
            <h1>Contact History</h1>
            <ul id="contact-history-list"></ul>
        </section>
    `;
}

function showCustomerHistoryPage() {
    return `
        <section class="customer-history-page">
            <h1>Customer History</h1>
            <ul id="customer-history-list"></ul>
        </section>
    `;
}

function showCompanyDetailPage(cvr) {
    return  `
        <section class="company-detail-page">
            <div class="breadcrumb">
                <a href="/leads" data-link>Leads</a> ›
                <span id="breadcrumb-name">${cvr}</span>
            </div>
            <div id="company-detail">
                <p class="leads-status">Henter selskab...</p>
            </div>
        </section>
    `;
}

function getInitials(name) {
    return name
        .split(" ")
        .filter(word => word.length > 0)
        .slice(0, 2)
        .map(word => word[0])
        .join("")
        .toUpperCase();
}

function formatPhone(phone) {
    // "33230379" -> "33 23 03 79"
    return phone.replace(/(\d{2})(?=\d)/g, "$1 ");
}

// ---------- RUTER ----------
const routes = {
    // "/login": {side: employeeLogin, needsLogin: false, onRender: setupLoginForm},
    "/leads": {
        side: showAllLeadsPage, needsLogin: false, onRender: () => {
            loadLeads(); setupCompanySearch();}
    },
    "/active-leads": {side: showActiveLeadsPage, needsLogin: false, onRender: loadActiveLeads},
    "/contact-history": {side: showContactHistoryPage, needsLogin: false},
    "/customer-history": {side: showCustomerHistoryPage, needsLogin: false},
    "/follow-ups": {side: showFollowUpsPage, needsLogin: false, onRender: loadOpenFollowUps},
    "/contact-history": {side: showContactHistoryPage, needsLogin: false, onRender: loadContactHistory},
    "/customer-history": {side: showCustomerHistoryPage, needsLogin: false, onRender: loadCustomerHistory},
};

const DEFAULT_ROUTE = "/leads";

// ---------- ROUTE HANDLING ----------
function handleRoutes() {
    const path = location.pathname.replace(/\/$/, "") || "/";

    // Detaljeside: /leads/{cvr}
    if (path.startsWith("/leads/")) {
        const cvr = path.split("/")[2];
        document.getElementById("app").innerHTML = showCompanyDetailPage(cvr);
        loadCompanyDetail(cvr);
        markActive();
        return;
    }

    // Ukendt sti (fx "/"): send til standardsiden
    if (!routes[path]) {
        history.replaceState(null, "", DEFAULT_ROUTE);
        return handleRoutes();
    }

    let route = routes[path];

    if (route.needsLogin && !isLoggedIn()) {
        history.replaceState(null, "", "/login");
        route = routes["/login"];
    }

    document.getElementById("app").innerHTML = route.side();
    route.onRender?.();
    markActive();
}

function navigateTo(url) {
    history.pushState(null, "", url);
    handleRoutes();
}

// ---------- AKTIVT MENUPUNKT ----------
function markActive() {
    const current = (location.hash.replace(/^#/, "") || location.pathname).replace(/\/$/, "");
    document.querySelectorAll("nav a[data-link]").forEach(a => {
        const target = a.getAttribute("href").replace(/^#/, "").replace(/\/$/, "");
        const on = current === target || current.startsWith(target + "/");
        a.classList.toggle("active", on);
        on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
    });
}

// ---------- EVENTS ----------
// Fang klik på menulinks, så siden ikke genindlæses
document.addEventListener("click", (e) => {
    const link = e.target.closest("a[data-link]");
    if (!link) return;
    e.preventDefault();
    navigateTo(link.getAttribute("href"));
});

// Tilbage/frem-knapperne
window.addEventListener("popstate", handleRoutes);

// Første indlæsning
handleRoutes();

// Load Leads
async function loadLeads() {
    const container = document.getElementById("leads-body");
    if (!container) return;

    container.innerHTML = `<p class="leads-status">Indlæser virksomheder...</p>`;

    try {
        const response = await fetch("/companies/leads");

        if (!response.ok) {
            throw new Error(`HTTP-fejl: ${response.status}`);
        }

        const leads = await response.json();

        if (!Array.isArray(leads) || leads.length === 0) {
            currentLeads = [];
            currentPage = 1;
            container.innerHTML = `<p class="leads-status">Ingen leads fundet.</p>`;
            return;
        }

        renderLeads(leads, container);

    } catch (error) {
        console.error("Kunne ikke hente leads:", error);
        container.innerHTML = `
            <p class="leads-status leads-status--error">
                Kunne ikke indlæse leads.
            </p>`;
    }
}

function renderLeads(leads, container) {
    originalLeads = leads;
    currentLeads = sortLeads(leads);
    currentPage = 1;

    displayCurrentPage(container);
}

function sortLeads(leads) {
    if (!sortDirection) return leads;

    const factor = sortDirection === "asc" ? 1 : -1;
    // [...leads] så originalen ikke muteres
    return [...leads].sort((a, b) =>
        ((a.employeeCount ?? 0) - (b.employeeCount ?? 0)) * factor
    );
}

function toggleSort() {
    const container = document.getElementById("leads-body");
    const button = document.getElementById("sort-employees-button");

    if (sortDirection === null) sortDirection = "asc";
    else if (sortDirection === "asc") sortDirection = "desc";
    else sortDirection = null;

    updateSortButton(button);

    // Gensorter de leads, der allerede vises (virker også på søgeresultater)
    currentLeads = sortLeads(originalLeads);
    currentPage = 1;
    displayCurrentPage(container);
}

function updateSortButton(button) {
    const labels = {
        asc: "Medarbejdere ↑",
        desc: "Medarbejdere ↓",
        null: "Medarbejdere ↕"
    };
    button.textContent = labels[sortDirection];
    button.classList.toggle("active", sortDirection !== null);
}

function displayCurrentPage(container) {

    // Calculate which companies belong on this page
    const startIndex = (currentPage - 1) * PAGE_SIZE;
    const endIndex = startIndex + PAGE_SIZE;

    const visibleLeads = currentLeads.slice(startIndex, endIndex);

    container.innerHTML = visibleLeads.map(lead => {
        const isProtected = Boolean(lead.advertisingProtected);
        const badgeText = isProtected
            ? "Reklamebeskyttet"
            : "Ikke reklamebeskyttet";

        const badgeClass = isProtected
            ? "badge badge--protected"
            : "badge badge--open";

        return `
            <button
                type="button"
                class="lead-canoe"
                data-cvr="${escapeHtml(lead.cvr ?? "")}"
            >
                <span class="lead-canoe__main">
                    <strong class="lead-canoe__name">
                        ${escapeHtml(lead.companyName ?? "Ukendt virksomhed")}
                    </strong>

                    <span class="lead-canoe__meta">
                        <span>CVR: <strong>${escapeHtml(lead.cvr ?? "-")}</strong></span>
                    </span>
                </span>

                <span class="lead-canoe__stats">
                    <span class="lead-canoe__employees">
                        <strong>${escapeHtml(lead.employeeCount ?? 0)}</strong>
                        medarbejdere
                    </span>

                    <span class="${badgeClass}">${badgeText}</span>
                </span>

                <span class="lead-canoe__chevron">›</span>
            </button>
        `;
    }).join("");

    container.querySelectorAll(".lead-canoe").forEach(btn => {
        btn.addEventListener("click", () => {
            const cvr = btn.dataset.cvr;
            navigateTo(`/leads/${cvr}`);
        });
    });
    if (container.hasAttribute("data-show-not-interested")) {
        addNotInterestedToLeadRows(container);
    }
    // Add pagination controls
    renderPagination(container);

}

function renderPagination(container) {

    const totalPages = Math.ceil(currentLeads.length / PAGE_SIZE);

    // No pagination needed if everything fits on one page
    if (totalPages <= 1) return;

    const start = (currentPage - 1) * PAGE_SIZE + 1;
    const end = Math.min(currentPage * PAGE_SIZE, currentLeads.length);

    const pages = [];

    const startPage = Math.max(1, currentPage - 2);
    const endPage = Math.min(totalPages, currentPage + 2);

    pages.push(1);

    if (startPage > 2) {
        pages.push("...");
    }

    for (let page = Math.max(2, startPage); page <= Math.min(totalPages - 1, endPage); page++) {
        pages.push(page);
    }

    if (endPage < totalPages - 1) {
        pages.push("...");
    }

    if (totalPages > 1) {
        pages.push(totalPages);
    }

    const pagination = document.createElement("div");
    pagination.className = "pagination";

    pagination.innerHTML = `
        <span class="pagination-info">
            Viser ${start}–${end} af ${currentLeads.length} virksomheder
        </span>

        <div class="pagination-controls">

            <button
                class="pagination-button"
                data-page="${currentPage - 1}"
                ${currentPage === 1 ? "disabled" : ""}
            >
                Forrige
            </button>
            
            ${pages.map(page => {
        if (page === "...") {
            return `<span class="pagination-ellipsis">...</span>`;
        }

        return `
                    <button
                        class="pagination-button ${page === currentPage ? "active" : ""}"
                        data-page="${page}"
                    >
                        ${page}
                    </button>
                `;
    }).join("")}
    
            <button
                class="pagination-button"
                data-page="${currentPage + 1}"
                ${currentPage === totalPages ? "disabled" : ""}
            >
                Næste
            </button>

        </div>
    `;

    container.appendChild(pagination);

    // Attach pagination events
    pagination.querySelectorAll("[data-page]").forEach(button => {
        button.addEventListener("click", () => {

            currentPage = Number(button.dataset.page);

            displayCurrentPage(container);

        });
    });
}

//Search Function
async function searchCompanies() {
    const input = document.getElementById("company-search-input");
    const container = document.getElementById("leads-body");

    const query = input.value.trim();

    if (!query) {
        loadLeads();
        return;
    }

    container.innerHTML = `
        <p class="leads-status">Søger...</p>
    `;

    try {
        const response = await fetch(
            `/companies/search?query=${encodeURIComponent(query)}`
        );

        if (!response.ok) {
            throw new Error(`HTTP-fejl: ${response.status}`);
        }

        const companies = await response.json();

        if (!companies.length) {
            container.innerHTML = `
                <p class="leads-status">Ingen virksomheder fundet.</p>
            `;
            return;
        }

        // Reuse the existing lead rendering logic
        renderLeads(companies, container);

    } catch (error) {
        console.error("Search failed:", error);

        container.innerHTML = `
            <p class="leads-status leads-status--error">
                Kunne ikke søge efter virksomheder.
            </p>
        `;
    }
}

//Search button

function setupCompanySearch() {
    const button = document.getElementById("company-search-button");
    const input = document.getElementById("company-search-input");

    if (!button || !input) return;

    button.addEventListener("click", searchCompanies);

    input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            searchCompanies();
        }
    });

    //Resets back to all leads after clearing input in search
    input.addEventListener("search", () => {
        if (!input.value.trim()) {
            loadLeads();
        }
    });

    const sortButton = document.getElementById("sort-employees-button");
    if (sortButton) {
        updateSortButton(sortButton);
        sortButton.addEventListener("click", toggleSort);
    }
}
/*
// Load Company Details
async function loadCompanyDetail(cvr) {
    const container = document.getElementById("company-detail");

    try {
        const response = await fetch(`/companies/${cvr}`);

        if (!response.ok) {
            const message = await response.text();
            container.innerHTML = `<p class="leads-status leads-status--error">${message}</p>`;
            return;
        }

        const company = await response.json();

        document.getElementById("breadcrumb-name").textContent = company.companyName;

        const badge = company.advertisingProtected
            ? `<span class="badge badge--protected">Reklamebeskyttet – må ikke kontaktes</span>`
            : `<span class="badge badge--open">Ikke reklamebeskyttet</span>`;

        const callButton = company.contactPhone
            ? `<a class="detail-btn" href="tel:${company.contactPhone}">Ring op</a>`
            : "";

        const phone = company.contactPhone
            ? `<a href="tel:${company.contactPhone}">${formatPhone(company.contactPhone)}</a>`
            : `<span class="muted">Ikke oplyst</span>`;

        container.innerHTML = `
            <header class="detail-hero">
                <div class="detail-hero__avatar">${getInitials(company.companyName)}</div>
                <div class="detail-hero__info">
                    <h1 class="detail-hero__name">${company.companyName}</h1>
                    <p class="detail-hero__meta">CVR ${company.cvr} · ${company.employeeCount} medarbejdere</p>
                </div>
                <div class="detail-hero__actions">
                    ${badge}
                    ${callButton}
                </div>
            </header>

            <section class="detail-card">
                <h2>Virksomhedsoplysninger</h2>
                <dl class="detail-list">
                    <div><dt>CVR</dt><dd>${company.cvr}</dd></div>
                    <div><dt>Medarbejdere</dt><dd>${company.employeeCount}</dd></div>
                    <div><dt>Telefon</dt><dd>${phone}</dd></div>
                    <div><dt>Reklamebeskyttet</dt><dd>${company.advertisingProtected ? "Ja" : "Nej"}</dd></div>
                </dl>
            </section>

            <section class="detail-card">
                <h2>Noter</h2>
                <form id="note-form" class="note-form">
                    <textarea id="note-text" maxlength="2000" placeholder="Skriv en note om samtalen..."></textarea>
                    <div class="note-form__footer">
                        <span id="note-error" class="note-error"></span>
                        <button type="submit" class="detail-btn">Gem note</button>
                    </div>
                </form>
                <div id="notes-list" class="notes-list">
                    <p class="muted">Henter noter...</p>
                </div>
            </section>
        `;

        loadNotes(company.cvr);
        setupNoteForm(company.cvr);
    } catch (error) {
        container.innerHTML = `<p class="leads-status leads-status--error">Kunne ikke hente selskabet. Prøv igen.</p>`;
    }
}
*/

async function loadActiveLeads() {
    const container = document.getElementById("leads-body");
    container.innerHTML = `<p class="leads-status">Indlæser aktive leads...</p>`;

    try {
        const response = await fetch("/companies/active-leads");

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const leads = await response.json();

        if (leads.length === 0) {
            container.innerHTML = `<p class="leads-status">Ingen aktive leads endnu.</p>`;
            return;
        }

        renderLeads(leads, container);
    } catch (error) {
        console.error("Kunne ikke hente aktive leads:", error);
        container.innerHTML = `<p class="leads-status">Kunne ikke hente aktive leads.</p>`;
    }
}
async function loadCompanyDetail(cvr) {
    const container = document.getElementById("company-detail");
    const companyUrl = `/companies/${encodeURIComponent(cvr)}`;

    try {
        const response = await fetch(companyUrl);

        if (!response.ok) {
            const message = response.status === 404
                ? await response.text()
                : "Kunne ikke hente virksomheden.";
            throw new Error(message);
        }

        const company = await response.json();
        container.innerHTML = companyDetailHtml(company);

        setupLeadActivation(cvr, companyUrl, container);

        addNotInterestedToCompanyDetail(company, container);

        if (company.status === "ONGOING_LEAD") {
            await Promise.all([
                setupCompanyNotes(`${companyUrl}/notes`, container),
                setupCompanyFollowUps(`${companyUrl}/follow-ups`, container)
            ]);
        }
    } catch (error) {
        container.innerHTML = `
            <p class="leads-status leads-status--error">${escapeHtml(error.message)}</p>
        `;
    }
}

/*
 Load Company Details

async function loadCompanyDetail(cvr) {
    const container = document.getElementById("company-detail");

    try {
        const response = await fetch(`/companies/${cvr}/notes`);

        if (!response.ok) {
            list.innerHTML = `<p class="note-error">Kunne ikke hente noter.</p>`;
            return;
        }

        const notes = await response.json();

        if (notes.length === 0) {
            list.innerHTML = `<p class="muted">Ingen noter endnu.</p>`;
            return;
        }

        list.innerHTML = notes.map(note => `
            <article class="note">
                <time class="note__date">${formatDate(note.createdDate)}</time>
                <p class="note__text">${escapeHtml(note.note)}</p>
            </article>
        `).join("");
    } catch (error) {
        list.innerHTML = `<p class="note-error">Kunne ikke hente noter.</p>`;
    }
}
*/
function companyDetailHtml(company) {
    const statusLabels = {
        LEADLIST: "På leadlisten",
        ONGOING_LEAD: "Aktivt lead",
        NOT_INTERESTING: "Ikke interesseret",
        CUSTOMER: "Kunde"
    };

    const badge = company.advertisingProtected
        ? `<span class="badge badge--protected">Reklamebeskyttet – må ikke kontaktes</span>`
        : `<span class="badge badge--open">Ikke reklamebeskyttet</span>`;

    const canActivate = company.status === "LEADLIST" && !company.advertisingProtected;

    return `
        <h1>${escapeHtml(company.companyName)}</h1>
        ${badge}

        <dl class="company-info">
            <dt>CVR</dt>
            <dd>${escapeHtml(company.cvr)}</dd>
            <dt>Antal medarbejdere</dt>
            <dd>${escapeHtml(company.employeeCount ?? "Ukendt")}</dd>
            <dt>Telefon</dt>
            <dd>${escapeHtml(company.contactPhone ?? "Ikke oplyst")}</dd>
            <dt>Lead-status</dt>
            <dd>${escapeHtml(statusLabels[company.status] ?? "Ukendt")}</dd>
        </dl>

        ${canActivate ? `
            <button type="button" id="activate-lead">Markér som aktivt lead</button>
            <p id="activation-message" role="status"></p>
        ` : ""}

        ${company.status === "ONGOING_LEAD" ? `
            <section class="company-notes">
                <h2>Noter</h2>
                <form id="company-note-form">
                    <label for="company-note-text">Ny note</label>
                    <textarea id="company-note-text" name="note" rows="4"
                              maxlength="255" required></textarea>
                    <button type="submit" disabled>Gem note</button>
                </form>
                <p id="company-note-message" role="status"></p>
                <ul id="company-notes-list"></ul>
                <section id="company-follow-ups">
    <h2>Opfølgninger</h2>

    <form>
        <label for="follow-up-date">Dato</label>
        <input id="follow-up-date" type="date" name="date" required>

        <label for="follow-up-time">Tid (valgfri)</label>
        <input id="follow-up-time" type="time" name="time">

        <button type="submit" disabled>Gem opfølgning</button>
    </form>

    <p class="follow-up-message" role="status"></p>
    <ul class="follow-up-list"></ul>
</section>
            </section>
        ` : ""}
    `;
}
function setupLeadActivation(cvr, companyUrl, container) {
    const button = container.querySelector("#activate-lead");
    if (!button) return;

    const message = container.querySelector("#activation-message");
    const failureMessage = "Kunne ikke markere virksomheden som aktivt lead.";

    button.addEventListener("click", async () => {
        button.disabled = true;
        message.textContent = "";

        try {
            const response = await fetch(`${companyUrl}/active-lead`, { method: "PUT" });

            if (!response.ok) {
                message.textContent = response.status === 409
                    ? await response.text()
                    : failureMessage;
                return;
            }

            if (container.isConnected) await loadCompanyDetail(cvr);
        } catch {
            message.textContent = failureMessage;
        } finally {
            button.disabled = false;
        }
    });
}
async function setupCompanyNotes(notesUrl, container) {
    const form = container.querySelector("#company-note-form");
    const input = form.elements.namedItem("note");
    const button = form.querySelector('button[type="submit"]');
    const message = container.querySelector("#company-note-message");
    const list = container.querySelector("#company-notes-list");

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const note = input.value.trim();

        if (!note) {
            message.textContent = "Noten må ikke være tom.";
            return;
        }

        button.disabled = true;
        message.textContent = "";

        try {
            const response = await fetch(notesUrl, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ note })
            });

            if (!response.ok) {
                message.textContent = response.status === 400 || response.status === 409
                    ? await response.text()
                    : "Kunne ikke gemme noten. Prøv igen.";
                return;
            }

            form.reset();
            message.textContent = "Noten er gemt.";
            await loadCompanyNotes(notesUrl, list);
        } catch {
            message.textContent = "Kunne ikke gemme noten. Prøv igen.";
        } finally {
            button.disabled = false;
        }
    });

    await loadCompanyNotes(notesUrl, list);
    button.disabled = false;
}

async function loadCompanyNotes(notesUrl, list) {
    list.innerHTML = "<li>Indlæser noter...</li>";

    try {
        const response = await fetch(notesUrl);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const notes = await response.json();

        list.innerHTML = notes.length === 0
            ? "<li>Ingen noter endnu.</li>"
            : notes.map(note => {
                const date = new Date(note.createdDate).toLocaleString("da-DK");

                return `
                    <li>
                        <small>${escapeHtml(date)}</small>
                        <p>${escapeHtml(note.note)}</p>
                    </li>
                `;
            }).join("");
    } catch {
        list.innerHTML = "<li>Kunne ikke hente noterne.</li>";
    }
}

function showFollowUpsPage() {
    return `
        <section id="all-follow-ups" class="panel">
            <h1>Opfølgninger</h1>
            <p class="follow-up-message" role="status"></p>
            <ul class="follow-up-list"></ul>
        </section>
    `;
}

function loadOpenFollowUps() {
    const section = document.getElementById("all-follow-ups");
    return loadFollowUpList("/companies/follow-ups", section);
}

async function setupCompanyFollowUps(url, container) {
    const section = container.querySelector("#company-follow-ups");
    const form = section.querySelector("form");
    const button = form.querySelector('button[type="submit"]');
    const message = section.querySelector(".follow-up-message");

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const fields = new FormData(form);
        button.disabled = true;

        try {
            const response = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    date: fields.get("date"),
                    time: fields.get("time") || null
                })
            });

            if (!response.ok) throw new Error();

            form.reset();
            message.textContent = "Opfølgningen er gemt.";
            await loadFollowUpList(url, section);
        } catch {
            message.textContent = "Kunne ikke gemme opfølgningen.";
        } finally {
            button.disabled = false;
        }
    });

    await loadFollowUpList(url, section);
    button.disabled = false;
}

async function loadFollowUpList(url, section) {
    const list = section.querySelector(".follow-up-list");
    const message = section.querySelector(".follow-up-message");
    const revision = String(Number(list.dataset.revision ?? 0) + 1);
    list.dataset.revision = revision;
    list.innerHTML = "<li>Indlæser opfølgninger...</li>";

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error();

        const followUps = await response.json();
        if (list.dataset.revision !== revision) return;

        list.innerHTML = followUps.length === 0
            ? "<li>Ingen åbne opfølgninger.</li>"
            : followUps.map(followUp => {
                const date = followUp.date.split("-").reverse().join(".");
                const time = followUp.time ? ` kl. ${followUp.time}` : "";

                return `
                    <li>
                        <a href="/leads/${encodeURIComponent(followUp.cvr)}" data-link>
                            ${escapeHtml(followUp.companyName)}
                        </a>
                        <span>${escapeHtml(date + time)}</span>
                        <button type="button" data-follow-up-id="${escapeHtml(followUp.id)}">
                            Markér som udført
                        </button>
                    </li>
                `;
            }).join("");

        list.querySelectorAll("[data-follow-up-id]").forEach(button => {
            button.addEventListener("click", async () => {
                button.disabled = true;
                const id = button.dataset.followUpId;

                try {
                    const result = await fetch(`/companies/follow-ups/${id}/complete`, {
                        method: "PUT"
                    });

                    if (!result.ok) throw new Error();

                    message.textContent = "Opfølgningen er markeret som udført.";
                    await loadFollowUpList(url, section);
                } catch {
                    message.textContent = "Kunne ikke markere opfølgningen som udført.";
                    button.disabled = false;
                }
            });
        });
    } catch {
        if (list.dataset.revision === revision) {
            list.innerHTML = "<li>Kunne ikke hente opfølgninger.</li>";
        }
    }
}

function createNotInterestedButton(cvr, message, afterSave) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "not-interested-button";
    button.textContent = "Ikke interesseret";

    button.addEventListener("click", async () => {
        button.disabled = true;
        message.textContent = "";

        try {
            const response = await fetch(`/companies/${encodeURIComponent(cvr)}/not-interested`, {
                method: "PUT"
            });

            if (!response.ok) throw new Error();
            if (message.isConnected) await afterSave();
        } catch {
            message.textContent = "Kunne ikke markere virksomheden som ikke interesseret.";
        } finally {
            button.disabled = false;
        }
    });

    return button;
}

function addNotInterestedToLeadRows(container) {
    const message = container.parentElement.querySelector(".not-interested-message");

    container.querySelectorAll(".lead-canoe").forEach(card => {
        const cvr = card.dataset.cvr;
        const row = document.createElement("div");
        row.className = "not-interested-row";

        const button = createNotInterestedButton(cvr, message, () => {
            currentLeads = currentLeads.filter(lead => lead.cvr !== cvr);
            const totalPages = Math.ceil(currentLeads.length / PAGE_SIZE);
            currentPage = Math.max(1, Math.min(currentPage, totalPages));

            if (currentLeads.length === 0) {
                container.innerHTML = `<p class="leads-status">Ingen virksomheder fundet.</p>`;
                return;
            }

            displayCurrentPage(container);
        });

        card.before(row);
        row.append(card, button);
    });
}

function addNotInterestedToCompanyDetail(company, container) {
    if (company.status === "NOT_INTERESTING") return;

    const heading = container.querySelector("h1");
    const row = document.createElement("div");
    row.className = "not-interested-row";

    const message = document.createElement("p");
    message.className = "not-interested-message";
    message.setAttribute("role", "status");

    const button = createNotInterestedButton(
        company.cvr,
        message,
        () => loadCompanyDetail(company.cvr)
    );

    heading.before(row);
    const actions = document.createElement("div");
    actions.className = "company-status-actions";
    actions.append(button);

    if (company.status === "ONGOING_LEAD") {
        actions.append(createCustomerButton(company.cvr, message));
    }

    row.append(heading, actions);
    row.after(message);
}
async function loadContactHistory() {
    const list = document.getElementById("contact-history-list");
    list.textContent = "Indlæser kontakthistorik...";

    try {
        const response = await fetch("/companies/contact-history");
        if (!response.ok) throw new Error();

        const companies = await response.json();

        list.innerHTML = companies.length === 0
            ? "<li>Ingen virksomheder markeret som ikke interesseret.</li>"
            : companies.map(company => `
                <li>
                    <a href="/leads/${encodeURIComponent(company.cvr)}" data-link>
                        ${escapeHtml(company.companyName)}
                    </a>
                </li>
            `).join("");
    } catch {
        list.innerHTML = "<li>Kunne ikke hente kontakthistorikken.</li>";
    }
}
function createCustomerButton(cvr, message) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "customer-button";
    button.textContent = "Markér som kunde";

    button.addEventListener("click", async () => {
        button.disabled = true;
        message.textContent = "";

        try {
            const response = await fetch(`/companies/${encodeURIComponent(cvr)}/customer`, {
                method: "PUT"
            });

            if (!response.ok) {
                message.textContent = response.status === 409
                    ? await response.text()
                    : "Kunne ikke markere virksomheden som kunde.";
                return;
            }

            if (message.isConnected) await loadCompanyDetail(cvr);
        } catch {
            message.textContent = "Kunne ikke markere virksomheden som kunde.";
        } finally {
            button.disabled = false;
        }
    });

    return button;
}
async function loadCustomerHistory() {
    const list = document.getElementById("customer-history-list");
    list.innerHTML = "<li>Indlæser kunder...</li>";

    try {
        const response = await fetch("/companies/customer-history");
        if (!response.ok) throw new Error();

        const companies = await response.json();

        if (companies.length === 0) {
            list.innerHTML = "<li>Ingen kunder endnu.</li>";
            return;
        }

        const rows = companies.map(company => {
            const row = document.createElement("li");
            const link = document.createElement("a");
            link.href = `/leads/${encodeURIComponent(company.cvr)}`;
            link.setAttribute("data-link", "");
            link.textContent = company.companyName;
            row.append(link);
            return row;
        });

        list.replaceChildren(...rows);
    } catch {
        list.innerHTML = "<li>Kunne ikke hente kunderne.</li>";
    }
}
function escapeHtml(value) {
    const div = document.createElement("div");
    div.textContent = String(value);
    return div.innerHTML;
}