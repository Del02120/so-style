import { creerFicheTenue } from "./fiche-tenue.js";

import { creerSelectionTenue } from "./selection-tenue.js?v=3";

import { creerInspiration } from "./inspiration-tenue.js?v=2";

import { chargerVetements } from "./gestion-vetements.js?v=2";

import {
    enregistrerTenue,
    modifierTenue,
    chargerAssociationsReservees,
    cleAssociation
} from "./gestion-tenues.js?v=3";


export async function afficherFormulaireTenue(

    container,

    onCancel,

        onSave,

    tenueExistante = null,

    moisInitial = null

) {

    const fiche = creerFicheTenue(
        container,
        onCancel,
        tenueExistante
    );

    const bouton = fiche.form.querySelector(
        'button[type="submit"]'
    );
    if (!tenueExistante && moisInitial) {

        fiche.form.querySelector("#tenue-mois")
            .value = moisInitial.slice(0, 7);

    }
    const retour = container.querySelector(
        "#annuler-tenue"
    );

    bouton.disabled = true;

    fiche.zoneSelection.textContent =
        "Chargement du dressing...";

    let vetements;

    try {

        vetements = await chargerVetements();

    } catch (error) {

        fiche.message.textContent =
            "Impossible de charger le dressing.";

        console.error(error);

        return;

    }

    if (!fiche.form.isConnected) return;


    // Sélection manuelle

    const selection = creerSelectionTenue(

        fiche.zoneSelection,

        vetements,

        tenueExistante

    );


    // Proposition automatique

    const zoneInspiration =
        document.createElement("section");

    fiche.zoneSelection.before(zoneInspiration);

    creerInspiration(

        zoneInspiration,

        vetements,

        fiche.lireInfos,

        selection.appliquerProposition,

        tenueExistante?.id || null

    );

    bouton.disabled = false;


    // Enregistrer la tenue

    fiche.form.addEventListener("submit", async event => {

        event.preventDefault();

        if (bouton.disabled) return;

        fiche.message.textContent = "";

        const infos = fiche.lireInfos();

        if (!infos) return;

        const { haut, bas } =
            selection.lireSelection();

        if (!bas) {

            fiche.message.textContent =
                "Sélectionne un bas.";

            return;

        }

        if (!haut &&
            bas.categorie !== "combi-leggings") {

            fiche.message.textContent =
                "Sélectionne également un haut.";

            return;

        }

        const tenue = {

            ...infos,

            haut_id: haut?.id || null,

            bas_id: bas.id

        };

        const controles = [

            ...fiche.form.querySelectorAll(
                "button, input, select"
            ),

            retour

        ];

        const etats = controles.map(
            controle => controle.disabled
        );

        controles.forEach(
            controle => controle.disabled = true
        );

        bouton.textContent = "Enregistrement...";

        try {

            // Vérifier les répétitions

            const associations =
                await chargerAssociationsReservees(

                    tenue.mois_reference,

                    tenue.utilisation,

                    tenueExistante?.id || null

                );

            const cle = cleAssociation(

                tenue.haut_id,

                tenue.bas_id

            );

            if (associations.has(cle)) {

                fiche.message.textContent =
                    "Cette tenue est déjà prévue ou portée ce mois-ci ou le mois précédent.";

                const confirmation = confirm(

                    "Cette association a déjà été programmée ou portée pendant cette période. Souhaites-tu quand même l'enregistrer ?"

                );

                if (!confirmation) return;

            }


            // Enregistrement dans Supabase

            let enregistre;

            if (tenueExistante) {

                enregistre = await modifierTenue(
                    tenueExistante.id,
                    tenue
                );

            } else {

                enregistre = await enregistrerTenue(
                    tenue
                );

            }

            if (fiche.form.isConnected) {

                onSave(enregistre);

            }

        } catch (error) {

            console.error(error);

            fiche.message.textContent =
                "Impossible d'enregistrer la tenue.";

        } finally {

            controles.forEach((controle, index) => {

                controle.disabled = etats[index];

            });

            bouton.textContent =
                "Enregistrer la tenue";

        }

    });

}
