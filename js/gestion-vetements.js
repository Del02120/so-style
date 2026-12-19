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

    let requete = supabase
        .from(TABLE)
        .select("*")
        .eq("univers", "sport")
        .order("created_at", {
            ascending: false
        });

    if (categorie) {

        requete = requete.eq("categorie", categorie);

    }

    const { data, error } = await requete;

    if (error) throw error;

    return data || [];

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
