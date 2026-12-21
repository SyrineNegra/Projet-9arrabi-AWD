const KEYCLOAK_TOKEN_URL = "http://localhost:8180/realms/9arrabi_Realm/protocol/openid-connect/token";
const API_BASE = "http://localhost:8085/prestation";
const CLIENT_ID = "prestation";
const CLIENT_SECRET = "FbQ2bYaF2XbleOZ7PyyUrGphDjmr9V8AAlTN6p4WUGkRW590m0Vy99UijUcWDKHw4KVxsSGbmPAn8ufQsn8f6N";

let state = {
    token: sessionStorage.getItem("kc_token") || null,
    username: "",
    roles: [],
    primaryRole: "",
    services: [],
    onlyMyServices: false,
    selectedServiceIdForDevis: null
};

// ---- Helpers ----
function parseJwt(token) {
    const base64Url = token.split(".")[1];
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

async function apiFetch(path, options = {}) {
    const res = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${state.token}`,
            ...(options.headers || {})
        }
    });
    if (res.status === 401) {
        logout();
        throw new Error("Session expirée (401). Veuillez vous reconnecter.");
    }
    if (res.status === 403) {
        throw new Error("Accès refusé (403) pour votre rôle.");
    }
    if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Erreur HTTP ${res.status}`);
    }
    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
        return res.json();
    }
    return null;
}

// ---- Auth ----
async function login(username, password) {
    const body = new URLSearchParams({
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        username,
        password,
        grant_type: "password"
    });

    const res = await fetch(KEYCLOAK_TOKEN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body
    });

    if (!res.ok) {
        throw new Error("Identifiants incorrects ou Keycloak indisponible.");
    }
    const data = await res.json();
    state.token = data.access_token;
    sessionStorage.setItem("kc_token", state.token);
    initSessionFromToken();
}

function initSessionFromToken() {
    if (!state.token) return showLoginView();
    try {
        const payload = parseJwt(state.token);
        if (payload.exp * 1000 < Date.now()) {
            return logout();
        }
        state.username = payload.preferred_username || payload.name || "Utilisateur";
        const clientRoles = payload?.resource_access?.prestation?.roles || [];
        const realmRoles = payload?.realm_access?.roles || [];
        state.roles = [...new Set([...clientRoles, ...realmRoles].map(r => r.toLowerCase()))];

        if (state.roles.includes("admin")) state.primaryRole = "admin";
        else if (state.roles.includes("prestataire")) state.primaryRole = "prestataire";
        else state.primaryRole = "client";

        renderAppShell();
        loadServices();
    } catch {
        logout();
    }
}

function logout() {
    state.token = null;
    state.roles = [];
    state.primaryRole = "";
    sessionStorage.removeItem("kc_token");
    showLoginView();
}

function showLoginView() {
    document.getElementById("loginView").style.display = "flex";
    document.getElementById("appView").style.display = "none";
    document.getElementById("userBadgeArea").style.display = "none";
}

function renderAppShell() {
    document.getElementById("loginView").style.display = "none";
    document.getElementById("appView").style.display = "flex";
    document.getElementById("userBadgeArea").style.display = "flex";

    document.getElementById("userNameDisplay").textContent = state.username;
    const badge = document.getElementById("roleBadge");
    badge.textContent = state.primaryRole.toUpperCase();
    badge.className = `role-badge role-${state.primaryRole}`;

    document.getElementById("welcomeTitle").textContent = `Bonjour ${state.username}`;
    const descMap = {
        admin: "Rôle ADMIN : accès complet (prestations, devis et statistiques).",
        prestataire: "Rôle PRESTATAIRE : créer, modifier, supprimer des prestations, consulter et accepter/refuser les devis.",
        client: "Rôle CLIENT : consulter, rechercher, trier les prestations et proposer des devis."
    };
    document.getElementById("roleDescription").textContent = descMap[state.primaryRole];

    const canManageService = hasRole("admin", "prestataire");
    document.getElementById("btnNewService").style.display = canManageService ? "inline-flex" : "none";
    document.getElementById("btnMesPrestations").style.display = canManageService ? "inline-flex" : "none";
    const navPrest = document.getElementById("navPrestataires");
    if (navPrest) navPrest.style.display = state.primaryRole === "admin" ? "inline-flex" : "none";
    document.getElementById("tokenPreview").textContent = state.token;

    const devisNav = document.querySelector('a[href="devis.html"]');
    if (devisNav) {
        if (state.primaryRole === "client") devisNav.textContent = "Mes Devis";
        else if (state.primaryRole === "prestataire") devisNav.textContent = "Devis reçus";
        else devisNav.textContent = "Liste des Devis";
    }
}

// ---- Services ----
async function loadServices() {
    try {
        const motCle = document.getElementById("searchMotCle").value.trim();
        const categorie = document.getElementById("searchCategorie").value.trim();
        const prixMax = document.getElementById("searchPrixMax").value.trim();
        const sort = document.getElementById("sortPrix").value;

        let path = state.onlyMyServices ? "/service/mes-prestations" : "/service";
        if (!state.onlyMyServices) {
            if (motCle) {
                path = `/service/search/${encodeURIComponent(motCle)}`;
            } else if (categorie && prixMax) {
                path = `/service/retrieve-by-categorie-and-prix-max?categorie=${encodeURIComponent(categorie)}&prixMax=${encodeURIComponent(prixMax)}`;
            } else if (categorie && sort === "asc") {
                path = `/service/retrieve-by-categorie-sorted-by-prix/${encodeURIComponent(categorie)}`;
            } else if (categorie) {
                path = `/service/retrieve-by-categorie/${encodeURIComponent(categorie)}`;
            } else if (prixMax) {
                path = `/service/retrieve-by-prix-max/${encodeURIComponent(prixMax)}`;
            } else if (sort) {
                path = `/service/retrieve-all-sorted-by-prix?direction=${sort}`;
            }
        }

        const data = await apiFetch(path);
        let list = data || [];
        if (sort === "asc") {
            list.sort((a, b) => (a.prix ?? Number.MAX_VALUE) - (b.prix ?? Number.MAX_VALUE));
        } else if (sort === "desc") {
            list.sort((a, b) => (b.prix ?? -1) - (a.prix ?? -1));
        }
        state.services = list;
        renderServices();
    } catch (err) {
        showToast(err.message, "error");
    }
}

function renderServices() {
    const grid = document.getElementById("servicesGrid");
    document.getElementById("servicesCount").textContent = state.services.length;

    if (!state.services.length) {
        grid.innerHTML = `<div class="empty-state">Aucune prestation trouvée.</div>`;
        return;
    }

    const isAdmin = hasRole("admin");
    const isPrestataire = hasRole("prestataire");
    const isClientOrAdmin = hasRole("admin", "client");

    grid.innerHTML = state.services.map(s => {
        const canEditThisService = isAdmin || (isPrestataire && s.prestataireUsername === state.username);
        return `
        <article class="service-card">
            <div>
                <div class="service-top">
                    <span class="cat-badge">${escapeHtml(s.categorie || "Général")}</span>
                    <span class="price-tag">${s.prix ?? 0} DT</span>
                </div>
                <h4>${escapeHtml(s.nom)}</h4>
                <p class="service-desc">${escapeHtml(s.description || "Aucune description")}</p>
            </div>
            <div>
                <div class="service-meta">⏱ Durée : ${s.duree ?? "-"} h &nbsp;|&nbsp; #${s.idServicePrestation}</div>
                <div class="service-meta" style="margin-top: 4px;">
                    👤 ${escapeHtml(s.prestataireNom || s.prestataireUsername || "Prestataire")}
                    ${s.prestataireTelephone ? ` &nbsp;|&nbsp; 📞 ${escapeHtml(s.prestataireTelephone)}` : ""}
                </div>
                <div class="service-actions">
                    <a class="btn btn-sm btn-blue" href="detail.html?id=${s.idServicePrestation}">
                        Voir détails
                    </a>
                    ${isClientOrAdmin ? `
                        <button class="btn btn-sm btn-orange" onclick="openDevisModal(${s.idServicePrestation}, '${escapeAttr(s.nom)}')">
                            Proposer devis
                        </button>` : ""}
                    ${canEditThisService ? `
                        <button class="btn btn-sm btn-outline-orange" onclick="openEditService(${s.idServicePrestation})">
                            Modifier
                        </button>
                        <button class="btn btn-sm btn-danger-soft" onclick="deleteService(${s.idServicePrestation})">
                            Supprimer
                        </button>` : ""}
                </div>
            </div>
        </article>
    `;
    }).join("");
}

function openCreateService() {
    document.getElementById("serviceModalTitle").textContent = "Nouvelle Prestation";
    document.getElementById("serviceForm").reset();
    document.getElementById("srvId").value = "";
    document.getElementById("srvTelephone").value = localStorage.getItem(`user_phone_${state.username}`) || "";
    document.getElementById("serviceModal").style.display = "flex";
}

function openEditService(id) {
    const s = state.services.find(item => item.idServicePrestation === id);
    if (!s) return;
    document.getElementById("serviceModalTitle").textContent = `Modifier Prestation #${id}`;
    document.getElementById("srvId").value = s.idServicePrestation;
    document.getElementById("srvNom").value = s.nom || "";
    document.getElementById("srvCategorie").value = s.categorie || "";
    document.getElementById("srvPrix").value = s.prix ?? "";
    document.getElementById("srvDuree").value = s.duree ?? "";
    document.getElementById("srvTelephone").value = s.prestataireTelephone || localStorage.getItem(`user_phone_${state.username}`) || "";
    document.getElementById("srvDescription").value = s.description || "";
    document.getElementById("serviceModal").style.display = "flex";
}

async function saveService(e) {
    e.preventDefault();
    const id = document.getElementById("srvId").value;
    const phone = document.getElementById("srvTelephone").value.trim();
    if (phone) localStorage.setItem(`user_phone_${state.username}`, phone);
    const payload = {
        nom: document.getElementById("srvNom").value.trim(),
        categorie: document.getElementById("srvCategorie").value.trim(),
        prix: parseFloat(document.getElementById("srvPrix").value),
        duree: parseFloat(document.getElementById("srvDuree").value),
        prestataireTelephone: phone,
        description: document.getElementById("srvDescription").value.trim()
    };

    try {
        if (id) {
            payload.idServicePrestation = Number(id);
            await apiFetch("/service/modify-service-prestation", {
                method: "PUT",
                body: JSON.stringify(payload)
            });
            showToast("Prestation modifiée avec succès.");
        } else {
            await apiFetch("/service", {
                method: "POST",
                body: JSON.stringify(payload)
            });
            showToast("Prestation créée avec succès.");
        }
        closeModal("serviceModal");
        loadServices();
    } catch (err) {
        showToast(err.message, "error");
    }
}

async function deleteService(id) {
    if (!confirm(`Supprimer la prestation #${id} ?`)) return;
    try {
        await apiFetch(`/service/${id}`, { method: "DELETE" });
        showToast("Prestation supprimée.");
        loadServices();
    } catch (err) {
        showToast(err.message, "error");
    }
}

// ---- Devis ----
async function loadAllDevis() {
    state.selectedServiceIdForDevis = null;
    document.getElementById("serviceStatsBar").style.display = "none";
    document.getElementById("devisSubtitle").textContent = "Tous les devis";

    const statut = document.getElementById("filterDevisStatut").value;
    const path = statut ? `/devis/retrieve-by-statut/${statut}` : "/devis/retrieve-all-devis";

    try {
        const list = await apiFetch(path);
        renderDevis(list || []);
    } catch (err) {
        showToast(err.message, "error");
    }
}

async function loadDevisForService(serviceId, serviceName) {
    state.selectedServiceIdForDevis = serviceId;
    document.getElementById("devisSubtitle").textContent = `Devis pour : ${serviceName} (#${serviceId})`;

    try {
        const list = await apiFetch(`/devis/retrieve-by-service-sorted-by-date/${serviceId}`);
        renderDevis(list || []);

        if (hasRole("admin", "prestataire")) {
            const ca = await apiFetch(`/devis/chiffre-affaires/${serviceId}`);
            const bar = document.getElementById("serviceStatsBar");
            bar.style.display = "flex";
            bar.innerHTML = `<span>📊 Chiffre d'affaires accepté (#${serviceId}) : <strong>${ca ?? 0} DT</strong></span>`;
        }
        document.querySelector(".devis-section").scrollIntoView({ behavior: "smooth" });
    } catch (err) {
        showToast(err.message, "error");
    }
}

function renderDevis(list) {
    const container = document.getElementById("devisList");
    document.getElementById("devisCount").textContent = list.length;

    if (!list.length) {
        container.innerHTML = `<div class="empty-state">Aucun devis à afficher.</div>`;
        return;
    }

    const isPrestOrAdmin = hasRole("admin", "prestataire");

    container.innerHTML = list.map(d => {
        const srvName = d.servicePrestation?.nom || `Service #${d.servicePrestation?.idServicePrestation || "-"}`;
        return `
        <div class="devis-item">
            <div class="devis-info">
                <h4>Devis #${d.idDevis} — ${escapeHtml(srvName)}</h4>
                <p>${escapeHtml(d.description || "Sans description")} ${d.condition ? `• Condition : ${escapeHtml(d.condition)}` : ""}</p>
                <div class="devis-meta">
                    <span class="statut-badge statut-${d.statut}">${d.statut}</span>
                    <strong>${d.prixPropose ?? 0} DT</strong>
                    <span>📅 Création : ${d.date || "-"}</span>
                    ${d.dureeEstimee ? `<span>⏳ Prévu : ${d.dureeEstimee}</span>` : ""}
                </div>
            </div>
            <div class="devis-actions">
                ${isPrestOrAdmin && d.statut === "EN_ATTENTE" ? `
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

function openDevisModal(serviceId, serviceName) {
    document.getElementById("devisForm").reset();
    document.getElementById("devServiceId").value = serviceId;
    document.getElementById("devServiceName").textContent = `${serviceName} (#${serviceId})`;
    document.getElementById("devTelephone").value = localStorage.getItem(`user_phone_${state.username}`) || "";
    document.getElementById("devisModal").style.display = "flex";
}

async function submitDevis(e) {
    e.preventDefault();
    const serviceId = document.getElementById("devServiceId").value;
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
        await apiFetch(`/devis/${serviceId}`, {
            method: "POST",
            body: JSON.stringify(payload)
        });
        showToast("Devis envoyé avec succès (statut EN_ATTENTE).");
        closeModal("devisModal");
    } catch (err) {
        showToast(err.message, "error");
    }
}

async function changeDevisStatut(devisId, action) {
    try {
        await apiFetch(`/devis/${action}/${devisId}`, { method: "PUT" });
        showToast(`Devis #${devisId} mis à jour.`);
        if (state.selectedServiceIdForDevis) {
            const s = state.services.find(x => x.idServicePrestation === state.selectedServiceIdForDevis);
            loadDevisForService(state.selectedServiceIdForDevis, s ? s.nom : "");
        } else {
            loadAllDevis();
        }
    } catch (err) {
        showToast(err.message, "error");
    }
}

function closeModal(id) {
    document.getElementById(id).style.display = "none";
}

function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, m => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[m]);
}

function escapeAttr(str) {
    return String(str || "").replace(/'/g, "\\'");
}

// ---- Events ----
document.getElementById("tabLogin").addEventListener("click", () => {
    document.getElementById("tabLogin").classList.add("active");
    document.getElementById("tabRegister").classList.remove("active");
    document.getElementById("loginForm").style.display = "flex";
    document.getElementById("registerForm").style.display = "none";
});

document.getElementById("tabRegister").addEventListener("click", () => {
    document.getElementById("tabRegister").classList.add("active");
    document.getElementById("tabLogin").classList.remove("active");
    document.getElementById("registerForm").style.display = "flex";
    document.getElementById("loginForm").style.display = "none";
});

document.getElementById("registerForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("btnRegister");
    btn.disabled = true;
    try {
        const username = document.getElementById("regUsername").value.trim();
        const password = document.getElementById("regPassword").value;
        const telephone = document.getElementById("regTelephone").value.trim();
        const role = document.querySelector('input[name="regRole"]:checked').value;

        const res = await fetch(`${API_BASE}/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                firstName: document.getElementById("regFirstName").value.trim(),
                lastName: document.getElementById("regLastName").value.trim(),
                username,
                email: document.getElementById("regEmail").value.trim(),
                telephone,
                password,
                role
            })
        });
        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.message || "Erreur lors de l'inscription.");
        }
        if (telephone) localStorage.setItem(`user_phone_${username}`, telephone);
        showToast("Compte créé ! Connexion en cours...");
        await login(username, password);
    } catch (err) {
        showToast(err.message, "error");
    } finally {
        btn.disabled = false;
    }
});

document.getElementById("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
        await login(
            document.getElementById("username").value.trim(),
            document.getElementById("password").value
        );
        showToast("Authentification Keycloak réussie !");
    } catch (err) {
        showToast(err.message, "error");
    }
});

document.getElementById("btnLogout").addEventListener("click", logout);
document.getElementById("btnNewService").addEventListener("click", openCreateService);
document.getElementById("btnMesPrestations").addEventListener("click", () => {
    state.onlyMyServices = !state.onlyMyServices;
    const btn = document.getElementById("btnMesPrestations");
    btn.className = state.onlyMyServices ? "btn btn-blue btn-sm" : "btn btn-outline-orange btn-sm";
    btn.textContent = state.onlyMyServices ? "Toutes les prestations" : "Mes Prestations";
    loadServices();
});
document.getElementById("serviceForm").addEventListener("submit", saveService);
document.getElementById("devisForm").addEventListener("submit", submitDevis);
document.getElementById("btnApplyFilters").addEventListener("click", loadServices);
document.getElementById("sortPrix").addEventListener("change", loadServices);
document.getElementById("btnResetFilters").addEventListener("click", () => {
    document.getElementById("searchMotCle").value = "";
    document.getElementById("searchCategorie").value = "";
    document.getElementById("searchPrixMax").value = "";
    document.getElementById("sortPrix").value = "";
    loadServices();
});

document.getElementById("btnToggleToken").addEventListener("click", () => {
    const p = document.getElementById("tokenPanel");
    p.style.display = p.style.display === "none" ? "block" : "none";
});

document.getElementById("btnCopyToken").addEventListener("click", async () => {
    await navigator.clipboard.writeText(state.token);
    showToast("Token JWT copié !");
});

document.querySelectorAll("[data-close]").forEach(btn => {
    btn.addEventListener("click", () => closeModal(btn.dataset.close));
});

// Boot
initSessionFromToken();
