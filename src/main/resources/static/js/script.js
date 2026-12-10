// ---------- SIDER ----------
function showAllLeadsPage() {
    return `
        <section class="leads-overview-page">
            <h1>Leads Liste</h1>
            <div class="panel">
                <table>
                    <thead>
                        <tr>
                            <th>CVR-enhed</th>
                            <th>CVR</th>
                            <th>Virksomhed</th>
                            <th>Medarbejdere</th>
                            <th>Telefon</th>
                            <th>Reklamebeskyttet</th>
                        </tr>
                    </thead>
                    <tbody id="leads-body"></tbody>
                </table>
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

// ---------- RUTER ----------
const routes = {
    // "/login": {side: employeeLogin, needsLogin: false, onRender: setupLoginForm},
    "/leads": {side: showAllLeadsPage, needsLogin: false, onRender: loadLeads},
    "/active-leads": {side: showActiveLeadsPage, needsLogin: false},
    "/contact-history": {side: showContactHistoryPage, needsLogin: false},
    "/customer-history": {side: showCustomerHistoryPage, needsLogin: false},
};

const DEFAULT_ROUTE = "/leads";

// ---------- ROUTE HANDLING ----------
function handleRoutes() {
    const path = location.pathname.replace(/\/$/, "") || "/";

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
    const response = await fetch("/companies/leads");
    const leads = await response.json();

    document.getElementById("leads-body").innerHTML = leads.map(lead => `
        <tr>
            <td>${lead.cvr}</td>
            <td>${lead.companyName}</td>
            <td>${lead.employeeCount}</td>
        </tr>
    `).join("");
}