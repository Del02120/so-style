import { supabase } from "./supabase.js";

import { compresserPhoto } from "./photos.js";

const TABLE = "sostyle_vetements";

const BUCKET = "sostyle-photos";


// Enregistrer un nouveau vêtement

export async function enregistrerVetement(vetement) {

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

            univers: "sport",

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

export async function chargerVetements(categorie = null) {

    const resultat = [];

    const taillePage = 500;

    let debut = 0;

    while (true) {

        let requete = supabase
            .from(TABLE)
            .select("*")
            .eq("univers", "sport")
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

    const chemins = vetements
        .map(vetement => vetement.photo_path)
        .filter(Boolean);

    if (chemins.length === 0) {

        return {};

    }

    const { data, error } = await supabase.storage
        .from(BUCKET)
        .createSignedUrls(chemins, 3600);

    if (error) throw error;

    return Object.fromEntries(

        (data || [])
            .filter(photo => photo.signedUrl)
            .map(photo => [
                photo.path,
                photo.signedUrl
            ])

    );

}

// Retirer une ancienne photo du stockage

async function retirerPhoto(chemin) {

    if (!chemin) return;

    const { error } = await supabase.storage
        .from(BUCKET)
        .remove([chemin]);

    if (error) console.warn(error);

}


// Modifier un vêtement

export async function modifierVetement(id, vetement) {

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

    const changements = {

        categorie: vetement.categorie,

        type: vetement.type,

        couleur: vetement.couleur,

        couleur_secondaire: vetement.couleurSecondaire,

        description: vetement.description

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

export async function supprimerVetement(id) {

    const { data, error } = await supabase
        .from(TABLE)
        .delete()
        .eq("id", id)
        .select("id, photo_path")
        .single();

    if (error) throw error;

    await retirerPhoto(data.photo_path);

}
