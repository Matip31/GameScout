import GameData, { CheapSharkData } from "./externalServices.mjs";
import GameList, { FavoriteGames } from "./gameList.mjs";
import { qs } from "./utils.mjs";
import GameDetails from "./gameDetails.mjs";

async function loadHeader() {
    const headerContainer = document.querySelector("#header");

    try {
        const response = await fetch(
            new URL("../partials/header.html", import.meta.url)
        );

        if (!response.ok) {
            throw new Error("Could not load header");
        }

        const headerHTML = await response.text();

        headerContainer.innerHTML = headerHTML;

        setupNavigation();

    } catch (error) {
        console.error("Error loading header:", error);
    }
}


async function loadFooter() {
    const footerContainer = document.querySelector("#footer");

    if (!footerContainer) return;

    try {
        const response = await fetch(
            new URL("../partials/footer.html", import.meta.url)
        );

        if (!response.ok) {
            throw new Error("Could not load footer");
        }

        const footerHTML = await response.text();

        footerContainer.innerHTML = footerHTML;

    } catch (error) {
        console.error("Error loading footer:", error);
    }
}



function setupNavigation() {
    const currentPage = window.location.pathname.split("/").pop() || "index.html";

    const navLinks = document.querySelectorAll(".nav-link");

    navLinks.forEach(link => {
        if (link.dataset.page === currentPage) {
            link.classList.add("active");
            link.setAttribute("aria-current", "page");
        }
    });

    const menuToggle = document.querySelector("#menu-toggle");
    const navigation = document.querySelector("#main-navigation");

    menuToggle.addEventListener("click", () => {
        const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";

        menuToggle.setAttribute("aria-expanded", !isExpanded);
        navigation.classList.toggle("show");
    });

    navLinks.forEach(link => {
        link.addEventListener("click", () => {
            navigation.classList.remove("show");
            menuToggle.setAttribute("aria-expanded", "false");
        });
    });
}

loadHeader();
loadFooter();

async function loadInitialGames() {
    try {
        const gamesContainer = qs("#popular-games");
        if (!gamesContainer) return;
        const dataSource = new GameData();
        const gameList = new GameList(dataSource);

        const games = await gameList.getGames(12);

        console.log("Games retrieved successfully:", games);
        const gameTemplate = qs("#game-card-template");

        gameList.renderGames(gamesContainer, gameTemplate, games);

    } catch (error) {
        console.error("Could not load games:", error);
    }
}


async function loadGameDetails() {

    try {

        const params = new URLSearchParams(window.location.search);
        const gameId = params.get("id");

        if (!gameId || !/^\d+$/.test(gameId)) {
            throw new Error("Invalid game ID");
        }

        const dataSource = new GameData();
        const gameDetails = new GameDetails(dataSource);

        await gameDetails.getGame(gameId);

    } catch (error) {

        console.error("Could not load game details:", error);

        document.querySelector("#game-title").textContent =
            "Could not load game";

        document.querySelector("#game-description").textContent =
            "Something went wrong while retrieving this game.";

    }

}



async function loadGamesPage() {

    const gamesContainer = qs("#games-list");

    if (!gamesContainer) return;

    const loadMoreButton = qs("#load-more-games");

    try {

        const dataSource = new GameData();
        const gameList = new GameList(dataSource);
        await gameList.getGames();
        const genres = await dataSource.getGenres();
        const genresContainer = qs("#genre-filters");
        const filtersContainer = qs("#platform-filters");
        const resultsCount = qs("#results-count");
        const clearButton = qs("#clear-filters");
        const gameTemplate = qs("#game-card-template");
        const searchForm = qs("#game-search-form");
        const searchInput = qs("#game-search-input");
        const clearSearchButton = qs("#clear-search");

        const selectedPlatforms = new Set();
        const selectedGenres = new Set();

        function addPlatformFilter(platform) {

            const existingCheckbox = filtersContainer
                .querySelector(`input[value="${platform.id}"]`);

            if (existingCheckbox) return;

            const label = document.createElement("label");
            label.classList.add("platform-option");
            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.value = platform.id;
            const span = document.createElement("span");
            span.textContent = platform.name;
            label.appendChild(checkbox);
            label.appendChild(span);
            filtersContainer.appendChild(label);

        }

        function updatePlatformFilters() {
            const platforms = gameList.getAvailablePlatforms();
            platforms.forEach(platform => {
                addPlatformFilter(platform);
            });

        }


        function createGenreFilters() {

            genresContainer.innerHTML = "";
            genres.forEach(genre => {

                const label = document.createElement("label");
                label.classList.add("platform-option");
                const checkbox = document.createElement("input");
                checkbox.type = "checkbox";
                checkbox.value = genre.id;
                const span = document.createElement("span");
                span.textContent = genre.name;
                label.appendChild(checkbox);
                label.appendChild(span);
                genresContainer.appendChild(label);

            });

        }



        function updateGames() {

            const selectedPlatformIds = [...selectedPlatforms];
            const selectedGenreIds = [...selectedGenres];

            let filteredGames =
                gameList.filterByPlatforms(selectedPlatformIds);

            filteredGames =
                gameList.filterByGenres(filteredGames, selectedGenreIds);

            gameList.renderGames(
                gamesContainer,
                gameTemplate,
                filteredGames
            );

            resultsCount.textContent =
                `${filteredGames.length} games found (${gameList.games.length} loaded)`;

        }

        filtersContainer.innerHTML = "";

        updatePlatformFilters();
        createGenreFilters();


        searchForm.addEventListener("submit", async event => {
            event.preventDefault();

            const searchTerm = searchInput.value.trim();

            if (!searchTerm) return;

            searchForm.querySelector('button[type="submit"]').disabled = true;

            try {
                await gameList.searchGames(searchTerm);

                updatePlatformFilters();
                updateGames();

                loadMoreButton.hidden = !gameList.hasMore;

            } catch (error) {
                console.error("Could not search games:", error);
                gamesContainer.textContent = "Could not search games. Please try again.";
            } finally {
                searchForm.querySelector('button[type="submit"]').disabled = false;
            }
        });


        clearSearchButton.addEventListener("click", async () => {
            searchInput.value = "";

            try {
                await gameList.getGames();

                updatePlatformFilters();
                updateGames();

                loadMoreButton.hidden = !gameList.hasMore;

            } catch (error) {
                console.error("Could not reset games:", error);
            }
        });


        filtersContainer.addEventListener("change", event => {

            if (event.target.type !== "checkbox") return;
            const platformId = event.target.value;
            if (event.target.checked) {
                selectedPlatforms.add(platformId);
            } else {
                selectedPlatforms.delete(platformId);
            }
            updateGames();

        });


        genresContainer.addEventListener("change", event => {

            if (event.target.type !== "checkbox") return;
            const genreId = event.target.value;
            if (event.target.checked) {
                selectedGenres.add(genreId);
            } else {
                selectedGenres.delete(genreId);
            }
            updateGames();

        });



        clearButton.addEventListener("click", () => {

            selectedPlatforms.clear();
            selectedGenres.clear();
            document.querySelectorAll(
                '#platform-filters input[type="checkbox"], #genre-filters input[type="checkbox"]'
            ).forEach(checkbox => {
                checkbox.checked = false;
            });
            updateGames();

        });

        loadMoreButton.hidden = !gameList.hasMore;
        loadMoreButton.addEventListener("click", async () => {
            loadMoreButton.disabled = true;
            loadMoreButton.textContent = "Loading...";

            try {

                await gameList.loadMoreGames();
                updatePlatformFilters();
                updateGames();
                loadMoreButton.hidden = !gameList.hasMore;

            } catch (error) {
                console.error("Could not load more games:", error);
                loadMoreButton.textContent = "Try Again";
            } finally {
                loadMoreButton.disabled = false;
                if (!loadMoreButton.hidden &&
                    loadMoreButton.textContent !== "Try Again") {
                    loadMoreButton.textContent = "Load More Games";
                }
            }
        });
        updateGames();
        console.log("Games page loaded successfully:", gameList.games);

    } catch (error) {

        console.error("Could not load games page:", error);
        gamesContainer.textContent =
            "Could not load games. Please try again later.";
    }

}


async function loadDealsPage() {
    const dealsContainer = qs("#deals-list");

    if (!dealsContainer) return;

    const dealsCount = qs("#deals-count");
    const dealTemplate = qs("#deal-card-template");

    try {
        const cheapShark = new CheapSharkData();

        const [deals, stores] = await Promise.all([
            cheapShark.getDeals(),
            cheapShark.getStores()
        ]);

        const storesMap = new Map(
            stores.map(store => [String(store.id), store])
        );

        dealsContainer.innerHTML = "";

        deals.forEach(deal => {
            const store = storesMap.get(String(deal.storeId));
            const dealCard = dealTemplate.content.cloneNode(true);

            const image = dealCard.querySelector("[data-image]");
            const title = dealCard.querySelector("[data-title]");
            const storeLogo = dealCard.querySelector("[data-store-logo]");
            const storeName = dealCard.querySelector("[data-store]");
            const normalPrice = dealCard.querySelector("[data-normal-price]");
            const salePrice = dealCard.querySelector("[data-sale-price]");
            const savings = dealCard.querySelector("[data-savings]");
            const dealLink = dealCard.querySelector("[data-deal-link]");

            image.src = deal.image;
            image.alt = `${deal.title} cover`;

            title.textContent = deal.title;
            storeName.textContent = store?.name || "Unknown Store";

            if (store?.logo) {
                storeLogo.src = store.logo;
                storeLogo.alt = `${store.name} logo`;

                storeLogo.onerror = () => {
                    storeLogo.hidden = true;
                };
            } else {
                storeLogo.hidden = true;
            }

            normalPrice.textContent = `$${deal.normalPrice.toFixed(2)}`;
            salePrice.textContent = `$${deal.salePrice.toFixed(2)}`;
            savings.textContent = `-${Math.round(deal.savings)}%`;
            dealLink.href = deal.dealUrl;
            dealsContainer.appendChild(dealCard);
        });

        dealsCount.textContent = `${deals.length} deals found`;
        console.log("CheapShark deals retrieved successfully:", deals);

    } catch (error) {
        console.error("Could not load game deals:", error);

        dealsCount.textContent = "Could not load deals.";
    }
}


function loadFavoritesPage() {
    const favoritesContainer = qs("#favorites-list");

    if (!favoritesContainer) return;

    const favoritesCount = qs("#favorites-count");
    const gameTemplate = qs("#game-card-template");

    const favorites = new FavoriteGames();

    function renderFavorites() {
        const savedGames = favorites.getFavorites();

        favoritesCount.textContent = `${savedGames.length} games saved`;

        const gameList = new GameList(null);

        gameList.renderGames(
            favoritesContainer,
            gameTemplate,
            savedGames,
            renderFavorites
        );
    }

    renderFavorites();
}





loadInitialGames();
loadGamesPage();
loadDealsPage();
loadFavoritesPage();
if (document.querySelector("#game-title")) {
    loadGameDetails();
}


