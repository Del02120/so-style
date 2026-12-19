
const groupes = [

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

const categories = groupes.flatMap(
    groupe => groupe.categories
);

// Icônes

function icon(name) {

    return `
        <svg class="menu-icon" aria-hidden="true">
            <use href="#icon-${name}"/>
        </svg>
    `;

}

// Page principale du dressing

export function renderDressing(app) {

    app.innerHTML = "";

    const container = document.createElement("section");

    container.id = "dressing";

    app.appendChild(container);

    function showCategories() {

        container.innerHTML = `

            <button class="back-button" data-action="home">
                ← Accueil
            </button>

            <div class="dressing-header">

                <h2>Mon dressing</h2>

                <button class="add-button" disabled>
                    + Ajouter
                </button>

            </div>

            <input class="dressing-search"
                   type="search"
                   placeholder="Rechercher un vêtement..."
                   aria-label="Rechercher un vêtement"
                   disabled>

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

    }

    // Page d'une catégorie

    function showCategory(id) {

        const categorie = categories.find(c => c.id === id);

        if (!categorie) return;

        container.innerHTML = `

            <button class="back-button" data-dressing-home>
                ← Mon dressing
            </button>

            <div class="dressing-header">

                <h2>${categorie.nom}</h2>

                <button class="add-button" disabled>
                    + Ajouter
                </button>

            </div>

            <div class="dressing-empty">

                ${icon("dressing")}

                <p>Aucun vêtement pour le moment.</p>

            </div>

        `;

    }

    // Navigation interne

    container.addEventListener("click", event => {

        const button = event.target.closest("button");

        if (!button || button.disabled) return;

        if (button.dataset.category) {

            showCategory(button.dataset.category);

        } else if (button.hasAttribute("data-dressing-home")) {

            showCategories();

        }

    });

    showCategories();

}
