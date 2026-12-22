import { couleurs } from "./couleurs.js";

import { chargerPhotos } from "./gestion-vetements.js?v=2";
import { supabase } from "./supabase.js";

// Récupérer les dernières utilisations

async function afficherDernieresUtilisations(grille, vetements) {

    try {

        const ids = [...new Set(
            vetements.map(vetement => vetement.id)
        )];

        const { data, error } = await supabase.rpc(
            "sostyle_derniere_utilisation",
            { ids }
        );

        if (error) throw error;

        if (!grille.isConnected) return;

        const dates = new Map(
            (data || []).map(ligne => [
                ligne.vetement_id,
                ligne.derniere
            ])
        );

        grille.querySelectorAll(".vetement-card").forEach(carte => {

            const ligne = carte.querySelector(
                ".vetement-derniere-portee"
            );

            if (!ligne || !dates.has(carte.dataset.id)) return;

            const date = dates.get(carte.dataset.id);

            ligne.textContent = date

                ? "Dernière fois portée : " +
                    new Date(date + "T00:00:00Z").toLocaleDateString(
                        "fr-FR",
                        {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                            timeZone: "UTC"
                        }
                    )

                : "Aucune utilisation enregistrée";

            ligne.hidden = false;

        });

    } catch (error) {

        console.warn(
            "Dernières utilisations indisponibles.",
            error
        );

    }

}
export async function afficherCartesVetements(
    contenu,
    vetements,
    actions = {}
) {

    contenu.innerHTML = "";

    if (vetements.length === 0) {

        contenu.innerHTML = `

            <div class="dressing-empty">

                <svg class="menu-icon" aria-hidden="true">
                    <use href="#icon-dressing"/>
                </svg>

                <p>Aucun vêtement pour le moment.</p>

            </div>

        `;

        return;

    }

    const grille = document.createElement("div");

    grille.className = "vetements-grid";

    contenu.appendChild(grille);

    const visuels = new Map();


    // Créer les cartes

    vetements.forEach(vetement => {

        const carte = document.createElement("article");

        carte.className = "vetement-card";

        carte.dataset.id = vetement.id;


        const visuel = document.createElement("div");

        visuel.className = "vetement-visuel";

        visuel.innerHTML = `

            <svg class="menu-icon" aria-hidden="true">
                <use href="#icon-dressing"/>
            </svg>

        `;

        carte.appendChild(visuel);


        if (vetement.photo_path) {

            visuels.set(vetement.photo_path, visuel);

        }


        const details = document.createElement("div");

        details.className = "vetement-details";


        const titre = document.createElement("h3");

        titre.textContent = vetement.type;
        if (vetement.univers === "hiver" &&
            vetement.toutes_saisons) {

            const soleil = document.createElement("span");

            soleil.className = "vetement-soleil";

            soleil.textContent = "☀️";

            soleil.title = "Peut aussi être porté en été";

            soleil.setAttribute(
                "aria-label",
                "Toutes saisons"
            );

            titre.appendChild(soleil);

        }
        details.appendChild(titre);


        const ligneCouleur = document.createElement("div");

        ligneCouleur.className = "vetement-couleur";


        const pastille = document.createElement("span");

        pastille.className = "pastille-couleur-carte";


        const couleur = couleurs.find(
            c => c.nom === vetement.couleur
        );

        pastille.style.background =
            couleur?.hex || "#CCCCCC";

        ligneCouleur.appendChild(pastille);

        ligneCouleur.append(vetement.couleur);

        details.appendChild(ligneCouleur);


        if (vetement.couleur_secondaire) {

            const secondaire = document.createElement("p");

            secondaire.className = "vetement-secondaire";

            secondaire.textContent =
                vetement.couleur_secondaire;

            details.appendChild(secondaire);

        }


        if (vetement.description) {

            const description = document.createElement("p");

            description.className = "vetement-description";

            description.textContent =
                vetement.description;

            details.appendChild(description);

        }

        // Styles vestimentaires

        if (vetement.univers !== "sport" &&
            vetement.styles?.length) {

            const nomsStyles = {

                decontracte: "Décontracté",

                chic: "Chic",

                habille: "Habillé",

                sportwear: "Sportwear"

            };

            const styles = document.createElement("p");

            styles.className = "vetement-styles";

            styles.textContent = vetement.styles

                .map(style => nomsStyles[style])

                .filter(Boolean)

                .join(" · ");

            details.appendChild(styles);

        }
        
        // Dernière utilisation du vêtement

        const dernierePortee = document.createElement("p");

        dernierePortee.className = "vetement-derniere-portee";

        dernierePortee.hidden = true;

        details.appendChild(dernierePortee);
                carte.appendChild(details);

        const boutons = document.createElement("div");

        boutons.className = "vetement-actions";


        // Bouton Modifier

        const modifier = document.createElement("button");

        modifier.type = "button";

        modifier.className = "modifier-vetement";

        modifier.textContent = "Modifier";

        modifier.addEventListener("click", () => {

            actions.onEdit?.(vetement);

        });

        boutons.appendChild(modifier);


        // Bouton Supprimer

        const supprimer = document.createElement("button");

        supprimer.type = "button";

        supprimer.className = "supprimer-vetement";

        supprimer.textContent = "Supprimer";

        supprimer.addEventListener("click", async () => {

            if (!actions.onDelete) return;

            const confirmation = confirm(
                "Supprimer définitivement ce vêtement ?"
            );

            if (!confirmation) return;

            supprimer.disabled = true;

            modifier.disabled = true;
                        dupliquer.disabled = true;

            try {

                await actions.onDelete(vetement);

            } catch (error) {

                console.error(error);

                alert("Impossible de supprimer ce vêtement.");

                supprimer.disabled = false;

                modifier.disabled = false;
                                dupliquer.disabled = false;

            }

        });

                boutons.appendChild(supprimer);


        // Bouton Dupliquer

        const dupliquer = document.createElement("button");

        dupliquer.type = "button";

        dupliquer.className = "dupliquer-vetement";

        dupliquer.textContent = "Dupliquer";

        dupliquer.addEventListener("click", () => {

            actions.onDuplicate?.(vetement);

        });

        if (actions.onDuplicate) {

            boutons.appendChild(dupliquer);

        }

        carte.appendChild(boutons);

        grille.appendChild(carte);

    });

    // Charger les dernières utilisations

    afficherDernieresUtilisations(grille, vetements);
    
    // Charger les photos privées

    try {

        const photos = await chargerPhotos(vetements);

        if (!contenu.isConnected) return;

        visuels.forEach((visuel, chemin) => {

            if (!photos[chemin]) return;

            const image = document.createElement("img");

            image.loading = "lazy";

            image.decoding = "async";

            image.alt = "Photo du vêtement";

            image.addEventListener("error", () => {

                image.remove();

            });

            visuel.appendChild(image);

            image.src = photos[chemin];

        });

    } catch (error) {

        console.error(error);

        const message = document.createElement("p");

        message.textContent =
            "Certaines photos sont indisponibles.";

        contenu.appendChild(message);

    }

}
