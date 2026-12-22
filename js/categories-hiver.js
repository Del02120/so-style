export const groupesHiver = [

    {
        nom: "Pulls",
        classe: "pulls",
        icone: "dressing",
        categories: [
            { id: "pulls", nom: "Pulls" },
            { id: "petits-pulls", nom: "Petits pulls" },
            { id: "pulls-sport", nom: "Pulls sport" }
        ]
    },

    {
        nom: "Chemisiers, blouses et tee-shirts",
        classe: "hauts-legers",
        icone: "dressing",
        categories: [
            { id: "chemisiers", nom: "Chemisiers" },
            { id: "blouses", nom: "Blouses" },
            { id: "tee-shirts", nom: "Tee-shirts" }
        ]
    },

    {
        nom: "Bas",
        classe: "bas",
        icone: "tenues",
        categories: [
            { id: "jeans", nom: "Jeans" },
            { id: "pantalons", nom: "Pantalons" },
            { id: "leggings", nom: "Leggings" },
            { id: "jupes", nom: "Jupes" }
        ]
    },

    {
        nom: "Tenues intégrales",
        classe: "integrales",
        icone: "dressing",
        categories: [
            { id: "robes", nom: "Robes" },
            { id: "combinaisons", nom: "Combinaisons" }
        ]
    },

    {
        nom: "Vestes",
        classe: "vestes",
        icone: "dressing",
        categories: [
            { id: "vestes", nom: "Vestes" },
            { id: "blazers", nom: "Blazers" }
        ]
    },

    {
        nom: "Chaussures",
        classe: "chaussures",
        icone: "dressing",
        categories: [
            { id: "bottes", nom: "Bottes" },
            { id: "bottines", nom: "Bottines" },
            { id: "baskets", nom: "Baskets" },
            { id: "mocassins", nom: "Mocassins" },
            { id: "escarpins", nom: "Escarpins" }
        ]
    },

    {
        nom: "Accessoires",
        classe: "accessoires",
        icone: "dressing",
        categories: [
            { id: "ceintures", nom: "Ceintures" },
            { id: "foulards", nom: "Foulards" }
        ]
    }

];


export const categoriesHiver = groupesHiver.flatMap(

    groupe => groupe.categories

);
