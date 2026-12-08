import {
    storePage,
    meteoPage,
    navButtons,
    searchProducts,
    sortProducts,
    plantModal,
    plantForm,
    addButton
} from "./dom.js";
import { loadPlants, savePlants, createPlant } from "./plants.js";
import { displayPlants, fillPlantOptions, openPlantModal } from "./ui.js";

let plants = [];
let currentPage = 1;
let editingId = null;

export function startStore() {
    setupNavigation();
    setupModal();
    setupStoreControls();
    loadStoreData();
}

function setupNavigation() {
    navButtons.forEach(button => {
        button.addEventListener("click", () => {
            const showStore = button.dataset.page === "store";

            navButtons.forEach(item => item.classList.toggle("active", item === button));
            storePage.hidden = !showStore;
            meteoPage.hidden = showStore;
        });
    });

    storePage.hidden = false;
    meteoPage.hidden = true;
}

async function loadStoreData() {
    addButton.disabled = true;

    try {
        const data = await loadPlants();
        plants = data.plants;
        fillPlantOptions(data.options);
        renderPlants();
        addButton.disabled = false;
    } catch (error) {
        document.querySelector("#productsGrid").textContent =
            "Impossible de charger les plantes. Vérifiez que le projet est lancé avec un serveur local.";
        console.error(error);
    }
}

function renderPlants() {
    displayPlants(plants, currentPage, editPlant, deletePlant, page => {
        currentPage = page;
        renderPlants();
    });
}

function saveAndRender() {
    savePlants(plants);
    renderPlants();
}

function editPlant(plant) {
    editingId = plant.id;
    openPlantModal(plant);
}

function deletePlant(plant) {
    const confirmed = confirm(`Êtes-vous sûr de vouloir supprimer « ${plant.name} » ?`);

    if (!confirmed) {
        return;
    }

    plants = plants.filter(item => item.id !== plant.id);
    saveAndRender();
}

function setupModal() {
    addButton.addEventListener("click", () => {
        editingId = null;
        openPlantModal();
    });

    document.querySelector("#closeModal").addEventListener("click", () => plantModal.close());
    document.querySelector("#cancelModal").addEventListener("click", () => plantModal.close());

    plantForm.addEventListener("submit", event => {
        event.preventDefault();

        const plant = createPlant(new FormData(plantForm), editingId);

        if (!plant.name || !plant.scientificName || !/^https?:\/\//i.test(plant.image)) {
            alert("Veuillez saisir des noms valides et une URL d'image HTTP ou HTTPS.");
            return;
        }

        if (editingId) {
            plants = plants.map(item => item.id === editingId ? plant : item);
        } else {
            plants.push(plant);
        }

        editingId = null;
        saveAndRender();
        plantModal.close();
    });

    plantModal.addEventListener("close", () => {
        editingId = null;
    });
}

function setupStoreControls() {
    searchProducts.addEventListener("input", resetAndRender);
    sortProducts.addEventListener("change", resetAndRender);
}

function resetAndRender() {
    currentPage = 1;
    renderPlants();
}
