// ---------- SIDER ----------
function showAllLeadsPage() {
    return `
        <section class="leads-overview-page">
            <h1>Leads Liste</h1>

            <div class="panel">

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
    return `
        <section class="company-detail-page">
            <a href="/leads" data-link class="back-link">← Tilbage til leads</a>
            <div id="company-detail">
                <p class="leads-status">Henter selskab...</p>
            </div>
        </section>
    `;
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
            container.innerHTML = `<p class="leads-status">Ingen leads fundet.</p>`;
            return;
        }

        container.innerHTML = leads.map(lead => {
            const isProtected = Boolean(lead.advertisingProtected);
            const badgeText = isProtected ? "Reklamebeskyttet" : "Ikke reklamebeskyttet";
            const badgeClass = isProtected ? "badge badge--protected" : "badge badge--open";

            return `
                <button
                    type="button"
                    class="lead-canoe"
                    data-cvr="${escapeHtml(lead.cvr ?? "")}"
                    aria-label="Åbn virksomhed: ${escapeHtml(lead.companyName ?? "Ukendt")}"
                >
                    <span class="lead-canoe__main">
                        <strong class="lead-canoe__name">${escapeHtml(lead.companyName ?? "Ukendt virksomhed")}</strong>
                        <span class="lead-canoe__meta">
                            <span>CVR: <strong>${escapeHtml(lead.cvr ?? "-")}</strong></span>
                            ${lead.cvrUnit ? `<span>Enhed: <strong>${escapeHtml(lead.cvrUnit)}</strong></span>` : ""}
                            ${lead.phone ? `<span>Tlf.: <strong>${escapeHtml(lead.phone)}</strong></span>` : ""}
                        </span>
                    </span>

                    <span class="lead-canoe__stats">
                        <span class="lead-canoe__employees">
                            <strong>${escapeHtml(lead.employeeCount ?? 0)}</strong> medarbejdere
                        </span>
                        <span class="${badgeClass}">${badgeText}</span>
                    </span>

                    <span class="lead-canoe__chevron" aria-hidden="true">›</span>
                </button>
            `;
        }).join("");

        // Eksempel på klik-håndtering på hver "kano"-knap
        container.querySelectorAll(".lead-canoe").forEach(btn => {
            btn.addEventListener("click", () => {
                const cvr = btn.dataset.cvr;
                navigateTo(`/leads/${cvr}`);
                // Her kan du f.eks. kalde navigateTo(`/leads/${cvr}`) eller åbne en detaljevisning
            });
        });
    } catch (error) {
        console.error("Kunne ikke hente leads:", error);
        container.innerHTML = `<p class="leads-status leads-status--error">Kunne ikke indlæse leads.</p>`;
    }
}

function renderLeads(leads, container) {

    container.innerHTML = leads.map(lead => {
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

        const badge = company.advertisingProtected
            ? `<span class="badge badge--protected">Reklamebeskyttet – må ikke kontaktes</span>`
            : `<span class="badge badge--open">Ikke reklamebeskyttet</span>`;

        container.innerHTML = `
            <h1>${company.companyName}</h1>
            ${badge}

            <dl class="company-info">
                <dt>CVR</dt>
                <dd>${company.cvr}</dd>

                <dt>Antal medarbejdere</dt>
                <dd>${company.employeeCount}</dd>

                <dt>Telefon</dt>
                <dd>${company.contactPhone ?? "Ikke oplyst"}</dd>

                <dt>Lead-status</dt>
                <dd>Kommer senere</dd>
            </dl>
        `;
    } catch (error) {
        container.innerHTML = `<p class="leads-status leads-status--error">Kunne ikke hente selskabet. Prøv igen.</p>`;
    }
}

function escapeHtml(value) {
    return String(value)
        .replaceAll("&", "&")
        .replaceAll("<", "<")
        .replaceAll(">", ">")
        .replaceAll('"', "")
        .replaceAll("'", "'");
}