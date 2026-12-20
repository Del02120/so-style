import { chargerPhotos } from "./gestion-vetements.js?v=2";

import { couleurs } from "./couleurs.js";


// Agrandir une photo

async function ouvrirZoom(vetement) {

    const dialogue = document.createElement("dialog");

    dialogue.className = "tenue-zoom";

    dialogue.setAttribute(
        "aria-label",
        "Photo du vêtement"
    );

    const fermer = document.createElement("button");

    fermer.type = "button";

    fermer.className = "tenue-zoom-fermer";

    fermer.textContent = "✕";

    fermer.setAttribute(
        "aria-label",
        "Fermer la photo"
    );

    dialogue.appendChild(fermer);

    const image = document.createElement("img");

    image.alt =
        vetement.type + " " + vetement.couleur;

    dialogue.appendChild(image);

    const legende = document.createElement("p");

    legende.textContent = image.alt;

    dialogue.appendChild(legende);

    document.body.appendChild(dialogue);

    fermer.addEventListener("click", () => {

        dialogue.close();

    });

    dialogue.addEventListener("click", event => {

        if (event.target === dialogue) {

            dialogue.close();

        }

    });

    dialogue.addEventListener("close", () => {

        dialogue.remove();

    });

    dialogue.showModal();

    try {

        const photos = await chargerPhotos([
            vetement
        ]);

        if (!dialogue.isConnected) return;

        if (photos[vetement.photo_path]) {

            image.src = photos[vetement.photo_path];

        } else {

            legende.textContent =
                "Photo indisponible.";

        }

    } catch (error) {

        legende.textContent =
            "Impossible de charger la photo.";

        console.error(error);

    }

}


// Créer une miniature

export function creerMiniatureVetement(vetement) {

    const bouton = document.createElement("button");

    bouton.type = "button";

    bouton.className = "tenue-miniature";

    bouton.title =
        vetement.type + " — " + vetement.couleur;

    bouton.setAttribute(
        "aria-label",
        "Agrandir : " + bouton.title
    );

    const couleur = couleurs.find(
        c => c.nom === vetement.couleur
    );

    bouton.style.background =
        couleur?.hex || "#E8DACE";

    if (vetement.photo_path) {

        bouton.addEventListener("click", () => {

            ouvrirZoom(vetement);

        });

    } else {

        bouton.disabled = true;

    }

    return {

        vetement,

        bouton

    };

}


// Charger les petites photos

export async function chargerMiniatures(miniatures) {

    if (!miniatures.length) return;

    try {

        const photos = await chargerPhotos(

            miniatures.map(m => m.vetement)

        );

        miniatures.forEach(miniature => {

            if (!miniature.bouton.isConnected) return;

            const chemin =
                miniature.vetement.photo_path;

            if (!chemin || !photos[chemin]) return;

            const image = document.createElement("img");

            image.loading = "lazy";

            image.decoding = "async";

            image.alt =
                miniature.vetement.type + " " +
                miniature.vetement.couleur;

            image.addEventListener("error", () => {

                image.remove();

            });

            miniature.bouton.appendChild(image);

            image.src = photos[chemin];

        });

    } catch (error) {

        console.warn(
            "Certaines miniatures sont indisponibles.",
            error
        );

    }

}
