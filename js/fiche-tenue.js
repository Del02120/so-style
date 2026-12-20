function moisActuel() {

    const date = new Date();

    return `${date.getFullYear()}-${String(
        date.getMonth() + 1
    ).padStart(2, "0")}`;

}


export function creerFicheTenue(
    container,
    onCancel,
    tenueExistante = null
) {

    container.innerHTML = `

        <button class="back-button"
                id="annuler-tenue">

            ← Mes tenues

        </button>

        <div class="dressing-header">

            <h2>
                ${tenueExistante
                    ? "Modifier ma tenue"
                    : "Créer ma tenue"}
            </h2>

        </div>

        <form id="fiche-tenue"
              class="fiche-vetement fiche-tenue">

            <label for="tenue-utilisation">
                Pour quelle occasion ?
            </label>

            <select id="tenue-utilisation" required>

                <option value="youtube">YouTube</option>

                <option value="coaching">Coaching</option>

                <option value="reseaux">
                    Réseaux sociaux
                </option>

            </select>

            <label for="tenue-activite">
                Activité
            </label>

            <input id="tenue-activite"
                   type="text"
                   list="activites-sport"
                   placeholder="Ex. Marche active"
                   maxlength="100"
                   required>

            <datalist id="activites-sport">

                <option value="Marche active">
                <option value="Step">
                <option value="LIA">
                <option value="Aérobic">
                <option value="Cardio">
                <option value="Cardio / Renfo">
                <option value="Renforcement">
                <option value="Pilates">
                <option value="Yoga">
                <option value="Stretching">
                <option value="Mobilité">
                <option value="Cardio Boxing">
                <option value="Barre Fitness">
                <option value="Coaching">

            </datalist>

            <div class="tenue-champ" id="champ-mois">

                <label for="tenue-mois">
                    Mois de publication
                </label>

                <input id="tenue-mois"
                       type="month">

            </div>

            <div class="tenue-champ"
                 id="champ-publication">

                <label for="tenue-publication"
                       id="label-publication">

                    Date de publication (facultatif)

                </label>

                <input id="tenue-publication"
                       type="date">

            </div>

            <div class="tenue-champ">

                <label for="tenue-date-port"
                       id="label-date-port">

                    Date de tournage (facultatif)

                </label>

                <input id="tenue-date-port"
                       type="date">

            </div>

            <div id="selection-tenue"></div>

            <button type="submit"
                    class="save-vetement">

                Enregistrer la tenue

            </button>

            <p id="message-tenue"
               role="status"></p>

        </form>

    `;

    const form = container.querySelector(
        "#fiche-tenue"
    );

    const utilisation = form.querySelector(
        "#tenue-utilisation"
    );

    const activite = form.querySelector(
        "#tenue-activite"
    );

    const mois = form.querySelector(
        "#tenue-mois"
    );

    const publication = form.querySelector(
        "#tenue-publication"
    );

    const datePort = form.querySelector(
        "#tenue-date-port"
    );


    // Préremplir les champs

    utilisation.value =
        tenueExistante?.utilisation || "youtube";

    activite.value =
        tenueExistante?.activite || "";

    mois.value =
        tenueExistante?.mois_reference?.slice(0, 7)
        || moisActuel();

    publication.value =
        tenueExistante?.date_publication || "";

    datePort.value =
        tenueExistante?.date_port_prevue || "";


    // Adapter les dates à l'utilisation

    function adapterChamps() {

        const youtube =
            utilisation.value === "youtube";

        const coaching =
            utilisation.value === "coaching";

        form.querySelector("#champ-mois").hidden =
            !youtube;

        form.querySelector("#champ-publication").hidden =
            coaching;

        mois.required = youtube;

        publication.required =
            utilisation.value === "reseaux";

        datePort.required = coaching;

        form.querySelector("#label-publication")
            .textContent = youtube

                ? "Date de publication (facultatif)"

                : "Date de publication";

        form.querySelector("#label-date-port")
            .textContent = coaching

                ? "Date du coaching"

                : "Date de tournage (facultatif)";

    }

    utilisation.addEventListener(
        "change",
        adapterChamps
    );


    // Garder le mois YouTube cohérent

    publication.addEventListener("change", () => {

        if (utilisation.value === "youtube" &&
            publication.value) {

            mois.value =
                publication.value.slice(0, 7);

        }

    });

    mois.addEventListener("change", () => {

        if (publication.value &&
            publication.value.slice(0, 7) !== mois.value) {

            publication.value = "";

        }

    });

    adapterChamps();


    // Récupérer les informations de la fiche

    function lireInfos() {

        if (!form.reportValidity()) return null;

        if (!activite.value.trim()) {

            activite.focus();

            return null;

        }

        let moisReference;

        if (utilisation.value === "youtube") {

            moisReference = mois.value + "-01";

        } else if (utilisation.value === "coaching") {

            moisReference =
                datePort.value.slice(0, 7) + "-01";

        } else {

            moisReference =
                publication.value.slice(0, 7) + "-01";

        }

        return {

            utilisation: utilisation.value,

            activite: activite.value.trim(),

            mois_reference: moisReference,

            date_publication:
                utilisation.value === "coaching"

                    ? null

                    : publication.value || null,

            date_port_prevue:
                datePort.value || null

        };

    }

    container.querySelector("#annuler-tenue")
        .addEventListener("click", onCancel);

    form.addEventListener("submit", event => {

        event.preventDefault();

    });

    return {

        form,

        lireInfos,

        zoneSelection: form.querySelector(
            "#selection-tenue"
        ),

        message: form.querySelector(
            "#message-tenue"
        )

    };

}
