import { supabase } from "./supabase.js";


// Charger l'aperçu de la clôture

export async function chargerApercuCloture(annee, periode) {

    const { data, error } = await supabase.rpc(
        "sostyle_apercu_cloture",
        {
            p_annee: Number(annee),
            p_periode: periode
        }
    );

    if (error) throw error;

    return data;

}


// Préparer le contenu de la sauvegarde

export function creerSauvegarde(annee, periode, apercu) {

    return JSON.stringify({

        application: "SoStyle",

        version: 1,

        univers: "sport",

        date_sauvegarde: new Date().toISOString(),

        annee: Number(annee),

        periode: periode,

        mois_conserve: apercu.mois_conserve,

        nombre_tenues: apercu.tenues.length,

        tenues: apercu.tenues

    }, null, 2);

}


// Télécharger la sauvegarde

export function telechargerSauvegarde(texte, annee, periode) {

    const fichier = new Blob(
        [texte],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(fichier);

    const lien = document.createElement("a");

    lien.href = url;

    lien.download =
        `SoStyle-Sauvegarde-${annee}-${periode}.json`;

    document.body.appendChild(lien);

    lien.click();

    lien.remove();

    setTimeout(() => {

        URL.revokeObjectURL(url);

    }, 60000);

}


// Vérifier le fichier de sauvegarde

export async function verifierSauvegarde(fichier, original) {

    const contenu = await fichier.text();

    return contenu === original;

}


// Exécuter la clôture

export async function executerCloture(annee, periode, tenues) {

    const { data, error } = await supabase.rpc(
        "sostyle_cloturer",
        {
            p_annee: Number(annee),
            p_periode: periode,
            p_tenues: tenues
        }
    );

    if (error) throw error;

    return data;

}
