import {
    creerVisuelVetement,
    chargerVisuels
} from "./visuels-tenues.js?v=1";


const utilisations = {

    youtube: "YouTube",

    coaching: "Coaching",

    reseaux: "Réseaux sociaux"

};


// Afficher une date en français

export function formaterDate(date) {

    if (!date) return "";

    return new Date(
        `${date}T12:00:00`
    ).toLocaleDateString("fr-FR", {

        day: "numeric",

        month: "long"

    });

}


// Afficher les cartes des tenues

export function afficherCartesTenues(

    contenu,

    tenues,

    vetements,

    actions = {}

) {

    contenu.innerHTML = "";

    if (!tenues.length) {

        contenu.textContent =
            "Aucune tenue enregistrée pour ce mois.";

        return;

    }

    const grille = document.createElement("div");

    grille.className = "tenues-grid";

    contenu.appendChild(grille);

    const visuels = [];


    tenues.forEach(tenue => {

        const carte = document.createElement("article");

        carte.className = "tenue-card";


        // En-tête

        const etiquette = document.createElement("span");

        etiquette.className =
            "tenue-etiquette " + tenue.utilisation;

        etiquette.textContent =
            utilisations[tenue.utilisation] || "";

        carte.appendChild(etiquette);

        const titre = document.createElement("h3");

        titre.textContent = tenue.activite;

        carte.appendChild(titre);


        // Dates

        const dates = document.createElement("div");

        dates.className = "tenue-dates";

        function ajouterDate(label, date) {

            if (!date) return;

            const texte = document.createElement("p");

            texte.textContent =
                label + " : " + formaterDate(date);

            dates.appendChild(texte);

        }

        ajouterDate(
            tenue.utilisation === "coaching"
                ? "Coaching"
                : "Tournage",
            tenue.date_port_prevue
        );

        ajouterDate(
            "Publication",
            tenue.date_publication
        );

        ajouterDate(
            "Portée le",
            tenue.date_portee
        );

        carte.appendChild(dates);


        // Vêtements associés

        const association =
            document.createElement("div");

        association.className = "tenue-association";

        [tenue.haut_id, tenue.bas_id]

            .filter(Boolean)

            .forEach(id => {

                const vetement = vetements.get(id);

                if (!vetement) return;

                const visuel =
                    creerVisuelVetement(vetement);

                association.appendChild(visuel.carte);

                visuels.push(visuel);

            });

        carte.appendChild(association);


        // Boutons d'action

        const boutons = document.createElement("div");

        boutons.className = "vetement-actions";

        const modifier = document.createElement("button");

        modifier.type = "button";

        modifier.className = "modifier-vetement";

        modifier.textContent = "Modifier";

        modifier.addEventListener("click", () => {

            actions.onEdit?.(tenue);

        });

        if (actions.onEdit) {

            boutons.appendChild(modifier);

        }


        const supprimer = document.createElement("button");

        supprimer.type = "button";

        supprimer.className = "supprimer-vetement";

        supprimer.textContent = "Supprimer";

        supprimer.addEventListener("click", async () => {

            if (!confirm(

                "Supprimer cette tenue ? Les vêtements resteront dans ton dressing."

            )) return;

            supprimer.disabled = true;

            modifier.disabled = true;

            try {

                await actions.onDelete?.(tenue);

            } catch (error) {

                console.error(error);

                alert("Impossible de supprimer la tenue.");

                supprimer.disabled = false;

                modifier.disabled = false;

            }

        });

        if (actions.onDelete) {

            boutons.appendChild(supprimer);

        }

        carte.appendChild(boutons);

        grille.appendChild(carte);

    });

    chargerVisuels(visuels);

}
