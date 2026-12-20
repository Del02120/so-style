import { chargerPhotos } from "./gestion-vetements.js?v=2";

import { couleurs } from "./couleurs.js";


// Les noms des catégories

export const nomsCategories = {

    "debardeurs": "Débardeurs",

    "manches-courtes": "Manches courtes",

    "manches-longues": "Manches longues",

    "polos": "Polos",

    "joggings": "Joggings",

    "leggings-serres": "Leggings serrés",

    "leggings-evases": "Leggings évasés",

    "corsaires": "Corsaires",

    "shorts": "Shorts",

    "combi-leggings": "Combi-leggings"

};


// Créer le visuel d'un vêtement

export function creerVisuelVetement(vetement) {

    const carte = document.createElement("div");

    carte.className = "tenue-vetement";


    const photo = document.createElement("div");

    photo.className = "tenue-photo";

    photo.innerHTML = `

        <svg class="menu-icon" aria-hidden="true">
            <use href="#icon-dressing"/>
        </svg>

    `;

    carte.appendChild(photo);


    const details = document.createElement("div");

    details.className = "tenue-details";


    const categorie = document.createElement("p");

    categorie.className = "tenue-categorie";

    categorie.textContent =
        nomsCategories[vetement.categorie] || "";

    details.appendChild(categorie);


    const type = document.createElement("strong");

    type.textContent = vetement.type;

    details.appendChild(type);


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

    carte.appendChild(details);

    return {

        vetement,

        carte,

        photo

    };

}


// Charger uniquement les photos demandées

export async function chargerVisuels(visuels) {

    if (!visuels.length) return;

    try {

        const photos = await chargerPhotos(

            visuels.map(visuel => visuel.vetement)

        );

        visuels.forEach(visuel => {

            if (!visuel.photo.isConnected) return;

            const chemin = visuel.vetement.photo_path;

            if (!chemin || !photos[chemin]) return;

            const image = document.createElement("img");

            image.loading = "lazy";

            image.decoding = "async";

            image.alt =
                visuel.vetement.type + " " +
                visuel.vetement.couleur;

            image.addEventListener("error", () => {

                image.remove();

            });

            visuel.photo.appendChild(image);

            image.src = photos[chemin];

        });

    } catch (error) {

        console.warn(
            "Certaines photos sont indisponibles.",
            error
        );

    }

}
