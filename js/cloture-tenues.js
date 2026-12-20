import {
    chargerApercuCloture,
    creerSauvegarde,
    telechargerSauvegarde,
    verifierSauvegarde,
    executerCloture
} from "./gestion-cloture.js?v=1";


export function ouvrirClotureTenues(onCloture) {

    if (document.getElementById("dialog-cloture")) return;

    const dialog = document.createElement("dialog");

    dialog.id = "dialog-cloture";
    dialog.className = "cloture-dialog";

    dialog.innerHTML = `

        <div class="cloture-contenu">

            <h2>Sauvegarde et clôture</h2>

            <label>
                Année
                <input type="number" id="cloture-annee"
                       min="2000" step="1" required>
            </label>

            <label>
                Période

                <select id="cloture-periode">
                    <option value="semestre1">1er semestre</option>
                    <option value="semestre2">2e semestre</option>
                    <option value="annee" selected>Année complète</option>
                </select>
            </label>

            <button type="button" id="cloture-apercu">
                Afficher le récapitulatif
            </button>

            <p id="cloture-resume" aria-live="polite"></p>

            <details id="cloture-details" hidden>

                <summary>Voir les tenues concernées</summary>

                <ul id="cloture-liste"></ul>

            </details>

            <button type="button" id="cloture-sauvegarde" disabled>
                Télécharger la sauvegarde
            </button>

            <div id="cloture-verification" hidden>

                <label>
                    Sélectionner la sauvegarde téléchargée

                    <input type="file" id="cloture-fichier"
                           accept=".json,application/json">
                </label>

            </div>

            <p id="cloture-message" aria-live="polite"></p>

            <div class="cloture-actions">

                <button type="button" id="cloture-fermer">
                    Fermer
                </button>

                <button type="button" id="cloture-confirmer" disabled>
                    Clôturer définitivement
                </button>

            </div>

        </div>

    `;

    document.body.appendChild(dialog);

    const element = id => dialog.querySelector("#" + id);

    const annee = element("cloture-annee");
    const periode = element("cloture-periode");
    const boutonApercu = element("cloture-apercu");
    const boutonSauvegarde = element("cloture-sauvegarde");
    const boutonCloture = element("cloture-confirmer");
    const boutonFermer = element("cloture-fermer");
    const fichier = element("cloture-fichier");
    const verification = element("cloture-verification");
    const resume = element("cloture-resume");
    const details = element("cloture-details");
    const liste = element("cloture-liste");
    const message = element("cloture-message");

    const anneeActuelle = new Date().getFullYear();

    annee.max = anneeActuelle;
    annee.value = anneeActuelle - 1;

    let apercu = null;
    let sauvegarde = null;
    let verifie = false;
    let occupe = false;


    function actualiserBoutons() {

        const possible = Boolean(
            apercu?.cloturable && apercu.tenues.length
        );

        boutonApercu.disabled = occupe;
        annee.disabled = occupe;
        periode.disabled = occupe;
        boutonFermer.disabled = occupe;

        boutonSauvegarde.disabled = occupe || !possible;

        boutonCloture.disabled =
            occupe || !possible || !verifie;

        fichier.disabled = occupe || !sauvegarde;

        verification.hidden = !sauvegarde;

    }


    function reinitialiser() {

        apercu = null;
        sauvegarde = null;
        verifie = false;

        fichier.value = "";
        resume.textContent = "";
        message.textContent = "";

        liste.replaceChildren();
        details.hidden = true;

        actualiserBoutons();

    }


    annee.addEventListener("input", reinitialiser);
    periode.addEventListener("change", reinitialiser);


    // Afficher le récapitulatif

    boutonApercu.addEventListener("click", async () => {

        reinitialiser();

        if (!annee.reportValidity()) return;

        occupe = true;
        actualiserBoutons();

        message.textContent = "Chargement...";

        try {

            apercu = await chargerApercuCloture(
                annee.value,
                periode.value
            );

            const nombre = apercu.tenues.length;

            const conservees = apercu.total - nombre;

            const moisConserve = new Date(
                apercu.mois_conserve + "T00:00:00Z"
            ).toLocaleDateString("fr-FR", {
                month: "long",
                year: "numeric",
                timeZone: "UTC"
            });

            resume.textContent =
                `${nombre} tenue(s) à supprimer. ` +
                `${conservees} tenue(s) conservée(s). ` +
                `Mois charnière : ${moisConserve}.`;

            apercu.tenues.forEach(tenue => {

                const ligne = document.createElement("li");

                ligne.textContent =
                    `${tenue.activite} — ${tenue.utilisation} — ` +
                    `${tenue.date_portee}`;

                liste.appendChild(ligne);

            });

            details.hidden = nombre === 0;

            if (!apercu.cloturable) {

                message.textContent =
                    "Cette période n'est pas encore terminée.";

            } else if (nombre === 0) {

                message.textContent =
                    "Aucune tenue à clôturer.";

            } else {

                message.textContent =
                    "Télécharge la sauvegarde avant de continuer.";

            }

        } catch (error) {

            console.error(error);

            apercu = null;

            message.textContent =
                "Impossible de charger le récapitulatif.";

        } finally {

            occupe = false;
            actualiserBoutons();

        }

    });


    // Télécharger la sauvegarde

    boutonSauvegarde.addEventListener("click", () => {

        verifie = false;
        fichier.value = "";

        try {

            sauvegarde = creerSauvegarde(
                annee.value,
                periode.value,
                apercu
            );

            telechargerSauvegarde(
                sauvegarde,
                annee.value,
                periode.value
            );

            message.textContent =
                "Sélectionne le fichier téléchargé pour le vérifier.";

        } catch (error) {

            console.error(error);

            sauvegarde = null;

            message.textContent =
                "Impossible de télécharger la sauvegarde.";

        }

        actualiserBoutons();

    });


    // Vérifier la sauvegarde téléchargée

    fichier.addEventListener("change", async () => {

        verifie = false;

        if (!fichier.files.length) {

            actualiserBoutons();
            return;

        }

        occupe = true;
        actualiserBoutons();

        try {

            verifie = await verifierSauvegarde(
                fichier.files[0],
                sauvegarde
            );

            message.textContent = verifie

                ? "Sauvegarde vérifiée."

                : "Ce fichier ne correspond pas à la sauvegarde.";

        } catch (error) {

            console.error(error);

            message.textContent =
                "Impossible de vérifier le fichier.";

        } finally {

            occupe = false;
            actualiserBoutons();

        }

    });


    // Confirmer la clôture définitive

    boutonCloture.addEventListener("click", async () => {

        if (!verifie || !apercu?.cloturable || occupe) return;

        const confirmation = confirm(

            `Supprimer définitivement ${apercu.tenues.length} tenue(s) ?\n\n` +

            "Les vêtements, les photos et les tenues protégées seront conservés."

        );

        if (!confirmation) return;

        occupe = true;
        actualiserBoutons();

        message.textContent = "Clôture en cours...";

        let nombre;

        try {

            nombre = await executerCloture(
                annee.value,
                periode.value,
                apercu.tenues
            );

        } catch (error) {

            console.error(error);

            occupe = false;
            reinitialiser();

            message.textContent =
                "Clôture non confirmée. Actualise le récapitulatif.";

            return;

        }

        occupe = false;

        alert(
            `Clôture terminée : ${nombre} tenue(s) supprimée(s).`
        );

        dialog.close();

        try {

            await onCloture?.();

        } catch (error) {

            console.error(error);

            alert(
                "Clôture terminée. Actualise Mes tenues."
            );

        }

    });


    // Fermer la fenêtre

    boutonFermer.addEventListener("click", () => {

        dialog.close();

    });

    dialog.addEventListener("cancel", event => {

        if (occupe) event.preventDefault();

    });

    dialog.addEventListener("close", () => {

        dialog.remove();

    });

    actualiserBoutons();

    dialog.showModal();

}
