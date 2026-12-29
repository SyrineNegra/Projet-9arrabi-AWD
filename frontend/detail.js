const API_BASE = "http://localhost:8085/prestation";

const params = new URLSearchParams(window.location.search);
const serviceId = params.get("id");
const token = sessionStorage.getItem("kc_token");

if (!token || !serviceId) {
    window.location.href = "index.html";
}

let state = {
    username: "",
    roles: [],
    primaryRole: "",
    service: null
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
}

async function loadDetail() {
    try {
        const s = await apiFetch(`/service/${serviceId}`);
        state.service = s;

        document.getElementById("detId").textContent = s.idServicePrestation;
        document.getElementById("detNom").textContent = s.nom || "-";
        document.getElementById("detCategorie").textContent = s.categorie || "Général";
        document.getElementById("detPrix").textContent = `${s.prix ?? 0} DT`;
        document.getElementById("detDuree").textContent = s.duree ?? "-";
        document.getElementById("detDescription").textContent = s.description || "Aucune description";
        document.getElementById("detPrestataire").textContent = s.prestataireNom || s.prestataireUsername || "Prestataire";
        document.getElementById("detPrestataireTel").textContent = s.prestataireTelephone || "Non renseigné";

        const actions = document.getElementById("detailActions");
        const buttons = [];
        const isOwnerOrAdmin = hasRole("admin") || (hasRole("prestataire") && s.prestataireUsername === state.username);
        if (hasRole("admin", "client")) {
            buttons.push(`<button class="btn btn-orange" onclick="openDevisModal()">+ Proposer un devis</button>`);
        }
        if (isOwnerOrAdmin) {
            buttons.push(`<button class="btn btn-outline-orange" onclick="openEditService()">Modifier la prestation</button>`);
            buttons.push(`<button class="btn btn-danger-soft" onclick="deleteService()">Supprimer la prestation</button>`);
        }
        actions.innerHTML = buttons.join("");
    } catch (err) {
        showToast(err.message, "error");
    }
}

async function loadDevis() {
    const statut = document.getElementById("filterDevisStatut").value;
    const path = statut
        ? `/devis/retrieve-by-service-and-statut/${serviceId}/${statut}`
        : `/devis/retrieve-by-service-sorted-by-date/${serviceId}`;

    try {
        const list = await apiFetch(path);
        renderDevis(list || []);

        if (hasRole("admin", "prestataire")) {
            const ca = await apiFetch(`/devis/chiffre-affaires/${serviceId}`);
            const bar = document.getElementById("serviceStatsBar");
            bar.style.display = "flex";
            bar.innerHTML = `<span>📊 Chiffre d'affaires accepté pour cette prestation : <strong>${ca ?? 0} DT</strong></span>`;
        }
    } catch (err) {
        showToast(err.message, "error");
    }
}

function renderDevis(list) {
    const container = document.getElementById("devisList");
    document.getElementById("devisCount").textContent = list.length;

    if (!list.length) {
        container.innerHTML = `<div class="empty-state">Aucun devis lié à cette prestation.</div>`;
        return;
    }

    const canManageDevis = hasRole("admin") || (hasRole("prestataire") && state.service?.prestataireUsername === state.username);

    container.innerHTML = list.map(d => `
        <div class="devis-item">
            <div class="devis-info">
                <h4>Devis #${d.idDevis}</h4>
                <p>${escapeHtml(d.description || "Sans description")} ${d.condition ? `• Condition : ${escapeHtml(d.condition)}` : ""}</p>
                <div class="devis-meta">
                    <span class="statut-badge statut-${d.statut}">${d.statut}</span>
                    <strong>${d.prixPropose ?? 0} DT</strong>
                    <span>👤 ${escapeHtml(d.clientNom || d.clientUsername || "Client")}</span>
                    ${d.clientTelephone ? `<span>📞 ${escapeHtml(d.clientTelephone)}</span>` : ""}
                    <span>📅 Création : ${d.date || "-"}</span>
                    ${d.dureeEstimee ? `<span>⏳ Prévu : ${d.dureeEstimee}</span>` : ""}
                </div>
            </div>
            <div class="devis-actions">
                ${canManageDevis && d.statut === "EN_ATTENTE" ? `
                    <button class="btn btn-sm btn-success-soft" onclick="changeDevisStatut(${d.idDevis}, 'accepter-devis')">Accepter</button>
                    <button class="btn btn-sm btn-danger-soft" onclick="changeDevisStatut(${d.idDevis}, 'refuser-devis')">Refuser</button>
                ` : ""}
                ${d.statut === "EN_ATTENTE" ? `
                    <button class="btn btn-sm btn-outline-blue" onclick="changeDevisStatut(${d.idDevis}, 'annuler-devis')">Annuler</button>
                ` : ""}
            </div>
        </div>
    `).join("");
}

function openDevisModal() {
    document.getElementById("devisForm").reset();
    document.getElementById("devTelephone").value = localStorage.getItem(`user_phone_${state.username}`) || "";
    document.getElementById("devisModal").style.display = "flex";
}

function openEditService() {
    if (!state.service) return;
    document.getElementById("srvNom").value = state.service.nom || "";
    document.getElementById("srvCategorie").value = state.service.categorie || "";
    document.getElementById("srvPrix").value = state.service.prix ?? "";
    document.getElementById("srvDuree").value = state.service.duree ?? "";
    document.getElementById("srvTelephone").value = state.service.prestataireTelephone || localStorage.getItem(`user_phone_${state.username}`) || "";
    document.getElementById("srvDescription").value = state.service.description || "";
    document.getElementById("serviceModal").style.display = "flex";
}

async function deleteService() {
    if (!confirm(`Supprimer la prestation #${serviceId} et ses devis associés ?`)) return;
    try {
        await apiFetch(`/service/${serviceId}`, { method: "DELETE" });
        window.location.href = "index.html";
    } catch (err) {
        showToast(err.message, "error");
    }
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

document.getElementById("btnLogout").addEventListener("click", logout);
document.getElementById("btnRefreshDevis").addEventListener("click", loadDevis);
document.getElementById("filterDevisStatut").addEventListener("change", loadDevis);

document.getElementById("devisForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const phone = document.getElementById("devTelephone").value.trim();
    if (phone) localStorage.setItem(`user_phone_${state.username}`, phone);
    const payload = {
        prixPropose: parseFloat(document.getElementById("devPrix").value),
        clientTelephone: phone,
        condition: document.getElementById("devCondition").value.trim(),
        description: document.getElementById("devDescription").value.trim()
    };
    const dureeEstimee = document.getElementById("devDureeEstimee").value;
    if (dureeEstimee) payload.dureeEstimee = dureeEstimee;

    try {
        await apiFetch(`/devis/${serviceId}`, { method: "POST", body: JSON.stringify(payload) });
        showToast("Devis envoyé avec succès.");
        document.getElementById("devisModal").style.display = "none";
        loadDevis();
    } catch (err) {
        showToast(err.message, "error");
    }
});

document.getElementById("serviceForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const phone = document.getElementById("srvTelephone").value.trim();
    if (phone) localStorage.setItem(`user_phone_${state.username}`, phone);
    const payload = {
        idServicePrestation: Number(serviceId),
        nom: document.getElementById("srvNom").value.trim(),
        categorie: document.getElementById("srvCategorie").value.trim(),
        prix: parseFloat(document.getElementById("srvPrix").value),
        duree: parseFloat(document.getElementById("srvDuree").value),
        prestataireTelephone: phone,
        description: document.getElementById("srvDescription").value.trim()
    };
    try {
        await apiFetch("/service/modify-service-prestation", { method: "PUT", body: JSON.stringify(payload) });
        showToast("Prestation modifiée.");
        document.getElementById("serviceModal").style.display = "none";
        loadDetail();
    } catch (err) {
        showToast(err.message, "error");
    }
});

document.querySelectorAll("[data-close]").forEach(btn => {
    btn.addEventListener("click", () => {
        document.getElementById(btn.dataset.close).style.display = "none";
    });
});

initHeader();
loadDetail();
loadDevis();
