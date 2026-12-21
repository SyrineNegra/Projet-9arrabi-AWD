const API_BASE = "http://localhost:8085/prestation";
const token = sessionStorage.getItem("kc_token");

if (!token) {
    window.location.href = "index.html";
}

let state = {
    username: "",
    roles: [],
    primaryRole: "",
    devisList: []
};

function parseJwt(t) {
    const base64Url = t.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
        atob(base64).split("").map(c => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2)).join("")
    );
    return JSON.parse(jsonPayload);
}

function showToast(message, type = "success") {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.className = `toast show ${type}`;
    setTimeout(() => { toast.className = "toast"; }, 3200);
}

function hasRole(...allowed) {
    return allowed.some(r => state.roles.includes(r));
}

function logout() {
    sessionStorage.removeItem("kc_token");
    window.location.href = "index.html";
}

async function apiFetch(path, options = {}) {
    const res = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
            ...(options.headers || {})
        }
    });
    if (res.status === 401) {
        logout();
        throw new Error("Session expirée (401).");
    }
    if (res.status === 403) {
        throw new Error("Accès refusé (403) pour votre rôle.");
    }
    if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Erreur HTTP ${res.status}`);
    }
    const ct = res.headers.get("content-type") || "";
    return ct.includes("application/json") ? res.json() : null;
}

function initHeader() {
    const payload = parseJwt(token);
    if (payload.exp * 1000 < Date.now()) return logout();

    const username = payload.preferred_username || payload.name || "Utilisateur";
    state.username = username;
    const clientRoles = payload?.resource_access?.prestation?.roles || [];
    const realmRoles = payload?.realm_access?.roles || [];
    state.roles = [...new Set([...clientRoles, ...realmRoles].map(r => r.toLowerCase()))];

    if (state.roles.includes("admin")) state.primaryRole = "admin";
    else if (state.roles.includes("prestataire")) state.primaryRole = "prestataire";
    else state.primaryRole = "client";

    document.getElementById("userNameDisplay").textContent = username;
    const badge = document.getElementById("roleBadge");
    badge.textContent = state.primaryRole.toUpperCase();
    badge.className = `role-badge role-${state.primaryRole}`;

    const navPrest = document.getElementById("navPrestataires");
    if (navPrest) navPrest.style.display = state.primaryRole === "admin" ? "inline-flex" : "none";

    if (state.primaryRole === "client") {
        const titleEl = document.querySelector(".devis-section h3");
        const subEl = document.querySelector(".devis-section small.muted");
        const navEl = document.querySelector('a[href="devis.html"]');
        if (titleEl) titleEl.innerHTML = `Mes Devis proposés <span class="count-pill" id="devisCount">0</span>`;
        if (subEl) subEl.textContent = "Liste des devis que vous avez proposés (filtrables par état, catégorie et prix)";
        if (navEl) navEl.textContent = "Mes Devis";
    } else if (state.primaryRole === "prestataire") {
        const titleEl = document.querySelector(".devis-section h3");
        const subEl = document.querySelector(".devis-section small.muted");
        const navEl = document.querySelector('a[href="devis.html"]');
        if (titleEl) titleEl.innerHTML = `Devis reçus sur mes prestations <span class="count-pill" id="devisCount">0</span>`;
        if (subEl) subEl.textContent = "Uniquement les devis proposés sur vos propres prestations";
        if (navEl) navEl.textContent = "Devis reçus";
    }
}

async function loadDevis() {
    const statut = document.getElementById("filterStatut").value;
    const categorie = document.getElementById("filterCategorie").value.trim();
    const direction = document.getElementById("sortDevisPrix").value || "asc";

    const q = new URLSearchParams({ direction });
    if (statut) q.set("statut", statut);
    if (categorie) q.set("categorie", categorie);

    try {
        let endpoint = "/devis/search";
        if (state.primaryRole === "client") endpoint = "/devis/mes-devis";
        else if (state.primaryRole === "prestataire") endpoint = "/devis/mes-devis-prestataire";
        const list = await apiFetch(`${endpoint}?${q.toString()}`);
        state.devisList = list || [];
        renderDevis(state.devisList);
        if (state.primaryRole === "prestataire") {
            loadPrestataireKpis();
        }
    } catch (err) {
        showToast(err.message, "error");
    }
}

async function loadPrestataireKpis() {
    try {
        const st = await apiFetch("/devis/stats-prestataire");
        const grid = document.getElementById("prestataireKpiGrid");
        if (!st || !grid) return;
        grid.style.display = "grid";
        grid.innerHTML = `
            <div class="kpi-card kpi-orange">
                <span class="kpi-label">Chiffre d'affaires total</span>
                <span class="kpi-value">${st.chiffreAffairesTotal ?? 0} DT</span>
            </div>
            <div class="kpi-card">
                <span class="kpi-label">Prestations publiées</span>
                <span class="kpi-value">${st.nbPrestations ?? 0}</span>
            </div>
            <div class="kpi-card">
                <span class="kpi-label">En attente</span>
                <span class="kpi-value">${st.nbEnAttente ?? 0}</span>
            </div>
            <div class="kpi-card">
                <span class="kpi-label">Acceptés / Refusés</span>
                <span class="kpi-value">${st.nbAcceptes ?? 0} / ${st.nbRefuses ?? 0}</span>
            </div>
            <div class="kpi-card kpi-orange">
                <span class="kpi-label">Taux d'acceptation</span>
                <span class="kpi-value">${st.tauxAcceptation ?? 0}%</span>
            </div>
        `;
    } catch (err) {
        // Non bloquant
    }
}

function renderDevis(list) {
    const container = document.getElementById("devisList");
    document.getElementById("devisCount").textContent = list.length;

    if (hasRole("admin", "prestataire")) {
        const accepted = list.filter(d => d.statut === "ACCEPTE");
        const totalCa = accepted.reduce((sum, d) => sum + (Number(d.prixPropose) || 0), 0);
        const bar = document.getElementById("devisStatsBar");
        bar.style.display = "flex";
        bar.innerHTML = `
            <span>📊 Chiffre d'affaires (devis acceptés affichés) : <strong>${totalCa} DT</strong></span>
            <span>✅ Devis acceptés : <strong>${accepted.length}</strong></span>
        `;
    }

    if (!list.length) {
        container.innerHTML = `<div class="empty-state">Aucun devis ne correspond à ces critères.</div>`;
        return;
    }

    const isAdmin = hasRole("admin");
    const isPrestataire = hasRole("prestataire");

    container.innerHTML = list.map(d => {
        const srvName = d.servicePrestation?.nom || `Service #${d.servicePrestation?.idServicePrestation || "-"}`;
        const srvCat = d.servicePrestation?.categorie ? `(${escapeHtml(d.servicePrestation.categorie)})` : "";
        const srvLink = d.servicePrestation?.idServicePrestation
            ? `<a href="detail.html?id=${d.servicePrestation.idServicePrestation}" class="btn btn-sm btn-outline-blue">Voir prestation</a>`
            : "";
        const canManageDevis = isAdmin || (isPrestataire && d.servicePrestation?.prestataireUsername === state.username);
        const canEditDevis = d.statut === "EN_ATTENTE" && (isAdmin || (hasRole("client") && d.clientUsername === state.username));

        return `
        <div class="devis-item">
            <div class="devis-info">
                <h4>Devis #${d.idDevis} — ${escapeHtml(srvName)} <small class="muted">${srvCat}</small></h4>
                <p>${escapeHtml(d.description || "Sans description")} ${d.condition ? `• Condition : ${escapeHtml(d.condition)}` : ""}</p>
                <div class="devis-meta">
                    <span class="statut-badge statut-${d.statut}">${d.statut}</span>
                    <strong>${d.prixPropose ?? 0} DT</strong>
                    <span>👤 Client : ${escapeHtml(d.clientNom || d.clientUsername || "Client")}${d.clientTelephone ? ` (${escapeHtml(d.clientTelephone)})` : ""}</span>
                    ${d.servicePrestation?.prestataireNom || d.servicePrestation?.prestataireUsername ? `<span>🛠 Prestataire : ${escapeHtml(d.servicePrestation.prestataireNom || d.servicePrestation.prestataireUsername)}${d.servicePrestation.prestataireTelephone ? ` (${escapeHtml(d.servicePrestation.prestataireTelephone)})` : ""}</span>` : ""}
                    <span>📅 Création : ${d.date || "-"}</span>
                    ${d.dureeEstimee ? `<span>⏳ Prévu : ${d.dureeEstimee}</span>` : ""}
                </div>
            </div>
            <div class="devis-actions">
                ${srvLink}
                ${canEditDevis ? `
                    <button class="btn btn-sm btn-outline-orange" onclick="openEditDevis(${d.idDevis})">Modifier</button>
                ` : ""}
                ${canManageDevis && d.statut === "EN_ATTENTE" ? `
                    <button class="btn btn-sm btn-success-soft" onclick="changeDevisStatut(${d.idDevis}, 'accepter-devis')">Accepter</button>
                    <button class="btn btn-sm btn-danger-soft" onclick="changeDevisStatut(${d.idDevis}, 'refuser-devis')">Refuser</button>
                ` : ""}
                ${d.statut === "EN_ATTENTE" ? `
                    <button class="btn btn-sm btn-outline-blue" onclick="changeDevisStatut(${d.idDevis}, 'annuler-devis')">Annuler</button>
                ` : ""}
            </div>
        </div>`;
    }).join("");
}

async function changeDevisStatut(devisId, action) {
    try {
        await apiFetch(`/devis/${action}/${devisId}`, { method: "PUT" });
        showToast(`Devis #${devisId} mis à jour.`);
        loadDevis();
    } catch (err) {
        showToast(err.message, "error");
    }
}

function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, m => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[m]);
}

function openEditDevis(devisId) {
    const d = state.devisList.find(x => x.idDevis === devisId);
    if (!d) return;
    document.getElementById("editDevId").value = d.idDevis;
    document.getElementById("editDevPrix").value = d.prixPropose ?? "";
    document.getElementById("editDevDureeEstimee").value = d.dureeEstimee || "";
    document.getElementById("editDevTelephone").value = d.clientTelephone || "";
    document.getElementById("editDevCondition").value = d.condition || "";
    document.getElementById("editDevDescription").value = d.description || "";
    document.getElementById("editDevisModal").style.display = "flex";
}

document.getElementById("editDevisForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
        idDevis: Number(document.getElementById("editDevId").value),
        prixPropose: parseFloat(document.getElementById("editDevPrix").value),
        clientTelephone: document.getElementById("editDevTelephone").value.trim(),
        condition: document.getElementById("editDevCondition").value.trim(),
        description: document.getElementById("editDevDescription").value.trim()
    };
    const duree = document.getElementById("editDevDureeEstimee").value;
    if (duree) payload.dureeEstimee = duree;

    try {
        await apiFetch("/devis", { method: "PUT", body: JSON.stringify(payload) });
        showToast("Devis modifié avec succès.");
        document.getElementById("editDevisModal").style.display = "none";
        loadDevis();
    } catch (err) {
        showToast(err.message, "error");
    }
});

document.querySelectorAll("[data-close]").forEach(btn => {
    btn.addEventListener("click", () => {
        document.getElementById(btn.dataset.close).style.display = "none";
    });
});

document.getElementById("btnLogout").addEventListener("click", logout);
document.getElementById("btnSearchDevis").addEventListener("click", loadDevis);
document.getElementById("filterStatut").addEventListener("change", loadDevis);
document.getElementById("sortDevisPrix").addEventListener("change", loadDevis);
document.getElementById("btnResetDevis").addEventListener("click", () => {
    document.getElementById("filterStatut").value = "";
    document.getElementById("filterCategorie").value = "";
    document.getElementById("sortDevisPrix").value = "asc";
    loadDevis();
});

initHeader();
loadDevis();
