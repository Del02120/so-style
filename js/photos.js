const POIDS_MAX = 125000;


// Convertir et compresser une photo

export async function compresserPhoto(fichier) {

    const url = URL.createObjectURL(fichier);

    try {

        const image = new Image();

        await new Promise((resolve, reject) => {

            image.onload = resolve;

            image.onerror = () => reject(
                new Error("Format de photo non reconnu.")
            );

            image.src = url;

        });

        const canvas = document.createElement("canvas");

        const ctx = canvas.getContext("2d");

        const dimensions = [
            1000, 800, 640, 480, 320, 240
        ];

        const qualites = [
            0.85, 0.75, 0.65, 0.55
        ];

        for (const dimension of dimensions) {

            const ratio = Math.min(
                1,
                dimension / Math.max(
                    image.naturalWidth,
                    image.naturalHeight
                )
            );

            canvas.width = Math.max(
                1,
                Math.round(image.naturalWidth * ratio)
            );

            canvas.height = Math.max(
                1,
                Math.round(image.naturalHeight * ratio)
            );

            ctx.fillStyle = "#FFFFFF";

            ctx.fillRect(
                0,
                0,
                canvas.width,
                canvas.height
            );

            ctx.drawImage(
                image,
                0,
                0,
                canvas.width,
                canvas.height
            );

            for (const qualite of qualites) {

                const photo = await new Promise(
                    resolve => canvas.toBlob(
                        resolve,
                        "image/jpeg",
                        qualite
                    )
                );

                if (photo &&
                    photo.type === "image/jpeg" &&
                    photo.size <= POIDS_MAX) {

                    return photo;

                }

            }

        }

        throw new Error(
            "Impossible de compresser cette photo à 125 Ko."
        );

    } finally {

        URL.revokeObjectURL(url);

    }

}
