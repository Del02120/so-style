import { couleurs } from "./couleurs.js";

import {
    proposerTenue,
    categoriesBas
} from "./choix-tenues.js?v=3";

import {
    chargerAssociationsReservees
} from "./gestion-tenues.js?v=3";

import {
    nomsCategories
} from "./visuels-tenues.js?v=1";


export function creerInspiration(
    zone,
    vetements,
    lireInfos,
    appliquerProposition,
    idExclu = null
) {

    zone.innerHTML = `

        <details class="inspiration-tenue">

            <summary>✨ Inspire-moi</summary>

            <fieldset class="couleurs-fieldset">

                <legend>Couleur souhaitée</legend>

                <div class="palette-couleurs">

                    <label class="choix-couleur">

                        <input type="radio"
                               name="inspiration-couleur"
                               value=""
                               checked>

                        <span class="pastille-couleur"
                              style="background:linear-gradient(135deg,#ddd,#fff,#aaa)">
                        </span>

                        <span>Toutes</span>

                    </label>

                    ${couleurs.map(couleur => `

                        <label class="choix-couleur">

                            <input type="radio"
                                   name="inspiration-couleur"
                                   value="${couleur.nom}">

                            <span class="pastille-couleur"
                                  style="background:${couleur.hex}">
                            </span>

                            <span>${couleur.nom}</span>

                        </label>

                    `).join("")}

                </div>

            </fieldset>

            <div class="tenue-champ">

                <label for="inspiration-position">

                    Sur quel vêtement ?

                </label>

                <select id="inspiration-position">

                    <option value="un">
                        Indifférent
                    </option>

                    <option value="haut">
                        Haut
                    </option>

                    <option value="bas">
                        Bas
                    </option>

                    <option value="deux">
                        Les deux
                    </option>

                </select>

            </div>

            <div class="tenue-champ">

                <label for="inspiration-bas">

                    Type de bas

                </label>

                <select id="inspiration-bas">

                    <option value="">Tous</option>

                    ${categoriesBas.map(id => `

                        <option value="${id}">
                            ${nomsCategories[id]}
                        </option>

                    `).join("")}

                </select>

            </div>

            <button type="button"
                    class="save-vetement save-serie"
                    id="proposer-tenue">

                Me proposer une tenue

            </button>

            <p id="message-inspiration"
               role="status"></p>

        </details>

    `;

    const bouton = zone.querySelector(
        "#proposer-tenue"
    );

    const message = zone.querySelector(
        "#message-inspiration"
    );

    let contextePrecedent = "";

    let criteresPrecedents = "";

    let associationsReservees = new Set();

    let associationsIgnorees = new Set();


    bouton.addEventListener("click", async () => {

        const infos = lireInfos();

        if (!infos) {

            message.textContent =
                "Renseigne d'abord l'activité et les dates.";

            return;

        }

        const contraintes = {

            couleur: zone.querySelector(
                'input[name="inspiration-couleur"]:checked'
            ).value,

            position: zone.querySelector(
                "#inspiration-position"
            ).value,

            categorieBas: zone.querySelector(
                "#inspiration-bas"
            ).value

        };

        const contexte =

            infos.utilisation + ":" +
            infos.mois_reference;

        const criteres = JSON.stringify([
            contexte,
            contraintes
        ]);

        bouton.disabled = true;

        message.textContent =
            "Recherche d'une tenue...";

        try {

            if (contexte !== contextePrecedent) {

                associationsReservees =
                    await chargerAssociationsReservees(

                        infos.mois_reference,

                        infos.utilisation,

                        idExclu

                    );

                contextePrecedent = contexte;

            }

            if (criteres !== criteresPrecedents) {

                associationsIgnorees.clear();

                criteresPrecedents = criteres;

            }

            const proposition = proposerTenue(

                vetements,

                contraintes,

                associationsReservees,

                associationsIgnorees

            );

            if (!proposition) {

                message.textContent =
                    "Plus de nouvelles tenues disponibles avec ces critères. Essaie une autre couleur ou un autre type de bas.";

                return;

            }

            if (!zone.isConnected) return;

            associationsIgnorees.add(proposition.cle);

            appliquerProposition(proposition);

            message.textContent =
                "Voilà une tenue pour toi !";

            bouton.textContent =
                "Me proposer une autre tenue";

        } catch (error) {

            console.error(error);

            message.textContent =
                "Impossible de trouver une tenue pour le moment.";

        } finally {

            bouton.disabled = false;

        }

    });

}
