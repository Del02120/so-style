import { supabase } from "./supabase.js";

const TABLE = "sostyle_tenues";


// Identifier une association de vêtements

export function cleAssociation(hautId, basId) {

    return `${hautId || "sans-haut"}:${basId}`;

}


// Calculer le mois précédent

function moisPrecedent(mois) {

    const date = new Date(`${mois}T00:00:00Z`);

    date.setUTCMonth(date.getUTCMonth() - 1);

    return date.toISOString().slice(0, 10);

}


// Charger les tenues d'un mois

export async function chargerTenues(mois) {

    const { data, error } = await supabase
        .from(TABLE)
        .select("*")
        .eq("univers", "sport")
        .eq("mois_reference", mois)
        .order("created_at", {
            ascending: false
        });

    if (error) throw error;

    return data || [];

}


// Retrouver les associations déjà portées ou programmées

export async function chargerAssociationsReservees(
    mois,
    utilisation,
    idExclu = null
) {

    if (utilisation === "reseaux") {

        return new Set();

    }

    let requete = supabase
        .from(TABLE)
        .select("id, haut_id, bas_id")
        .eq("univers", "sport")
        .eq("utilisation", utilisation)
        .in("mois_reference", [
            mois,
            moisPrecedent(mois)
        ]);

    if (idExclu) {

        requete = requete.neq("id", idExclu);

    }

    const { data, error } = await requete;

    if (error) throw error;

    return new Set(

        (data || []).map(tenue =>

            cleAssociation(
                tenue.haut_id,
                tenue.bas_id
            )

        )

    );

}


// Préparer les données d'une tenue

function preparerTenue(tenue) {

    return {

        univers: "sport",

        utilisation: tenue.utilisation,

        activite: tenue.activite.trim(),

        mois_reference: tenue.mois_reference,

        date_publication:
            tenue.date_publication || null,

        date_port_prevue:
            tenue.date_port_prevue || null,

        haut_id: tenue.haut_id || null,

        bas_id: tenue.bas_id

    };

}


// Enregistrer une tenue

export async function enregistrerTenue(tenue) {

    const { data, error } = await supabase
        .from(TABLE)
        .insert(preparerTenue(tenue))
        .select()
        .single();

    if (error) throw error;

    return data;

}


// Modifier une tenue

export async function modifierTenue(id, tenue) {

    const { data, error } = await supabase
        .from(TABLE)
        .update(preparerTenue(tenue))
        .eq("id", id)
        .select()
        .single();

    if (error) throw error;

    return data;

}


// Supprimer une tenue

export async function supprimerTenue(id) {

    const { error } = await supabase
        .from(TABLE)
        .delete()
        .eq("id", id);

    if (error) throw error;

}


// Confirmer qu'une tenue a été portée

export async function validerTenuePortee(id, date) {

    const { data, error } = await supabase
        .from(TABLE)
        .update({
            date_portee: date
        })
        .eq("id", id)
        .select()
        .single();

    if (error) throw error;

    return data;

}
// Charger uniquement les vêtements associés aux tenues

export async function chargerVetementsAssocies(tenues) {

    const ids = [...new Set(

        tenues.flatMap(tenue => [

            tenue.haut_id,

            tenue.bas_id

        ]).filter(Boolean)

    )];

    const vetements = [];

    for (let i = 0; i < ids.length; i += 100) {

        const lot = ids.slice(i, i + 100);

        const { data, error } = await supabase
            .from("sostyle_vetements")
            .select(
                "id, categorie, type, couleur, couleur_secondaire, photo_path"
            )
            .eq("univers", "sport")
            .in("id", lot);

        if (error) throw error;

        vetements.push(...(data || []));

    }

    return new Map(

        vetements.map(vetement => [

            vetement.id,

            vetement

        ])

    );

}
// Déterminer la date d'affichage dans le planning

export function datePlanning(tenue) {

    return tenue.date_port_prevue;

}


// Charger le planning d'un mois

export async function chargerPlanning(mois) {

    const dateFin = new Date(
        `${mois}T00:00:00Z`
    );

    dateFin.setUTCMonth(
        dateFin.getUTCMonth() + 1
    );

    const fin = dateFin.toISOString().slice(0, 10);

    const conditions = [

        `and(date_port_prevue.gte.${mois},date_port_prevue.lt.${fin})`,

        `and(mois_reference.eq.${mois},date_port_prevue.is.null)`

    ].join(",");

    const { data, error } = await supabase
        .from(TABLE)
        .select("*")
        .eq("univers", "sport")
        .or(conditions);

    if (error) throw error;

    return (data || []).sort((a, b) => {

        const dateA = datePlanning(a) || "9999-12-31";

        const dateB = datePlanning(b) || "9999-12-31";

        return dateA.localeCompare(dateB)

            || a.activite.localeCompare(
                b.activite,
                "fr"
            )

            || a.id.localeCompare(b.id);

    });

}


// Charger le planning d'un mois

export async function chargerPlanning(mois) {

    const dateFin = new Date(
        `${mois}T00:00:00Z`
    );

    dateFin.setUTCMonth(
        dateFin.getUTCMonth() + 1
    );

    const fin = dateFin.toISOString().slice(0, 10);


    // Récupérer uniquement les tenues concernées

    const conditions = [

    `and(date_port_prevue.gte.${mois},date_port_prevue.lt.${fin})`,

    `and(mois_reference.eq.${mois},date_port_prevue.is.null)`

].join(",");

    const { data, error } = await supabase
        .from(TABLE)
        .select("*")
        .eq("univers", "sport")
        .or(conditions);

    if (error) throw error;


    // Classer automatiquement les tenues

    return (data || []).sort((a, b) => {

        const dateA = datePlanning(a) || "9999-12-31";

        const dateB = datePlanning(b) || "9999-12-31";

        return dateA.localeCompare(dateB)

            || a.activite.localeCompare(
                b.activite,
                "fr"
            )

            || a.id.localeCompare(b.id);

    });

}
