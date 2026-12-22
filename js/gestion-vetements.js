import { supabase } from "./supabase.js";

import { compresserPhoto } from "./photos.js";

const TABLE = "sostyle_vetements";

const BUCKET = "sostyle-photos";
const cachePhotos = new Map();

let generationCache = 0;

// Vérifier l'univers du vêtement

function verifierUnivers(univers) {

    if (!["sport", "hiver", "ete"].includes(univers)) {

        throw new Error("Univers incorrect.");

    }

}


// Préparer les informations complémentaires

function champsUnivers(vetement, univers) {

    if (univers === "sport") return {};

    const champs = {};

    if (typeof vetement.toutesSaisons === "boolean") {

        champs.toutes_saisons = vetement.toutesSaisons;

    }

    if (Array.isArray(vetement.styles)) {

        champs.styles = [...new Set(

            vetement.styles.filter(style =>

                ["decontracte", "chic", "habille", "sportwear"]
                    .includes(style)

            )

        )];

    }

    return champs;

}

supabase.auth.onAuthStateChange(event => {

    if (event === "SIGNED_OUT") {

        cachePhotos.clear();

        generationCache++;

    }

});

// Enregistrer un nouveau vêtement

export async function enregistrerVetement(
    vetement,
    univers = "sport"
) {

    verifierUnivers(univers);

    const { data: auth, error: authError } =
        await supabase.auth.getUser();

    if (authError || !auth.user) {

        throw new Error("Tu dois être connectée.");

    }

    if (!vetement.type.trim()) {

        throw new Error("Indique la coupe du vêtement.");

    }

    const userId = auth.user.id;

    const id = crypto.randomUUID();

    let photoPath = null;


    // Compresser et enregistrer la photo

    if (vetement.photo) {

        const photo = await compresserPhoto(
            vetement.photo
        );

        photoPath = `${userId}/${id}.jpg`;

        const { error } = await supabase.storage
            .from(BUCKET)
            .upload(photoPath, photo, {
                contentType: "image/jpeg",
                upsert: false
            });

        if (error) throw error;

    }


    // Enregistrer la fiche vêtement

    const { data, error } = await supabase
        .from(TABLE)
        .insert({

            id: id,

            user_id: userId,

            univers: univers,

...champsUnivers(vetement, univers),

            categorie: vetement.categorie,

            type: vetement.type,

            couleur: vetement.couleur,

            couleur_secondaire: vetement.couleurSecondaire,

            description: vetement.description,

            photo_path: photoPath

        })
        .select()
        .single();


    // Vérifier en cas d'erreur d'enregistrement

    if (error) {

        const verification = await supabase
            .from(TABLE)
            .select("*")
            .eq("id", id)
            .maybeSingle();

        if (verification.data) {

            return verification.data;

        }

        if (photoPath && !verification.error) {

            await supabase.storage
                .from(BUCKET)
                .remove([photoPath]);

        }

        throw error;

    }

    return data;

}


// Charger les vêtements

export async function chargerVetements(
    categorie = null,
    univers = "sport"
) {

    verifierUnivers(univers);

    const resultat = [];

    const taillePage = 500;

    let debut = 0;

    while (true) {

        let requete = supabase
            .from(TABLE)
            .select("*")
            .eq("univers", univers)
            .order("created_at", {
                ascending: false
            })
            .order("id")
            .range(debut, debut + taillePage - 1);

        if (categorie) {

            requete = requete.eq("categorie", categorie);

        }

        const { data, error } = await requete;

        if (error) throw error;

        const page = data || [];

        resultat.push(...page);

        if (page.length < taillePage) break;

        debut += taillePage;

    }

    return resultat;

}

// Obtenir les liens temporaires des photos privées

export async function chargerPhotos(vetements) {

    const chemins = [...new Set(

        vetements
            .map(vetement => vetement.photo_path)
            .filter(Boolean)

    )];

    const resultat = {};

    const manquants = [];

    const maintenant = Date.now();

    const generation = generationCache;


    // Réutiliser les liens encore valides

    chemins.forEach(chemin => {

        const cache = cachePhotos.get(chemin);

        if (cache && cache.expiration > maintenant) {

            resultat[chemin] = cache.url;

        } else {

            cachePhotos.delete(chemin);

            manquants.push(chemin);

        }

    });


    // Récupérer uniquement les liens manquants

    for (let i = 0; i < manquants.length; i += 100) {

        const lot = manquants.slice(i, i + 100);

        const expiration = Date.now() + 45 * 60 * 1000;

        const { data, error } = await supabase.storage
            .from(BUCKET)
            .createSignedUrls(lot, 3600);

        if (error) throw error;

        if (generation !== generationCache) return {};

        (data || []).forEach(photo => {

            if (!photo.signedUrl) return;

            resultat[photo.path] = photo.signedUrl;

            cachePhotos.set(photo.path, {

                url: photo.signedUrl,

                expiration: expiration

            });

        });

    }


    // Limiter la taille du cache

    while (cachePhotos.size > 1000) {

        cachePhotos.delete(
            cachePhotos.keys().next().value
        );

    }

    return resultat;

}
// Retirer une ancienne photo du stockage

async function retirerPhoto(chemin) {

    if (!chemin) return;
    cachePhotos.delete(chemin);
    const { error } = await supabase.storage
        .from(BUCKET)
        .remove([chemin]);

    if (error) console.warn(error);

}


// Modifier un vêtement

export async function modifierVetement(
    id,
    vetement,
    univers = "sport"
) {

    verifierUnivers(univers);

    if (!vetement.type.trim()) {

        throw new Error("Indique la coupe du vêtement.");

    }

    const { data: ancien, error: lectureError } =
        await supabase
            .from(TABLE)
            .select("*")
            .eq("id", id)
            .single();

    if (lectureError) throw lectureError;
    if (ancien.univers !== univers) {

        throw new Error("Ce vêtement appartient à un autre univers.");

    }
    
    const changements = {

    categorie: vetement.categorie,

    type: vetement.type,

    couleur: vetement.couleur,

    couleur_secondaire: vetement.couleurSecondaire,

    description: vetement.description,

    ...champsUnivers(vetement, univers)

};

    let nouvellePhoto = null;


    // Remplacer la photo si nécessaire

    if (vetement.photo) {

        const photo = await compresserPhoto(
            vetement.photo
        );

        nouvellePhoto =
            `${ancien.user_id}/${id}-${crypto.randomUUID()}.jpg`;

        const { error } = await supabase.storage
            .from(BUCKET)
            .upload(nouvellePhoto, photo, {
                contentType: "image/jpeg",
                upsert: false
            });

        if (error) throw error;

        changements.photo_path = nouvellePhoto;

    } else if (vetement.supprimerPhoto) {

        changements.photo_path = null;

    }


    // Enregistrer les modifications

    const { data, error } = await supabase
        .from(TABLE)
        .update(changements)
        .eq("id", id)
        .select()
        .single();

    if (error) {

        if (nouvellePhoto) {

            const verification = await supabase
                .from(TABLE)
                .select("*")
                .eq("id", id)
                .maybeSingle();

            if (verification.data?.photo_path === nouvellePhoto) {

                await retirerPhoto(ancien.photo_path);

                return verification.data;

            }

            if (!verification.error) {

                await retirerPhoto(nouvellePhoto);

            }

        }

        throw error;

    }


    // Retirer l'ancienne photo après validation

    if (ancien.photo_path &&
        ancien.photo_path !== data.photo_path) {

        await retirerPhoto(ancien.photo_path);

    }

    return data;

}


// Supprimer un vêtement

export async function supprimerVetement(
    id,
    univers = "sport"
) {

    verifierUnivers(univers);

    const { data, error } = await supabase
        .from(TABLE)
        .delete()
        .eq("id", id)
        .eq("univers", univers)
        .select("id, photo_path")
        .single();

    if (error) throw error;

    await retirerPhoto(data.photo_path);

}
