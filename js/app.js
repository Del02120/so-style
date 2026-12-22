
import {
    initialiserConnexion,
    afficherConnexion,
    deconnecter
} from "./connexion.js";

const app = document.getElementById("app");

const homeContent = app.innerHTML;

const mobile = window.matchMedia("(max-width: 700px)");

const univers = {
    sport: "Sport",
    hiver: "Hiver",
    ete: "Été"
};

const rubriques = {
    dressing: {
        nom: "Mon dressing",
        icone: "dressing"
    },
    tenues: {
        nom: "Mes tenues",
        icone: "tenues"
    },
    planning: {
        nom: "Mon planning",
        icone: "planning"
    }
};

let universOuvert = "sport";

// Génération des icônes

function icon(name, classe = "menu-icon") {

    return `
        <svg class="${classe}" aria-hidden="true">
            <use href="#icon-${name}"/>
        </svg>
    `;
}

// Rubriques disponibles selon l'univers

function rubriqueDisponible(universId, rubriqueId) {

    return universId === "sport" ||

        (
            universId === "hiver" &&
            rubriqueId === "dressing"
        );

}

// Génération des menus

function renderMenus() {

    Object.keys(univers).forEach(id => {

        const panel = document.getElementById(`panel-${id}`);

        if (!panel) return;

        panel.innerHTML = Object.entries(rubriques)
    .filter(([key]) =>
        id === "sport" || key !== "planning"
    )
    .map(([key, rubrique]) => `

                <button class="menu-button"
                        data-rubrique="${key}"
                        data-univers="${id}"
                        ${!rubriqueDisponible(id, key) ? "disabled" : ""}>

                    ${icon(rubrique.icone)}

                    <span>${rubrique.nom}</span>

                    ${icon("chevron", "menu-arrow")}

                </button>

            `).join("");

    });

    syncAccordions();

}

// Gestion de l'affichage Mac / iPhone

function syncAccordions() {

    app.querySelectorAll(".univers-card").forEach(card => {

        const button = card.querySelector("[data-toggle]");

        if (!button) return;

        const id = button.dataset.toggle;

        const ouvert = !mobile.matches || universOuvert === id;

        card.classList.toggle("is-open", ouvert);

        button.setAttribute("aria-expanded", String(ouvert));

        button.disabled = !mobile.matches;

    });

}

// Déplier ou replier un univers

function toggleUnivers(id) {

    if (!mobile.matches) return;

    universOuvert = universOuvert === id ? null : id;

    syncAccordions();

}

// Retour à l'accueil

function showHome() {

    app.innerHTML = homeContent;

    renderMenus();

    const bouton = document.createElement("button");

    bouton.type = "button";

    bouton.className = "back-button";

    bouton.dataset.action = "logout";

    bouton.textContent = "Se déconnecter";

    app.appendChild(bouton);

}

// Afficher une rubrique


async function showRubrique(universId, rubriqueId, moisInitial = null) {

    if (!rubriqueDisponible(universId, rubriqueId)) return;

    const rubrique = rubriques[rubriqueId];

    if (!rubrique) return;

    // Chargement du dressing à la demande

    if (rubriqueId === "dressing") {

        app.innerHTML = `
            <button class="back-button" data-action="home">
                ← Accueil
            </button>
            <p id="dressing-loading">Chargement du dressing...</p>
        `;

        const loading = document.getElementById("dressing-loading");

        try {

            const module = await import("./dressing.js?v=5");

            if (!app.contains(loading)) return;

            module.renderDressing(app, universId);

        } catch (error) {

            console.error(error);

            if (!app.contains(loading)) return;

            loading.textContent =
                "Impossible de charger le dressing. Réessaie depuis l'accueil.";

        }

        return;

    }

        // Chargement de Mes tenues à la demande

    if (rubriqueId === "tenues") {

        app.innerHTML = `

            <button class="back-button"
                    data-action="home">

                ← Accueil

            </button>

            <p id="tenues-loading">

                Chargement des tenues...

            </p>

        `;

        const loading = document.getElementById(
            "tenues-loading"
        );

        try {

            const module = await import(
                "./tenues.js?v=6"
            );

            if (!app.contains(loading)) return;

            module.renderTenues(app);

        } catch (error) {

            console.error(error);

            if (!app.contains(loading)) return;

            loading.textContent =
                "Impossible de charger les tenues. Réessaie depuis l'accueil.";

        }

        return;

    }

    // Chargement du planning à la demande

    if (rubriqueId === "planning") {

        app.innerHTML = `

            <button class="back-button"
                    data-action="home">

                ← Accueil

            </button>

            <p id="planning-loading">

                Chargement du planning...

            </p>

        `;

        const loading = document.getElementById(
            "planning-loading"
        );

        try {

            const module = await import(
                "./planning.js?v=4"
            );

            if (!app.contains(loading)) return;

            module.renderPlanning(app, moisInitial);

        } catch (error) {

            console.error(error);

            if (!app.contains(loading)) return;

            loading.textContent =
                "Impossible de charger le planning.";

        }

        return;

    }
    
    // Autres rubriques

    app.innerHTML = `

        <button class="back-button" data-action="home">
            ← Accueil
        </button>

        <h2>${rubrique.nom}</h2>

        <p>Cette rubrique sera bientôt disponible.</p>

    `;

}


// Gestion des clics

app.addEventListener("click", async event => {

    const button = event.target.closest("button");

    if (!button || button.disabled) return;

    if (button.dataset.toggle) {

        toggleUnivers(button.dataset.toggle);

    } else if (button.dataset.rubrique) {

        showRubrique(
    button.dataset.univers,
    button.dataset.rubrique,
    button.dataset.mois || null
);

        } else if (button.dataset.action === "home") {

        showHome();

    } else if (button.dataset.action === "logout") {

        button.disabled = true;

        try {

            await deconnecter();

            afficherConnexion(app, showHome);

        } catch (error) {

            alert("Impossible de se déconnecter.");

            button.disabled = false;

        }

    }

});

// Adaptation lors du changement de taille de l'écran

mobile.addEventListener("change", syncAccordions);

// Initialisation

initialiserConnexion(app, showHome);
