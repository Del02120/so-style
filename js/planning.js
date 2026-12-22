import {

    chargerPlanning,

    chargerVetementsAssocies,

    validerTenuePortee

} from "./gestion-tenues.js?v=3";

import {
    afficherCartesPlanning
} from "./cartes-planning.js?v=3";

import {
    afficherFormulaireTenue
} from "./formulaire-tenue.js?v=4";


// Obtenir le mois actuel

function moisActuel() {

    const date = new Date();

    return `${date.getFullYear()}-${String(

        date.getMonth() + 1

    ).padStart(2, "0")}-01`;

}


// Changer de mois

function decalerMois(mois, decalage) {

    const date = new Date(`${mois}T12:00:00Z`);

    date.setUTCMonth(
        date.getUTCMonth() + decalage
    );

    return date.toISOString().slice(0, 10);

}


// Page principale

export function renderPlanning(app, moisInitial = null) {

    app.innerHTML = "";

    const container = document.createElement("section");

    container.id = "planning";

    app.appendChild(container);

    let mois = moisInitial || moisActuel();


    // Modifier ou planifier une tenue

    function ouvrirFormulaire(tenue) {

        afficherFormulaireTenue(

            container,

            () => afficherMois(),

            enregistre => {

                mois = enregistre.date_port_prevue

                    ? enregistre.date_port_prevue
                        .slice(0, 7) + "-01"

                    : enregistre.mois_reference;

                afficherMois();

            },

                        tenue,

            mois

        );

        const retour = container.querySelector(
            "#annuler-tenue"
        );

        if (retour) {

            retour.textContent = "← Mon planning";

        }

    }


    // Afficher le mois

    async function afficherMois() {

        const titreMois = new Date(

            `${mois}T12:00:00`

        ).toLocaleDateString("fr-FR", {

            month: "long",

            year: "numeric"

        });

        container.innerHTML = `

            <button class="back-button"
                    data-action="home">

                ← Accueil

            </button>

            <div class="dressing-header">

                <h2>Mon planning</h2>

                <button class="add-button"
                        id="planning-actualiser">

                    ↻ Actualiser

                </button>

            </div>

            <div class="tenues-navigation">

                <button type="button"
                        id="planning-precedent"
                        aria-label="Mois précédent">

                    ‹

                </button>

                <h3>${titreMois}</h3>

                <button type="button"
                        id="planning-suivant"
                        aria-label="Mois suivant">

                    ›

                </button>

            </div>

            <button type="button"
                    class="tenues-aujourdhui">

                Mois actuel

            </button>

            <div id="planning-contenu">

                Chargement du planning...

            </div>

        `;


        // Navigation

        container.querySelector("#planning-actualiser")
            .addEventListener("click", afficherMois);

        container.querySelector("#planning-precedent")
            .addEventListener("click", () => {

                mois = decalerMois(mois, -1);

                afficherMois();

            });

        container.querySelector("#planning-suivant")
            .addEventListener("click", () => {

                mois = decalerMois(mois, 1);

                afficherMois();

            });

        container.querySelector(".tenues-aujourdhui")
            .addEventListener("click", () => {

                mois = moisActuel();

                afficherMois();

            });


        // Charger le planning

        const contenu = container.querySelector(
            "#planning-contenu"
        );

        try {

            const tenues = await chargerPlanning(mois);

            if (!contenu.isConnected) return;

            const vetements =
                await chargerVetementsAssocies(tenues);

            if (!contenu.isConnected) return;

            afficherCartesPlanning(

                contenu,

                tenues,

                vetements,

                {

                    onEdit: tenue => {

                        ouvrirFormulaire(tenue);

                    },

                    onValidate: async (tenue, date) => {

                        await validerTenuePortee(

                            tenue.id,

                            date

                        );

                        if (contenu.isConnected) {

                            await afficherMois();

                        }

                    }

                }

            );

        } catch (error) {

            if (!contenu.isConnected) return;

            contenu.textContent =
                "Impossible de charger le planning.";

            console.error(error);

        }

    }

    afficherMois();

}
