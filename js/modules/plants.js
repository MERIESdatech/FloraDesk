const plantsUrl = "./js/data/plants.json";
const storageKey = "floradesk-plants";

export async function loadPlants() {
    const response = await fetch(plantsUrl);

    if (!response.ok) {
        throw new Error("Impossible de charger les plantes.");
    }

    const data = await response.json();
    const savedPlants = localStorage.getItem(storageKey);

    return {
        plants: savedPlants ? JSON.parse(savedPlants) : data.plants,
        options: getFormOptions(data.plants)
    };
}

function getFormOptions(plants) {
    return {
        category: [...new Set(plants.map(plant => plant.category))],
        exposition: [...new Set(plants.map(plant => plant.exposition))],
        watering: [...new Set(plants.map(plant => plant.watering))]
    };
}

export function savePlants(plants) {
    localStorage.setItem(storageKey, JSON.stringify(plants));
}

export function createPlant(formData, editingId = null) {
    return {
        id: editingId || `plt-${Date.now()}`,
        name: formData.get("name").trim(),
        scientificName: formData.get("scientificName").trim(),
        category: formData.get("category"),
        exposition: formData.get("exposition"),
        watering: formData.get("watering"),
        quantity: Number(formData.get("quantity")),
        price: Number(formData.get("price")),
        image: formData.get("image").trim()
    };
}
