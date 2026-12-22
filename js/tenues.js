import {
    chargerTenues,
    chargerVetementsAssocies,
    supprimerTenue
} from "./gestion-tenues.js?v=3";

import {
    afficherCartesTenues
} from "./cartes-tenues.js?v=1";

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


// Naviguer entre les mois

function decalerMois(mois, decalage) {

    const date = new Date(`${mois}T12:00:00Z`);

    date.setUTCMonth(
        date.getUTCMonth() + decalage
    );

    return date.toISOString().slice(0, 10);

}


// Page principale

export function renderTenues(app) {

    app.innerHTML = "";

    const container = document.createElement("section");

    container.id = "tenues";

    app.appendChild(container);

    let mois = moisActuel();


    // Ouvrir le formulaire

    function ouvrirFormulaire(tenue = null) {

        afficherFormulaireTenue(

            container,

            () => afficherMois(),

            enregistre => {

                mois = enregistre.mois_reference;

                afficherMois();

            },

            tenue,

            mois

        );

    }


    // Afficher les tenues du mois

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

                <h2>Mes tenues</h2>

                <button class="add-button"
                        id="ajouter-tenue">

                    + Créer

                </button>

            </div>

            <div class="tenues-navigation">

                <button type="button"
                        id="tenues-precedent"
                        aria-label="Mois précédent">

                    ‹

                </button>

                <h3>${titreMois}</h3>

                <button type="button"
                        id="tenues-suivant"
                        aria-label="Mois suivant">

                    ›

                </button>

            </div>

            <button type="button"
                    class="tenues-aujourdhui">

                Mois actuel

            </button>

            <div id="liste-tenues">

                Chargement des tenues...

            </div>
            <button type="button"
        class="back-button tenues-lien-planning"
        data-rubrique="planning"
        data-univers="sport"
        data-mois="${mois}">

    Mon planning →

</button>
<button type="button"
        class="bouton-cloture-tenues"
        id="ouvrir-cloture">

    Sauvegarde et clôture

</button>

        `;


        // Navigation

        container.querySelector("#ajouter-tenue")
            .addEventListener("click", () => {

                ouvrirFormulaire();

            });

        container.querySelector("#tenues-precedent")
            .addEventListener("click", () => {

                mois = decalerMois(mois, -1);

                afficherMois();

            });

        container.querySelector("#tenues-suivant")
            .addEventListener("click", () => {

                mois = decalerMois(mois, 1);

                afficherMois();

            });

        container.querySelector(".tenues-aujourdhui")
            .addEventListener("click", () => {

                mois = moisActuel();

                afficherMois();

            });

        // Ouvrir la fenêtre de clôture

        const boutonCloture = container.querySelector(
            "#ouvrir-cloture"
        );

        boutonCloture.addEventListener("click", async () => {

            boutonCloture.disabled = true;

            try {

                const module = await import(
                    "./cloture-tenues.js?v=1"
                );

                if (!boutonCloture.isConnected) return;

                module.ouvrirClotureTenues(async () => {

                    if (container.isConnected) {

                        await afficherMois();

                    }

                });

            } catch (error) {

                console.error(error);

                alert(
                    "Impossible d'ouvrir la fenêtre de clôture."
                );

            } finally {

                boutonCloture.disabled = false;

            }

        });
        
        // Charger uniquement les tenues du mois

        const contenu = container.querySelector(
            "#liste-tenues"
        );

        try {

            const tenues = await chargerTenues(mois);

            if (!contenu.isConnected) return;

            const vetements =
                await chargerVetementsAssocies(tenues);

            if (!contenu.isConnected) return;

            afficherCartesTenues(

                contenu,

                tenues,

                vetements,

                {

                    onEdit: tenue => {

                        ouvrirFormulaire(tenue);

                    },

                    onDelete: async tenue => {

                        await supprimerTenue(tenue.id);

                        if (contenu.isConnected) {

                            afficherMois();

                        }

                    }

                }

            );

        } catch (error) {

            if (!contenu.isConnected) return;

            contenu.textContent =
                "Impossible de charger les tenues.";

            console.error(error);

        }

    }

    afficherMois();

}
