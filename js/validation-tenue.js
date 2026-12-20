// Obtenir la date locale d'aujourd'hui

function dateAujourdhui() {

    const date = new Date();

    return `${date.getFullYear()}-${String(

        date.getMonth() + 1

    ).padStart(2, "0")}-${String(

        date.getDate()

    ).padStart(2, "0")}`;

}


// Demander la date réellement portée

export function demanderValidationTenue(
    tenue,
    onValidate
) {

    const dialogue = document.createElement("dialog");

    dialogue.className = "planning-validation-dialog";

    dialogue.innerHTML = `

        <form class="fiche-vetement">

            <h3>Tenue portée</h3>

            <label for="date-tenue-portee">

                À quelle date as-tu porté cette tenue ?

            </label>

            <input id="date-tenue-portee"
                   type="date"
                   required>

            <button type="submit"
                    class="save-vetement">

                Confirmer

            </button>

            <button type="button"
                    class="back-button"
                    id="annuler-validation">

                Annuler

            </button>

            <p role="status"
               class="message-validation"></p>

        </form>

    `;

    const form = dialogue.querySelector("form");

    const date = dialogue.querySelector(
        "#date-tenue-portee"
    );

    const bouton = form.querySelector(
        'button[type="submit"]'
    );

    const annuler = dialogue.querySelector(
        "#annuler-validation"
    );

    const message = dialogue.querySelector(
        ".message-validation"
    );

    const aujourdhui = dateAujourdhui();

    date.max = aujourdhui;

    date.value =

        tenue.date_portee ||

        (

            tenue.date_port_prevue &&
            tenue.date_port_prevue <= aujourdhui

                ? tenue.date_port_prevue

                : aujourdhui

        );


    // Fermer sans enregistrer

    annuler.addEventListener("click", () => {

        dialogue.close();

    });

    dialogue.addEventListener("cancel", event => {

        if (bouton.disabled) {

            event.preventDefault();

        }

    });

    dialogue.addEventListener("close", () => {

        dialogue.remove();

    });


    // Confirmer la date

    form.addEventListener("submit", async event => {

        event.preventDefault();

        if (bouton.disabled) return;

        if (!form.reportValidity()) return;

        bouton.disabled = true;

        annuler.disabled = true;

        date.disabled = true;

        bouton.textContent = "Validation...";

        try {

            await onValidate(date.value);

            dialogue.close();

        } catch (error) {

            console.error(error);

            message.textContent =
                "Impossible de valider la tenue.";

        } finally {

            bouton.disabled = false;

            annuler.disabled = false;

            date.disabled = false;

            bouton.textContent = "Confirmer";

        }

    });

    document.body.appendChild(dialogue);

    dialogue.showModal();

}
