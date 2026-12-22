import { datePlanning } from "./gestion-tenues.js?v=3";

import {
    creerMiniatureVetement,
    chargerMiniatures
} from "./miniatures-tenues.js?v=1";

import {
    demanderValidationTenue
} from "./validation-tenue.js";


const utilisations = {

    youtube: "YouTube",

    coaching: "Coaching",

    reseaux: "Réseaux sociaux"

};


// Format des dates

function formaterJour(date) {

    return new Date(
        `${date}T12:00:00`
    ).toLocaleDateString("fr-FR", {

        weekday: "long",

        day: "numeric",

        month: "long"

    });

}


function formaterDateCourte(date) {

    return new Date(
        `${date}T12:00:00`
    ).toLocaleDateString("fr-FR", {

        day: "numeric",

        month: "long"

    });

}


// Afficher le planning

export function afficherCartesPlanning(

    contenu,

    tenues,

    vetements,

    actions = {}

) {

    contenu.innerHTML = "";

    if (!tenues.length) {

        contenu.textContent =
            "Aucune tenue prévue pour ce mois.";

        return;

    }

    const groupes = new Map();

    tenues.forEach(tenue => {

        const date = datePlanning(tenue) || "";

        if (!groupes.has(date)) {

            groupes.set(date, []);

        }

        groupes.get(date).push(tenue);

    });

    const grille = document.createElement("div");

    grille.className = "planning-grid";

    contenu.appendChild(grille);

    const miniatures = [];


    // Regrouper les tenues par date

    groupes.forEach((groupe, date) => {

        const jour = document.createElement("section");

        jour.className = "planning-jour";

        if (!date) {

            jour.classList.add("planning-sans-date");

        }

        const titre = document.createElement("h3");

        titre.textContent = date

            ? formaterJour(date)

            : "Tenues à planifier";

        jour.appendChild(titre);


        // Afficher les tenues d'une journée

        groupe.forEach(tenue => {

            const ligne = document.createElement("div");

            ligne.className = "planning-ligne";


            // Miniatures des vêtements

            const photos = document.createElement("div");

            photos.className = "planning-miniatures";

            [tenue.haut_id, tenue.bas_id]

                .filter(Boolean)

                .forEach(id => {

                    const vetement = vetements.get(id);

                    if (!vetement) return;

                    const miniature =
                        creerMiniatureVetement(vetement);

                    photos.appendChild(miniature.bouton);

                    miniatures.push(miniature);

                });

            ligne.appendChild(photos);


            // Informations

            const infos = document.createElement("div");

            infos.className = "planning-infos";

            const etiquette = document.createElement("span");

            etiquette.className =
                "tenue-etiquette " + tenue.utilisation;

            etiquette.textContent =
                utilisations[tenue.utilisation] || "";

            infos.appendChild(etiquette);

            const activite = document.createElement("strong");

            activite.textContent = tenue.activite;

            infos.appendChild(activite);


            if (tenue.date_publication) {

                const publication =
                    document.createElement("small");

                publication.textContent =
                    "Publication : " +
                    formaterDateCourte(
                        tenue.date_publication
                    );

                infos.appendChild(publication);

            }

            ligne.appendChild(infos);


            // Boutons d'action

            const boutons = document.createElement("div");

            boutons.className = "planning-actions";

            const modifier = document.createElement("button");

            modifier.type = "button";

            modifier.className = "modifier-vetement";

            modifier.textContent =
                date ? "Modifier" : "Planifier";

            modifier.addEventListener("click", () => {

                actions.onEdit?.(tenue);

            });

            boutons.appendChild(modifier);


            // Valider la tenue portée

            if (date && actions.onValidate) {

                const valider =
                    document.createElement("button");

                valider.type = "button";

                valider.className = "planning-valider";

                if (tenue.date_portee) {

                    valider.classList.add("est-portee");

                    valider.textContent =
                        "✓ Portée le " +
                        formaterDateCourte(
                            tenue.date_portee
                        );

                } else {

                    valider.textContent = "✓ Valider";

                }

                valider.addEventListener("click", () => {

                    demanderValidationTenue(

                        tenue,

                        datePortee =>

                            actions.onValidate(
                                tenue,
                                datePortee
                            )

                    );

                });

                boutons.appendChild(valider);

            }

            ligne.appendChild(boutons);

            jour.appendChild(ligne);

        });

        grille.appendChild(jour);

    });

    chargerMiniatures(miniatures);

}
