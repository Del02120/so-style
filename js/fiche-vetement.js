import { couleurs } from "./couleurs.js";

export function renderFicheVetement(
    container,
    categories,
    categorieId,
    onCancel,
    onSave
) {

    container.innerHTML = `

        <button class="back-button" 
                id="annuler-fiche">
            ← Retour
        </button>

        <div class="dressing-header">
            <h2>Ajouter un vêtement</h2>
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
                        ${categorie.id === categorieId
                            ? "selected" : ""}>

                        ${categorie.nom}

                    </option>

                `).join("")}

            </select>

            <label for="vetement-type">
                Coupe / Type
            </label>

            <input id="vetement-type"
                   type="text"
                   placeholder="Ex. Cintré aux chevilles"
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
                      placeholder="Ex. Taille haute, poches latérales"></textarea>

            <label for="vetement-photo">
                Photo (facultatif)
            </label>

            <input id="vetement-photo"
                   type="file"
                   accept="image/*">

            <button type="submit"
                    class="save-vetement">

                Enregistrer

            </button>

        </form>

    `;

    container.querySelector("#annuler-fiche")
        .addEventListener("click", onCancel);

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

                photo: container.querySelector(
                    "#vetement-photo"
                ).files[0] || null

            };

            onSave(vetement);

        });

}
