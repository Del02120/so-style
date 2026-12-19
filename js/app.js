
const app = document.getElementById("app");

const homeContent = app.innerHTML;

const univers = {
    sport: "Sport",
    hiver: "Hiver",
    ete: "Été"
};

const rubriques = {
    dressing: { nom: "Mon dressing", icone: "👚" },
    tenues: { nom: "Mes tenues", icone: "✨" },
    planning: { nom: "Mon planning", icone: "📅" },
    historique: { nom: "Mon historique", icone: "🕰️" }
};

let universActuel = null;

// Afficher l'accueil

function showHome() {
    universActuel = null;
    app.innerHTML = homeContent;
}

// Afficher un univers

function showUnivers(id) {

    if (!Object.hasOwn(univers, id)) return;

    universActuel = id;

    if (id !== "sport") {
        app.innerHTML = `
            <button data-action="home">← Accueil</button>

            <h2>${univers[id]}</h2>

            <p>Cet univers sera aménagé prochainement.</p>
        `;
        return;
    }

    app.innerHTML = `
        <button data-action="home">← Accueil</button>

        <h2>Mon univers Sport</h2>

        <div class="univers-grid">
            ${Object.entries(rubriques).map(([id, rubrique]) => `
                <button class="univers-card sport"
                        data-rubrique="${id}">
                    <span class="univers-icon">
                        ${rubrique.icone}
                    </span>
                    <span>${rubrique.nom}</span>
                </button>
            `).join("")}
        </div>
    `;
}

// Afficher une rubrique

function showRubrique(id) {

    const rubrique = rubriques[id];

    if (!rubrique) return;

    app.innerHTML = `
        <button data-action="univers">← Sport</button>

        <h2>${rubrique.icone} ${rubrique.nom}</h2>

        <p>Cette rubrique sera bientôt disponible.</p>
    `;
}

// Gestion des boutons

app.addEventListener("click", (event) => {

    const button = event.target.closest("button");

    if (!button) return;

    if (button.dataset.univers) {
        showUnivers(button.dataset.univers);
    }

    else if (button.dataset.rubrique) {
        showRubrique(button.dataset.rubrique);
    }

    else if (button.dataset.action === "home") {
        showHome();
    }

    else if (button.dataset.action === "univers") {
        showUnivers(universActuel || "sport");
    }

});
