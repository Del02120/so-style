import { supabase } from "./supabase.js";

const COMPTE_AUTORISE =
    "cc85b059-b3e2-4b0e-a51c-a560fbb28a8c";


// Afficher la page de connexion

export function afficherConnexion(app, onConnect) {

    app.innerHTML = `

        <form id="connexion-form"
              class="fiche-vetement">

            <h2>Bienvenue dans So’Style</h2>

            <p>Connecte-toi pour retrouver ton dressing.</p>

            <label for="connexion-email">
                Adresse e-mail
            </label>

            <input id="connexion-email"
                   type="email"
                   autocomplete="username"
                   required>

            <label for="connexion-password">
                Mot de passe
            </label>

            <input id="connexion-password"
                   type="password"
                   autocomplete="current-password"
                   required>

            <button type="submit"
                    class="save-vetement">

                Me connecter

            </button>

            <p id="connexion-message"
               role="status"
               aria-live="polite"></p>

        </form>

    `;

    const form = app.querySelector("#connexion-form");

    const message = app.querySelector("#connexion-message");

    const bouton = form.querySelector("button");

    form.addEventListener("submit", async event => {

        event.preventDefault();

        bouton.disabled = true;

        bouton.textContent = "Connexion...";

        message.textContent = "";

        try {

            const { data, error } =
                await supabase.auth.signInWithPassword({

                    email: app.querySelector(
                        "#connexion-email"
                    ).value.trim(),

                    password: app.querySelector(
                        "#connexion-password"
                    ).value

                });

            if (error) {

                message.textContent =
                    "Identifiants incorrects ou connexion indisponible.";

                return;

            }

            if (data.user?.id !== COMPTE_AUTORISE) {

                await supabase.auth.signOut({
                    scope: "local"
                });

                message.textContent =
                    "Ce compte ne peut pas accéder à So’Style.";

                return;

            }

            onConnect();

        } catch (error) {

            message.textContent =
                "Connexion impossible. Réessaie dans un instant.";

        } finally {

            bouton.disabled = false;

            bouton.textContent = "Me connecter";

        }

    });

}


// Vérifier la connexion mémorisée

export async function initialiserConnexion(app, onConnect) {

    app.innerHTML = `
        <p>Ouverture de So’Style...</p>
    `;

    try {

        const { data, error } =
            await supabase.auth.getSession();

        if (!error &&
            data.session?.user.id === COMPTE_AUTORISE) {

            onConnect();

            return;

        }

    } catch (error) {

        console.error(error);

    }

    afficherConnexion(app, onConnect);

}


// Déconnexion

export async function deconnecter() {

    const { error } = await supabase.auth.signOut({
        scope: "local"
    });

    if (error) throw error;

}
