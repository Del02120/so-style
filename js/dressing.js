
import { activerRecherche } from "./recherche-vetements.js?v=4";
import { renderFicheVetement } from "./fiche-vetement.js?v=3";

import {
    enregistrerVetement,
    chargerVetements,
    modifierVetement,
    supprimerVetement
} from "./gestion-vetements.js?v=3";

import {
    afficherCartesVetements
} from "./cartes-vetements.js?v=4";
import { groupesHiver } from "./categories-hiver.js?v=1";
const groupesSport = [

    {
        nom: "Hauts",
        classe: "hauts",
        icone: "sport",
        categories: [
            { id: "debardeurs", nom: "Débardeurs" },
            { id: "manches-courtes", nom: "Manches courtes" },
            { id: "manches-longues", nom: "Manches longues" },
            { id: "polos", nom: "Polos" }
        ]
    },

    {
        nom: "Bas",
        classe: "bas",
        icone: "tenues",
        categories: [
            { id: "joggings", nom: "Joggings" },
            { id: "leggings-serres", nom: "Leggings serrés" },
            { id: "leggings-evases", nom: "Leggings évasés" },
            { id: "corsaires", nom: "Corsaires" },
            { id: "shorts", nom: "Shorts" }
        ]
    },

    {
        nom: "Tenues intégrales",
        classe: "integrales",
        icone: "dressing",
        categories: [
            { id: "combi-leggings", nom: "Combi-leggings" }
        ]
    }

];



// Icônes

function icon(name) {

    return `
        <svg class="menu-icon" aria-hidden="true">
            <use href="#icon-${name}"/>
        </svg>
    `;

}

// Page principale du dressing

export function renderDressing(app, univers = "sport") {

    if (!["sport", "hiver"].includes(univers)) return;

    const groupes = univers === "hiver"
        ? groupesHiver
        : groupesSport;

    const categories = groupes.flatMap(
        groupe => groupe.categories
    );

    app.innerHTML = "";

    const container = document.createElement("section");

    container.id = "dressing";
    container.dataset.univers = univers;

    app.appendChild(container);

    function showCategories() {

        container.innerHTML = `

            <button class="back-button" data-action="home">
                ← Accueil
            </button>

            <div class="dressing-header">

                <h2>Mon dressing${univers === "hiver" ? " — Hiver" : ""}</h2>

                <button class="add-button" data-add>
    + Ajouter
</button>

            </div>

            <input class="dressing-search"
       type="search"
       placeholder="Rechercher un vêtement..."
       aria-label="Rechercher un vêtement">

<div class="dressing-search-results" hidden></div>

            <div class="dressing-grid">

                ${groupes.map(groupe => `

                    <section class="dressing-group ${groupe.classe}">

                        <h3>
                            ${icon(groupe.icone)}
                            ${groupe.nom}
                        </h3>

                        <div class="category-grid">

                            ${groupe.categories.map(categorie => `

                                <button class="category-button"
                                        data-category="${categorie.id}">

                                    ${categorie.nom}

                                </button>

                            `).join("")}

                        </div>

                    </section>

                `).join("")}

            </div>

                `;

        activerRecherche(

    container,

    categories,

    {

        univers: univers,

        onEdit: vetement => {

                    showForm(vetement.categorie, vetement);

                },
                onDuplicate: vetement => {

                    showForm(
                        vetement.categorie,
                        vetement,
                        true
                    );

                },
                onDelete: async vetement => {

                    await supprimerVetement(vetement.id, univers);

                }

            }

        );

    }

    // Page d'une catégorie

        async function showCategory(id) {

        const categorie = categories.find(c => c.id === id);

        if (!categorie) return;

        container.innerHTML = `

            <button class="back-button" data-dressing-home>
                ← Mon dressing
            </button>

            <div class="dressing-header">

                <h2>${categorie.nom}</h2>

                <button class="add-button" data-add="${id}">
                    + Ajouter
                </button>

            </div>

            <div class="vetements-contenu">

                <p>Chargement des vêtements...</p>

            </div>

        `;

        const contenu = container.querySelector(
            ".vetements-contenu"
        );

        try {

            const vetements = await chargerVetements(id, univers);

            if (!container.contains(contenu)) return;

            if (!container.isConnected) return;

                        await afficherCartesVetements(

                contenu,

                vetements,

                {

                    onEdit: vetement => {

                        showForm(id, vetement);

                    },
                                        onDuplicate: vetement => {

                        showForm(id, vetement, true);

                    },

                    onDelete: async vetement => {

                        await supprimerVetement(vetement.id, univers);

                        if (container.isConnected &&
                            container.contains(contenu)) {

                            await showCategory(id);

                        }

                    }

                }

            );

        } catch (error) {

            if (!container.contains(contenu)) return;

            contenu.textContent =
                "Impossible de charger les vêtements.";

            console.error(error);

        }

    }

            function showForm(
        categorieId = "",
        vetementExistant = null,
        duplication = false
    ) {

        renderFicheVetement(

            container,

            categories,

            categorieId,

            () => {

                if (categorieId) {

                    showCategory(categorieId);

                } else {

                    showCategories();

                }

            },

            async (vetement, serie) => {

                const form = container.querySelector(
                    "#fiche-vetement"
                );

                const boutons = [...form.querySelectorAll(
                    'button[type="submit"]'
                )];

                if (boutons.some(b => b.disabled)) return;

                const bouton = boutons.find(
                    b => b.value === (serie ? "serie" : "simple")
                ) || boutons[0];

                const texteInitial = bouton.textContent;

                const retour = container.querySelector(
                    "#annuler-fiche"
                );

                boutons.forEach(b => b.disabled = true);

                retour.disabled = true;

                bouton.textContent = "Enregistrement...";

                let message = form.querySelector(
                    ".message-enregistrement"
                );

                if (!message) {

                    message = document.createElement("p");

                    message.className =
                        "message-enregistrement";

                    message.setAttribute("role", "status");

                    form.appendChild(message);

                }

                message.textContent = "";

                try {

                    let enregistre;

                    if (vetementExistant && !duplication) {

                        enregistre = await modifierVetement(
    vetementExistant.id,
    vetement,
    univers
);

                    } else {

                        enregistre = await enregistrerVetement(
    vetement,
    univers
);

                    }

                    if (!container.isConnected ||
                        !container.contains(form)) return;

                    if (serie) {

                        showForm(
                            vetement.categorie,
                            enregistre,
                            true
                        );

                        const confirmation =
                            document.createElement("p");

                        confirmation.className =
                            "message-enregistrement";

                        confirmation.setAttribute(
                            "role",
                            "status"
                        );

                        confirmation.textContent =
                            "✓ Vêtement enregistré ! Ajoute la couleur suivante.";

                        container.querySelector("#fiche-vetement")
                            .prepend(confirmation);

                        container.querySelector("h2")
                            ?.scrollIntoView({
                                block: "start"
                            });

                    } else {

                        showCategory(vetement.categorie);

                    }

                } catch (error) {

                    message.textContent =
                        error.message ||
                        "Impossible d'enregistrer ce vêtement.";

                } finally {

                    boutons.forEach(b => b.disabled = false);

                    retour.disabled = false;

                    bouton.textContent = texteInitial;

                }

            },

            vetementExistant,

            {
    duplication: duplication,
    serie: true,
    univers: univers
}

        );

    }
    
    // Navigation interne

    container.addEventListener("click", event => {

        const button = event.target.closest("button");

        if (!button || button.disabled) return;

                if (button.hasAttribute("data-add")) {

            showForm(button.dataset.add || "");

        } else if (button.dataset.category) {

            showCategory(button.dataset.category);
        } else if (button.hasAttribute("data-dressing-home")) {

            showCategories();

        }

    });

    showCategories();

}
