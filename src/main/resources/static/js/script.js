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

                <div class="leads-list" id="leads-body" role="list"></div>

            </div>
        </section>
    `;
}
function showActiveLeadsPage() {
    return `
        <section class="active-leads-page">
            <h1>Active Leads</h1>
        </section>
    `;
}

function showContactHistoryPage() {
    return `
        <section class="contact-history-page">
            <h1>Contact History</h1>
        </section>
    `;
}

function showCustomerHistoryPage() {
    return `
        <section class="customer-history-page">
            <h1>Customer History</h1>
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
            loadLeads();
            setupCompanySearch();
        }
    },
    "/active-leads": {side: showActiveLeadsPage, needsLogin: false},
    "/contact-history": {side: showContactHistoryPage, needsLogin: false},
    "/customer-history": {side: showCustomerHistoryPage, needsLogin: false},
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

// ---------- NOTER ----------
function formatDate(isoString) {
    return new Date(isoString).toLocaleString("da-DK", {
        dateStyle: "medium",
        timeStyle: "short"
    });
}

async function loadNotes(cvr) {
    const list = document.getElementById("notes-list");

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

function setupNoteForm(cvr) {
    const form = document.getElementById("note-form");
    const textarea = document.getElementById("note-text");
    const error = document.getElementById("note-error");

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        error.textContent = "";

        const text = textarea.value.trim();
        if (!text) {
            error.textContent = "Skriv en note først.";
            return;
        }

        try {
            const response = await fetch(`/companies/${cvr}/notes`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ note: text })
            });

            if (!response.ok) {
                error.textContent = await response.text();
                return;
            }

            textarea.value = "";
            loadNotes(cvr);
        } catch (err) {
            error.textContent = "Kunne ikke gemme noten. Prøv igen.";
        }
    });
}

function escapeHtml(value) {
    const div = document.createElement("div");
    div.textContent = String(value);
    return div.innerHTML;
}