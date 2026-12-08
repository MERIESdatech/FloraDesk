import {
    productsGrid,
    productCount,
    searchProducts,
    sortProducts,
    pagination,
    plantForm
} from "./dom.js";

const productsPerPage = 10;

export function fillPlantOptions(options) {
    Object.entries(options).forEach(([field, values]) => {
        const select = plantForm.elements[field];
        select.replaceChildren(new Option("Choisir...", ""));

        values.forEach(value => {
            select.add(new Option(value, value));
        });
    });
}

export function updateStatistics(plants) {
    const totalReferences = plants.filter(plant => plant.quantity > 0).length;
    const totalQuantity = plants.reduce((total, plant) => total + plant.quantity, 0);
    const totalValue = plants.reduce((total, plant) => total + plant.price * plant.quantity, 0);

    document.querySelector("#totalReferences").textContent = totalReferences;
    document.querySelector("#totalQuantity").textContent = totalQuantity;
    document.querySelector("#totalValue").textContent = `${totalValue.toLocaleString("fr-FR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })} DH`;
}

export function getFilteredPlants(plants) {
    const search = searchProducts.value.trim().toLowerCase();

    let results = plants.filter(plant => {
        const matchesName = plant.name.toLowerCase().includes(search);
        const matchesScientificName = plant.scientificName.toLowerCase().includes(search);

        return matchesName || matchesScientificName;
    });

    switch (sortProducts.value) {
        case "price-asc":
            results.sort((a, b) => a.price - b.price);
            break;
        case "price-desc":
            results.sort((a, b) => b.price - a.price);
            break;
        case "name":
            results.sort((a, b) => a.name.localeCompare(b.name, "fr"));
            break;
        case "stock-available":
            results = results.filter(plant => plant.quantity > 0);
            break;
        case "stock-unavailable":
            results = results.filter(plant => plant.quantity === 0);
            break;
    }

    return results;
}

export function displayPlants(plants, currentPage, onEdit, onDelete, onPageChange) {
    updateStatistics(plants);

    const results = getFilteredPlants(plants);
    const totalPages = Math.ceil(results.length / productsPerPage);
    const page = Math.min(currentPage, Math.max(1, totalPages));
    const start = (page - 1) * productsPerPage;
    const visiblePlants = results.slice(start, start + productsPerPage);

    productsGrid.replaceChildren();
    productCount.textContent = `${results.length} produits`;

    if (results.length === 0) {
        productsGrid.textContent = "Aucune plante trouvée.";
    }

    visiblePlants.forEach(plant => {
        const card = createPlantCard(plant, onEdit, onDelete);
        productsGrid.appendChild(card);
    });

    displayPagination(totalPages, page, onPageChange);

    return page;
}

function createPlantCard(plant, onEdit, onDelete) {
    const card = document.createElement("article");
    card.className = "product-card";
    card.dataset.quantity = plant.quantity;
    card.dataset.price = plant.price;

    const imageContainer = document.createElement("div");
    imageContainer.className = "product-image";

    if (plant.quantity < 4) {
        const badge = document.createElement("span");
        badge.className = "stock-badge";
        badge.textContent = plant.quantity === 0 ? "Rupture de stock" : "Stock critique";
        imageContainer.appendChild(badge);
    }

    const image = document.createElement("img");
    image.loading = "lazy";
    image.alt = plant.name;
    image.src = plant.image;
    image.addEventListener("error", () => {
        image.src = "./assets/img/plant-placeholder.svg";
    }, { once: true });
    imageContainer.appendChild(image);

    const title = document.createElement("h3");
    title.textContent = plant.name;

    const stock = document.createElement("p");
    stock.className = "stock-count";
    const stockLabel = document.createElement("span");
    stockLabel.textContent = "Stock : ";
    const stockValue = document.createElement("strong");
    stockValue.textContent = `${plant.quantity} unité${plant.quantity > 1 ? "s" : ""}`;
    stock.append(stockLabel, stockValue);

    const bottom = document.createElement("div");
    bottom.className = "product-bottom";

    const price = document.createElement("p");
    price.className = "product-price";
    price.textContent = `${plant.price.toFixed(2)} DH`;

    const actions = document.createElement("div");
    actions.className = "product-actions";

    const editButton = createActionButton("edit-btn", "Modifier", "fa-pen-to-square");
    editButton.addEventListener("click", () => onEdit(plant));

    const deleteButton = createActionButton("delete-btn", "Supprimer", "fa-trash");
    deleteButton.addEventListener("click", () => onDelete(plant));

    actions.append(editButton, deleteButton);
    bottom.append(price, actions);
    card.append(imageContainer, title, stock, bottom);

    return card;
}

function createActionButton(className, label, iconName) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.title = label;
    button.setAttribute("aria-label", label);

    const icon = document.createElement("i");
    icon.className = `fa-solid ${iconName}`;
    button.appendChild(icon);

    return button;
}

function displayPagination(totalPages, currentPage, onPageChange) {
    pagination.replaceChildren();
    pagination.hidden = totalPages <= 1;

    if (totalPages <= 1) {
        return;
    }

    addPageButton("Précédent", currentPage - 1, currentPage === 1, false);
    for (let page = 1; page <= totalPages; page++) {
        addPageButton(String(page), page, false, page === currentPage);
    }
    addPageButton("Suivant", currentPage + 1, currentPage === totalPages, false);

    function addPageButton(label, page, disabled, active) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        button.disabled = disabled;

        if (active) {
            button.setAttribute("aria-current", "page");
        }

        button.addEventListener("click", () => {
            onPageChange(page);
            productsGrid.scrollIntoView({ block: "start", behavior: "smooth" });
        });

        pagination.appendChild(button);
    }
}

export function openPlantModal(plant = null) {
    plantForm.reset();

    document.querySelector("#modalTitle").textContent = plant
        ? "Modifier une plante"
        : "Ajouter une plante";

    document.querySelector("#savePlant").textContent = plant
        ? "Enregistrer"
        : "Ajouter";

    if (plant) {
        ["name", "scientificName", "category", "exposition", "watering", "quantity", "price", "image"]
            .forEach(field => {
                plantForm.elements[field].value = plant[field];
            });
    }

    document.querySelector("#plantModal").showModal();
}
