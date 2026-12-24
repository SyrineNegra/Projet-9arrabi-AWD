const API_BASE = "http://localhost:8085/prestation";
const token = sessionStorage.getItem("kc_token");
/*
if (!token) {
    window.location.href = "index.html";
}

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

function logout() {
    sessionStorage.removeItem("kc_token");
    window.location.href = "index.html";
}

function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, m => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[m]);
}

function initAdminGuard() {
    try {
        const payload = parseJwt(token);
        if (payload.exp * 1000 < Date.now()) return logout();

        const clientRoles = payload?.resource_access?.prestation?.roles || [];
        const realmRoles = payload?.realm_access?.roles || [];
        const roles = [...new Set([...clientRoles, ...realmRoles].map(r => r.toLowerCase()))];

        if (!roles.includes("admin")) {
            window.location.href = "index.html";
            return;
        }

        document.getElementById("userNameDisplay").textContent = payload.preferred_username || "Admin";
        const badge = document.getElementById("roleBadge");
        badge.textContent = "ADMIN";
        badge.className = "role-badge role-admin";
    } catch {
        logout();
    }
}

async function loadPrestataires() {
    try {
        const res = await fetch(`${API_BASE}/auth/prestataires`, {
            headers: { "Authorization": `Bearer ${token}` }
        });
        if (res.status === 401) return logout();
        if (res.status === 403) {
            window.location.href = "index.html";
            return;
        }
        if (!res.ok) throw new Error(`Erreur HTTP ${res.status}`);
        const list = await res.json();

        const tbody = document.getElementById("prestatairesTableBody");
        document.getElementById("prestatairesCount").textContent = (list || []).length;

        if (!list || !list.length) {
            tbody.innerHTML = `<tr><td colspan="7" class="muted">Aucun prestataire enregistré.</td></tr>`;
            return;
        }

        tbody.innerHTML = list.map(p => `
            <tr>
                <td><strong>${escapeHtml(p.nomComplet)}</strong></td>
                <td><code>${escapeHtml(p.username)}</code></td>
                <td>${escapeHtml(p.email || "-")}</td>
                <td>📞 ${escapeHtml(p.telephone || "Non renseigné")}</td>
                <td><span class="count-pill">${p.nbPrestations ?? 0}</span></td>
                <td>
                    <span class="statut-badge ${p.enabled ? "statut-ACCEPTE" : "statut-REFUSE"}">
                        ${p.enabled ? "Actif" : "Désactivé"}
                    </span>
                </td>
                <td>
                    ${p.enabled
                        ? `<button class="btn btn-sm btn-danger-soft" onclick="togglePrestataire('${p.id}', false, '${escapeHtml(p.username)}')">Désactiver</button>`
                        : `<button class="btn btn-sm btn-success-soft" onclick="togglePrestataire('${p.id}', true, '${escapeHtml(p.username)}')">Réactiver</button>`
                    }
                </td>
            </tr>
        `).join("");
    } catch (err) {
        showToast(err.message, "error");
    }
}

async function togglePrestataire(userId, enabled, username) {
    const actionLabel = enabled ? "réactiver" : "désactiver";
    if (!confirm(`Voulez-vous vraiment ${actionLabel} le compte de ${username} ?`)) return;

    try {
        const res = await fetch(`${API_BASE}/auth/prestataires/${userId}/toggle-enabled?enabled=${enabled}`, {
            method: "PUT",
            headers: { "Authorization": `Bearer ${token}` }
        });
        if (res.status === 401) return logout();
        if (res.status === 403) throw new Error("Accès refusé (403).");
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || `Erreur HTTP ${res.status}`);
        showToast(data.message);
        loadPrestataires();
    } catch (err) {
        showToast(err.message, "error");
    }
}

document.getElementById("btnLogout").addEventListener("click", logout);
document.getElementById("btnRefreshPrestataires").addEventListener("click", loadPrestataires);

initAdminGuard();
loadPrestataires();
*/