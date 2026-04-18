const apiUrl = 'https://openapi.programming-hero.com/api/plants';

const state = {
    plants: [],
    filteredPlants: [],
    categories: [],
    cart: [],
    activeCategory: 'All Trees',
};

const elements = {
    categoriesList: document.getElementById('categories-list'),
    categoryDescription: document.getElementById('category-description'),
    plantGrid: document.getElementById('plant-grid'),
    treeCount: document.getElementById('tree-count'),
    loadingIndicator: document.getElementById('loading-indicator'),
    emptyState: document.getElementById('empty-state'),
    cartItems: document.getElementById('cart-items'),
    cartTotal: document.getElementById('cart-total'),
    cartCount: document.getElementById('cart-count'),
    checkoutButton: document.getElementById('checkout-button'),
    modalToggle: document.getElementById('plant-modal'),
    modalLoading: document.getElementById('modal-loading'),
    modalContent: document.getElementById('modal-content'),
    modalTitle: document.getElementById('modal-title'),
    modalImage: document.getElementById('modal-image'),
    modalCategory: document.getElementById('modal-category'),
    modalPrice: document.getElementById('modal-price'),
    modalDescription: document.getElementById('modal-description'),
    modalId: document.getElementById('modal-id'),
    modalFacts: document.getElementById('modal-facts'),
};

const setLoading = (isLoading) => {
    elements.loadingIndicator.classList.toggle('hidden', !isLoading);
};

const showEmptyState = (show, message = '') => {
    elements.emptyState.classList.toggle('hidden', !show);
    if (show) {
        elements.emptyState.textContent = message || 'No trees found for this category yet.';
    }
};

const fetchPlants = async() => {
    try {
        setLoading(true);
        const response = await fetch(apiUrl);
        const result = await response.json();
        state.plants = result.plants || [];
        state.categories = [
            'All Trees',
            ...Array.from(new Set(state.plants.map((plant) => plant.category))).sort(),
        ];
        state.filteredPlants = [...state.plants];
        renderCategories();
        renderPlants();
        updateCategoryDescription();
    } catch (error) {
        console.error('Failed to fetch plants:', error);
        elements.treeCount.textContent = 'Unable to load trees. Please try again.';
        showEmptyState(true, 'Unable to load tree data from the API.');
    } finally {
        setLoading(false);
    }
};

const renderCategories = () => {
    elements.categoriesList.innerHTML = '';

    state.categories.forEach((category) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = category;
        button.className = 'btn btn-ghost w-full justify-start normal-case text-left border border-slate-200 bg-white hover:bg-green-50';
        if (category === state.activeCategory) {
            button.classList.add('bg-green-800', 'text-white', 'shadow-lg');
        }
        button.addEventListener('click', () => selectCategory(category, button));
        elements.categoriesList.appendChild(button);
    });
};

const selectCategory = (category, button) => {
    state.activeCategory = category;
    const allButtons = elements.categoriesList.querySelectorAll('button');
    allButtons.forEach((btn) => {
        btn.classList.remove('bg-green-800', 'text-white', 'shadow-lg');
        btn.classList.add('btn-ghost');
    });
    button.classList.remove('btn-ghost');
    button.classList.add('bg-green-800', 'text-white', 'shadow-lg');

    if (category === 'All Trees') {
        state.filteredPlants = [...state.plants];
    } else {
        state.filteredPlants = state.plants.filter((plant) => plant.category === category);
    }
    updateCategoryDescription();
    renderPlants();
};

const updateCategoryDescription = () => {
    if (state.activeCategory === 'All Trees') {
        elements.categoryDescription.textContent = 'Showing all available trees from the API.';
    } else {
        elements.categoryDescription.textContent = `Showing trees in the '${state.activeCategory}' category.`;
    }
};

const renderPlants = () => {
    elements.plantGrid.innerHTML = '';
    const count = state.filteredPlants.length;
    elements.treeCount.textContent = `Showing ${count} ${count === 1 ? 'tree' : 'trees'}`;
    showEmptyState(count === 0);

    state.filteredPlants.forEach((plant) => {
        const item = document.createElement('article');
        item.className = 'rounded-[32px] bg-white p-5 shadow-xl transition hover:-translate-y-1 hover:shadow-2xl';
        const inCart = state.cart.some((cartItem) => cartItem.id === plant.id);

        item.innerHTML = `
            <img src="${plant.image}" alt="${plant.name}" class="h-56 w-full rounded-[28px] object-cover shadow-inner mb-5">
            <button type="button" class="text-left w-full">
                <h3 class="text-2xl font-bold text-slate-900 hover:text-green-700">${plant.name}</h3>
            </button>
            <p class="mt-3 text-slate-600 h-20 overflow-hidden">${plant.description}</p>
            <div class="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
                <span class="badge badge-outline badge-success">${plant.category}</span>
                <span class="text-xl font-semibold text-green-700">৳${plant.price}</span>
            </div>
            <button type="button" class="add-cart-btn btn mt-6 w-full ${inCart ? 'btn-disabled' : 'bg-green-600 text-white hover:bg-green-700'}">${inCart ? 'Added' : 'Add to Cart'}</button>
        `;

        const titleButton = item.querySelector('button[type="button"]');
        titleButton.addEventListener('click', () => openPlantModal(plant.id));

        const addCartButton = item.querySelector('.add-cart-btn');
        addCartButton.addEventListener('click', () => addToCart(plant));

        elements.plantGrid.appendChild(item);
    });
};

const openPlantModal = async(plantId) => {
    elements.modalToggle.checked = true;
    elements.modalContent.classList.add('hidden');
    elements.modalLoading.classList.remove('hidden');

    try {
        const response = await fetch(`https://openapi.programming-hero.com/api/plant/${plantId}`);
        const result = await response.json();
        const plant = result.plants;
        if (!plant) {
            throw new Error('Plant details not found');
        }

        elements.modalTitle.textContent = plant.name;
        elements.modalImage.src = plant.image;
        elements.modalImage.alt = plant.name;
        elements.modalCategory.textContent = plant.category;
        elements.modalPrice.textContent = `৳${plant.price}`;
        elements.modalDescription.textContent = plant.description;
        elements.modalId.textContent = plant.id;
        elements.modalFacts.textContent = `Category: ${plant.category} · Price: ৳${plant.price}`;
    } catch (error) {
        console.error('Failed to fetch plant details:', error);
        elements.modalTitle.textContent = 'Unable to load details';
        elements.modalImage.src = '';
        elements.modalImage.alt = 'No image';
        elements.modalCategory.textContent = '';
        elements.modalPrice.textContent = '';
        elements.modalDescription.textContent = 'Unable to load plant details. Please try again.';
        elements.modalId.textContent = '';
        elements.modalFacts.textContent = '';
    } finally {
        elements.modalLoading.classList.add('hidden');
        elements.modalContent.classList.remove('hidden');
    }
};

const addToCart = (plant) => {
    if (state.cart.some((item) => item.id === plant.id)) return;
    state.cart.push({...plant });
    updateCartUI();
    renderPlants();
};

const removeFromCart = (plantId) => {
    state.cart = state.cart.filter((item) => item.id !== plantId);
    updateCartUI();
    renderPlants();
};

const updateCartUI = () => {
    elements.cartItems.innerHTML = '';
    elements.cartCount.textContent = `${state.cart.length} ${state.cart.length === 1 ? 'item' : 'items'}`;
    const total = state.cart.reduce((sum, item) => sum + Number(item.price || 0), 0);
    elements.cartTotal.textContent = `৳${total}`;
    elements.checkoutButton.disabled = state.cart.length === 0;

    if (state.cart.length === 0) {
        const emptyMessage = document.createElement('div');
        emptyMessage.className = 'rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-slate-500';
        emptyMessage.textContent = 'Your cart is empty. Add a tree to see it here.';
        elements.cartItems.appendChild(emptyMessage);
        return;
    }

    state.cart.forEach((item) => {
        const row = document.createElement('div');
        row.className = 'flex items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-slate-50 p-4';
        row.innerHTML = `
            <div>
                <p class="font-semibold text-slate-900">${item.name}</p>
                <p class="text-sm text-slate-600">৳${item.price}</p>
            </div>
            <button type="button" class="text-xl text-slate-400 hover:text-red-500 remove-cart-btn">×</button>
        `;
        row.querySelector('.remove-cart-btn').addEventListener('click', () => removeFromCart(item.id));
        elements.cartItems.appendChild(row);
    });
};

fetchPlants();