import { couleurs } from "./couleurs.js";

export function renderFicheVetement(
    container,
    categories,
    categorieId,
    onCancel,
        onSave,
    vetementExistant = null,
    options = {}
) {

    const univers = options.univers || "sport";

    const civil = univers !== "sport";

    const styles = [

        { id: "decontracte", nom: "Décontracté" },

        { id: "chic", nom: "Chic" },

        { id: "habille", nom: "Habillé" },

        { id: "sportwear", nom: "Sportwear" }

    ];
    
    const duplication = Boolean(options.duplication);

    const modification =
        Boolean(vetementExistant) && !duplication;

    if (duplication && vetementExistant) {

        vetementExistant = {

            ...vetementExistant,

            couleur: "",

            couleur_secondaire: "",

            photo_path: null

        };

    }

    const categorieSelectionnee =
        vetementExistant?.categorie || categorieId;

    container.innerHTML = `

        <button class="back-button"
                id="annuler-fiche">

            ← Retour

        </button>

        <div class="dressing-header">

            <h2>
                ${duplication
    ? "Ajouter une autre couleur"
    : modification
        ? "Modifier un vêtement"
        : "Ajouter un vêtement"}
            </h2>

        </div>

        <form id="fiche-vetement"
              class="fiche-vetement">

            <label for="vetement-categorie">
                Catégorie
            </label>

            <select id="vetement-categorie" required>

                <option value="">
                    Choisir une catégorie
                </option>

                ${categories.map(categorie => `

                    <option value="${categorie.id}"
                        ${categorie.id === categorieSelectionnee
                            ? "selected" : ""}>

                        ${categorie.nom}

                    </option>

                `).join("")}

            </select>

           <label for="vetement-type">
    ${civil ? "Type / coupe" : "Coupe / Type"}
</label>

<input id="vetement-type"
       type="text"
       placeholder="${civil
           ? "Ex. Col roulé, coupe large, col V"
           : "Ex. Cintré aux chevilles"}"
       maxlength="100"
       required>

            <fieldset class="couleurs-fieldset">

                <legend>Couleur principale</legend>

                <div class="palette-couleurs">

                    ${couleurs.map(couleur => `

                        <label class="choix-couleur">

                            <input type="radio"
                                   name="couleur"
                                   value="${couleur.nom}"
                                   required>

                            <span class="pastille-couleur"
                                  style="background:${couleur.hex}">
                            </span>

                            <span>${couleur.nom}</span>

                        </label>

                    `).join("")}

                </div>

            </fieldset>

            <label for="vetement-secondaire">
                Couleur secondaire (facultatif)
            </label>

            <input id="vetement-secondaire"
                   type="text"
                   placeholder="Ex. Bande blanche"
                   maxlength="100">

            <label for="vetement-description">
                Description (facultatif)
            </label>

            <textarea id="vetement-description"
                      rows="3"
                      maxlength="500"
                      placeholder="${civil
    ? "Ex. Torsadé, satin, imprimé fleuri"
    : "Ex. Taille haute, poches latérales"}"></textarea>

            ${civil ? `

                <fieldset class="styles-fieldset">

                    <legend>Styles vestimentaires (facultatif)</legend>

                    <div class="styles-options">

                        ${styles.map(style => `

                            <label class="choix-style">

                                <input type="checkbox"
                                       name="style-vetement"
                                       value="${style.id}"
                                    ${vetementExistant?.styles?.includes(style.id)
                                        ? "checked" : ""}>

                                <span>${style.nom}</span>

                            </label>

                        `).join("")}

                    </div>

                </fieldset>

            ` : ""}


            ${univers === "hiver" ? `

                <label class="choix-toutes-saisons">

                    <input type="checkbox"
                           id="vetement-toutes-saisons"
                        ${vetementExistant?.toutes_saisons
                            ? "checked" : ""}>

                    <span>☀️ Peut aussi être porté en été</span>

                </label>

            ` : ""}
            <label for="vetement-photo">

                ${vetementExistant?.photo_path
                    ? "Remplacer la photo"
                    : "Photo (facultatif)"}

            </label>

            <input id="vetement-photo"
                   type="file"
                   accept="image/*">

            ${vetementExistant?.photo_path ? `

                <p class="vetement-description">
                    Sans nouvelle photo,
                    la photo actuelle sera conservée.
                </p>

                <label class="photo-suppression">

                    <input type="checkbox"
                           id="supprimer-photo">

                    Supprimer la photo actuelle

                </label>

            ` : ""}

            <button type="submit"
        class="save-vetement"
        value="simple">

    Enregistrer

</button>

${!modification && options.serie ? `

    <button type="submit"
            class="save-vetement save-serie"
            value="serie">

        Enregistrer et ajouter une autre couleur

    </button>

` : ""}

        </form>

    `;


    // Préremplir les champs lors d'une modification

    if (vetementExistant) {

        container.querySelector("#vetement-type").value =
            vetementExistant.type || "";

        container.querySelector("#vetement-secondaire").value =
            vetementExistant.couleur_secondaire || "";

        container.querySelector("#vetement-description").value =
            vetementExistant.description || "";

        container.querySelectorAll('input[name="couleur"]')
            .forEach(input => {

                input.checked =
                    input.value === vetementExistant.couleur;

            });

    }


    // Gestion de la photo

    const photoInput = container.querySelector(
        "#vetement-photo"
    );

    const suppressionPhoto = container.querySelector(
        "#supprimer-photo"
    );

    if (suppressionPhoto) {

        photoInput.addEventListener("change", () => {

            if (photoInput.files.length) {

                suppressionPhoto.checked = false;

            }

        });

        suppressionPhoto.addEventListener("change", () => {

            if (suppressionPhoto.checked) {

                photoInput.value = "";

            }

        });

    }


    // Annuler

    container.querySelector("#annuler-fiche")
        .addEventListener("click", onCancel);


    // Enregistrer

    container.querySelector("#fiche-vetement")
        .addEventListener("submit", event => {

            event.preventDefault();

            const vetement = {

                categorie: container.querySelector(
                    "#vetement-categorie"
                ).value,

                type: container.querySelector(
                    "#vetement-type"
                ).value.trim(),

                couleur: container.querySelector(
                    'input[name="couleur"]:checked'
                ).value,

                couleurSecondaire: container.querySelector(
                    "#vetement-secondaire"
                ).value.trim(),

                description: container.querySelector(
                    "#vetement-description"
                ).value.trim(),

                photo: photoInput.files[0] || null,

                supprimerPhoto:
                    suppressionPhoto?.checked || false

            };

            if (civil) {

                vetement.styles = Array.from(

                    container.querySelectorAll(
                        'input[name="style-vetement"]:checked'
                    ),

                    input => input.value

                );

            }

            if (univers === "hiver") {

                vetement.toutesSaisons =

                    container.querySelector(
                        "#vetement-toutes-saisons"
                    ).checked;

            }
           onSave(
    vetement,
    event.submitter?.value === "serie"
);

        });

}
