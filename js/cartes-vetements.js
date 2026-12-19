import { couleurs } from "./couleurs.js";

import { chargerPhotos } from "./gestion-vetements.js";


export async function afficherCartesVetements(
    contenu,
    vetements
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


        carte.appendChild(details);

        grille.appendChild(carte);

    });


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
