import { cleAssociation } from "./gestion-tenues.js?v=3";


// Les catégories de hauts

export const categoriesHauts = [

    "debardeurs",
    "manches-courtes",
    "manches-longues",
    "polos"

];


// Les catégories de bas

export const categoriesBas = [

    "joggings",
    "leggings-serres",
    "leggings-evases",
    "corsaires",
    "shorts",
    "combi-leggings"

];


// Regrouper les nuances d'une même couleur

const famillesCouleurs = {

    "Bleu": ["Bleu", "Bleu clair", "Marine"],

    "Rose": ["Rose", "Rose clair"],

    "Violet": ["Violet", "Lilas"],

    "Vert": ["Vert", "Vert clair", "Kaki"],

    "Gris": ["Gris", "Gris clair"],

    "Rouge": ["Rouge", "Bordeaux"]

};


// Vérifier la couleur principale

export function couleurCompatible(vetement, couleur) {

    if (!couleur) return true;

    if (!vetement) return false;

    const nuances =
        famillesCouleurs[couleur] || [couleur];

    return nuances.includes(vetement.couleur);

}


// Vérifier les contraintes de couleurs

function couleursCompatibles(haut, bas, contraintes) {

    const couleur = contraintes.couleur;

    if (!couleur) return true;

    const hautCompatible =
        couleurCompatible(haut, couleur);

    const basCompatible =
        couleurCompatible(bas, couleur);

    switch (contraintes.position) {

        case "haut":

            return hautCompatible;

        case "bas":

            return basCompatible;

        case "deux":

            return hautCompatible && basCompatible;

        default:

            return hautCompatible || basCompatible;

    }

}


// Proposer une tenue

export function proposerTenue(

    vetements,

    contraintes = {},

    associationsReservees = new Set(),

    associationsIgnorees = new Set()

) {

    const hauts = vetements.filter(vetement =>

        categoriesHauts.includes(vetement.categorie)

    );

    const basDisponibles = vetements.filter(vetement =>

        categoriesBas.includes(vetement.categorie)

        && (

            !contraintes.categorieBas ||

            vetement.categorie === contraintes.categorieBas

        )

    );

    let proposition = null;

    let nombre = 0;


    // Examiner les associations possibles

    for (const bas of basDisponibles) {

        const hautsPossibles =
            bas.categorie === "combi-leggings"

                ? [null, ...hauts]

                : hauts;

        for (const haut of hautsPossibles) {

            const cle = cleAssociation(
                haut?.id,
                bas.id
            );

            if (associationsReservees.has(cle)) continue;

            if (associationsIgnorees.has(cle)) continue;

            if (!couleursCompatibles(
                haut,
                bas,
                contraintes
            )) continue;

            nombre++;

            if (Math.random() < 1 / nombre) {

                proposition = {

                    haut: haut,

                    bas: bas,

                    cle: cle

                };

            }

        }

    }

    return proposition;

}
