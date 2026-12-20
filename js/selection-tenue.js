import {
    categoriesHauts,
    categoriesBas
} from "./choix-tenues.js";

import {
    nomsCategories,
    creerVisuelVetement,
    chargerVisuels
} from "./visuels-tenues.js";

import { couleurs } from "./couleurs.js";


export function creerSelectionTenue(
    zone,
    vetements,
    tenueExistante = null,
    onChange = () => {}
) {

    let haut = vetements.find(
        v => v.id === tenueExistante?.haut_id
    ) || null;

    let bas = vetements.find(
        v => v.id === tenueExistante?.bas_id
    ) || null;

    const TAILLE_LOT = 10;

    zone.innerHTML = `

        <h3>Ma tenue</h3>

        <div class="tenue-apercu"></div>

        <div class="tenue-selecteur" hidden></div>

    `;

    const apercu = zone.querySelector(
        ".tenue-apercu"
    );

    const selecteur = zone.querySelector(
        ".tenue-selecteur"
    );


    // Fermer le sélecteur

    function fermerChoix() {

        selecteur.hidden = true;

        selecteur.innerHTML = "";

    }


    // Afficher les vêtements sélectionnés

    function rafraichirApercu() {

        apercu.innerHTML = "";

        const visuels = [];

        [
            { position: "haut", vetement: haut },
            { position: "bas", vetement: bas }

        ].forEach(element => {

            const colonne = document.createElement("div");

            colonne.className = "tenue-colonne";

            const bouton = document.createElement("button");

            bouton.type = "button";

            bouton.className = "tenue-emplacement";

            if (element.vetement) {

                const visuel = creerVisuelVetement(
                    element.vetement
                );

                bouton.appendChild(visuel.carte);

                visuels.push(visuel);

            } else {

                bouton.textContent =
                    "＋ Choisir un " + element.position;

            }

            bouton.addEventListener("click", () => {

                ouvrirChoix(element.position);

            });

            colonne.appendChild(bouton);

            if (element.position === "haut" &&
                bas?.categorie === "combi-leggings") {

                const sansHaut =
                    document.createElement("button");

                sansHaut.type = "button";

                sansHaut.className = "tenue-sans-haut";

                sansHaut.textContent =
                    haut ? "Retirer le haut" : "Sans haut";

                sansHaut.addEventListener("click", () => {

                    haut = null;

                    fermerChoix();

                    rafraichirApercu();

                    onChange();

                });

                colonne.appendChild(sansHaut);

            }

            apercu.appendChild(colonne);

        });

        chargerVisuels(visuels);

    }


    // Ouvrir le dressing pour choisir un vêtement

    function ouvrirChoix(position) {

        const categories =
            position === "haut"

                ? categoriesHauts

                : categoriesBas;

        selecteur.hidden = false;

        selecteur.innerHTML = `

            <div class="tenue-selecteur-header">

                <h3>Choisir un ${position}</h3>

                <button type="button"
                        class="back-button"
                        data-fermer-choix>

                    Fermer

                </button>

            </div>

            <div class="tenue-filtres">

                <select class="filtre-categorie"
                        aria-label="Catégorie">

                    <option value="">
                        Toutes les catégories
                    </option>

                    ${categories.map(id => `

                        <option value="${id}">
                            ${nomsCategories[id]}
                        </option>

                    `).join("")}

                </select>

                <select class="filtre-couleur"
                        aria-label="Couleur">

                    <option value="">
                        Toutes les couleurs
                    </option>

                    ${couleurs.map(couleur => `

                        <option value="${couleur.nom}">
                            ${couleur.nom}
                        </option>

                    `).join("")}

                </select>

            </div>

            <div class="tenue-grille-choix"></div>

            <button type="button"
                    class="tenue-voir-plus">

                Voir plus de vêtements

            </button>

        `;

        const filtreCategorie =
            selecteur.querySelector(".filtre-categorie");

        const filtreCouleur =
            selecteur.querySelector(".filtre-couleur");

        const grille =
            selecteur.querySelector(".tenue-grille-choix");

        const voirPlus =
            selecteur.querySelector(".tenue-voir-plus");

        let filtres = [];

        let offset = 0;


        // Afficher un lot de vêtements

        function afficherLot() {

            const lot = filtres.slice(
                offset,
                offset + TAILLE_LOT
            );

            const visuels = [];

            lot.forEach(vetement => {

                const visuel =
                    creerVisuelVetement(vetement);

                const bouton =
                    document.createElement("button");

                bouton.type = "button";

                bouton.className = "tenue-choix-vetement";

                bouton.appendChild(visuel.carte);

                bouton.addEventListener("click", () => {

                    if (position === "haut") {

                        haut = vetement;

                    } else {

                        bas = vetement;

                    }

                    fermerChoix();

                    rafraichirApercu();

                    onChange();

                });

                grille.appendChild(bouton);

                visuels.push(visuel);

            });

            offset += lot.length;

            voirPlus.hidden = offset >= filtres.length;

            chargerVisuels(visuels);

        }


        // Filtrer les vêtements

        function filtrer() {

            grille.innerHTML = "";

            offset = 0;

            filtres = vetements.filter(vetement =>

                categories.includes(vetement.categorie)

                && (

                    !filtreCategorie.value ||

                    vetement.categorie ===
                        filtreCategorie.value

                )

                && (

                    !filtreCouleur.value ||

                    vetement.couleur ===
                        filtreCouleur.value

                )

            );

            if (!filtres.length) {

                grille.textContent =
                    "Aucun vêtement correspondant.";

            }

            afficherLot();

        }

        filtreCategorie.addEventListener(
            "change",
            filtrer
        );

        filtreCouleur.addEventListener(
            "change",
            filtrer
        );

        voirPlus.addEventListener(
            "click",
            afficherLot
        );

        selecteur.querySelector("[data-fermer-choix]")
            .addEventListener("click", fermerChoix);

        filtrer();

    }


    // Appliquer une proposition automatique

    function appliquerProposition(proposition) {

        haut = proposition.haut;

        bas = proposition.bas;

        fermerChoix();

        rafraichirApercu();

        onChange();

    }


    // Récupérer la tenue sélectionnée

    function lireSelection() {

        return {

            haut,

            bas

        };

    }

    rafraichirApercu();

    return {

        lireSelection,

        appliquerProposition

    };

}
