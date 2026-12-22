import { chargerVetements } from "./gestion-vetements.js?v=2";

import { afficherCartesVetements } from "./cartes-vetements.js?v=3";


function normaliser(texte) {

    return String(texte || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[-/]/g, " ");

}


export function activerRecherche(
    container,
    categories,
    actions
) {

    const input = container.querySelector(
        ".dressing-search"
    );

    const grille = container.querySelector(
        ".dressing-grid"
    );

    const resultats = container.querySelector(
        ".dressing-search-results"
    );

    const univers = actions.univers || "sport";

    let filtreSaisons = null;

    if (univers === "hiver") {

        const label = document.createElement("label");

        label.className = "filtre-toutes-saisons";

        filtreSaisons = document.createElement("input");

        filtreSaisons.type = "checkbox";

        label.appendChild(filtreSaisons);

        label.append(" ☀️ Toutes saisons");

        input.after(label);

    }
    
    let catalogue = null;

    let minuteur;

    let revision = 0;


    function lancerRecherche() {

        clearTimeout(minuteur);

        const actuelle = ++revision;

        const recherche = normaliser(input.value).trim();

        if (!recherche && !filtreSaisons?.checked) {

            grille.style.display = "";

            resultats.hidden = true;

            resultats.innerHTML = "";

            return;

        }

        grille.style.display = "none";

        resultats.hidden = false;

        resultats.textContent = "Recherche en cours...";

        minuteur = setTimeout(async () => {

            try {

                if (!catalogue) {

                    catalogue = chargerVetements(null, univers)
                        .catch(error => {

                            catalogue = null;

                            throw error;

                        });

                }

                const vetements = await catalogue;

                if (actuelle !== revision ||
                    !container.contains(resultats)) return;

                const mots = recherche.split(/\s+/).filter(Boolean);

                const trouves = vetements.filter(vetement => {
                    if (filtreSaisons?.checked &&
                        !vetement.toutes_saisons) {

                        return false;

                    }
                    
                    const categorie = categories.find(
                        c => c.id === vetement.categorie
                    );

                    const texte = normaliser([

    categorie?.nom,

    vetement.type,

    vetement.couleur,

    vetement.couleur_secondaire,

    vetement.description,

    ...(vetement.styles || []),

    vetement.toutes_saisons
        ? "toutes saisons été soleil"
        : ""

].join(" "));

                    return mots.every(
                        mot => texte.includes(mot)
                    );

                });

                resultats.innerHTML = "";

                const nombre = document.createElement("p");

                nombre.textContent =
                    trouves.length + " vêtement(s) trouvé(s)";

                resultats.appendChild(nombre);

                const zone = document.createElement("div");

                resultats.appendChild(zone);

                if (trouves.length === 0) {

                    zone.textContent =
                        "Aucun vêtement ne correspond à ta recherche.";

                    return;

                }

                await afficherCartesVetements(
                    zone,
                    trouves,
                    {

                        onEdit: actions.onEdit,
onDuplicate: actions.onDuplicate,
                        onDelete: async vetement => {

                            await actions.onDelete(vetement);

                            catalogue = null;

                            if (container.contains(resultats)) {

                                lancerRecherche();

                            }

                        }

                    }
                );

            } catch (error) {

                if (actuelle === revision &&
                    container.contains(resultats)) {

                    resultats.textContent =
                        "Impossible d'effectuer la recherche.";

                }

                console.error(error);

            }

        }, 250);

    }

        input.addEventListener("input", lancerRecherche);

    filtreSaisons?.addEventListener(
        "change",
        lancerRecherche
    );

}
