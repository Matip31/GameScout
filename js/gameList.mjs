
export default class GameList {

    constructor(dataSource) {
        this.dataSource = dataSource;
        this.games = [];
        this.currentPage = 0;
        this.hasMore = false;
        this.searchTerm = "";
    }




    async getGames(limit = null) {
        this.searchTerm = "";
        const data = await this.dataSource.getGames(1);

        this.currentPage = 1;
        this.hasMore = Boolean(data.next);

        this.games = data.results
            .filter(game => !this.isAdultGame(game));

        if (limit !== null) {
            return this.games.slice(0, limit);
        }

        return this.games;
    }


    async loadMoreGames() {

        if (!this.hasMore) {
            return [];
        }

        const nextPage = this.currentPage + 1;
        const data = this.searchTerm
            ? await this.dataSource.searchGames(this.searchTerm, nextPage)
            : await this.dataSource.getGames(nextPage);
        this.currentPage = nextPage;
        this.hasMore = Boolean(data.next);

        const newGames = data.results
            .filter(game => !this.isAdultGame(game));
        this.games.push(...newGames);

        return newGames;
    }

    getAvailablePlatforms() {

        const commonPlatforms = [
            { id: 4, name: "PC" },
            { id: 187, name: "PlayStation 5" },
            { id: 18, name: "PlayStation 4" },
            { id: 1, name: "Xbox One" },
            { id: 186, name: "Xbox Series S/X" },
            { id: 21, name: "Android" },
            { id: 3, name: "iOS" }
        ];

        const availableIds = new Set();

        this.games.forEach(game => {

            (game.platforms || []).forEach(item => {
                availableIds.add(item.platform.id);
            });

        });

        return commonPlatforms.filter(platform =>
            availableIds.has(platform.id)
        );

    }

    filterByPlatforms(selectedPlatforms) {

        if (selectedPlatforms.length === 0) {
            return this.games;
        }

        return this.games.filter(game => {

            const gamePlatforms = (game.platforms || [])
                .map(item => String(item.platform.id));

            return selectedPlatforms.some(platformId =>
                gamePlatforms.includes(String(platformId))
            );

        });

    }

    filterByGenres(games, selectedGenres) {

        if (selectedGenres.length === 0) {
            return games;
        }

        return games.filter(game => {

            const gameGenres = (game.genres || [])
                .map(genre => String(genre.id));

            return selectedGenres.some(genreId =>
                gameGenres.includes(String(genreId))
            );

        });

    }

    async searchGames(searchTerm) {
        const data = await this.dataSource.searchGames(searchTerm);

        this.searchTerm = searchTerm;
        this.currentPage = 1;
        this.hasMore = Boolean(data.next);

        this.games = data.results
            .filter(game => !this.isAdultGame(game));

        return this.games;
    }


    isAdultGame(game) {

        const blockedTerms = [
            "hentai",
            "porn",
            "nsfw",
            "erotic",
            "eroge",
            "sexual content",
            "sexual themes",
            "nudity",
            "adult content"
        ];

        const gameInfo = [
            game.name,
            ...(game.genres || []).map(genre => genre.name),
            ...(game.tags || []).map(tag => tag.name)
        ];

        const containsBlockedTerm = gameInfo.some(info =>
            blockedTerms.some(term =>
                info?.toLowerCase().includes(term)
            )
        );

        const adultsOnly = game.esrb_rating?.slug === "adults-only";

        return containsBlockedTerm || adultsOnly;
    }



    renderGames(container, template, games = this.games, onFavoriteChange = null) {
        container.innerHTML = "";

        if (games.length === 0) {
            container.textContent = container.id === "favorites-list"
                ? "You haven't added any favorites yet."
                : "No games found for the selected filters.";
            return;
        }

        const favorites = new FavoriteGames();

        games.forEach(game => {
            const gameCard = template.content.cloneNode(true);

            const image = gameCard.querySelector("[data-image]");
            const title = gameCard.querySelector("[data-title]");
            const rating = gameCard.querySelector("[data-rating]");
            const release = gameCard.querySelector("[data-release]");
            const link = gameCard.querySelector("[data-link]");
            const favoriteButton = gameCard.querySelector("[data-favorite]");

            image.src = game.background_image || "";
            image.alt = `${game.name} cover`;

            if (!game.background_image) {
                image.style.display = "none";
            }

            title.textContent = game.name;
            rating.textContent = `★ ${game.rating ?? "N/A"}`;
            release.textContent = game.released
                ? `Released: ${game.released}`
                : "Release date: N/A";

            link.href = `./game-details.html?id=${game.id}`;

            favoriteButton.textContent = favorites.isFavorite(game.id)
                ? "♥"
                : "♡";

            favoriteButton.setAttribute(
                "aria-label",
                favorites.isFavorite(game.id)
                    ? "Remove from favorites"
                    : "Add to favorites"
            );

            favoriteButton.addEventListener("click", event => {
                event.preventDefault();
                event.stopPropagation();

                favorites.toggleFavorite(game);

                if (onFavoriteChange) {
                    onFavoriteChange();
                } else {
                    favoriteButton.textContent = favorites.isFavorite(game.id)
                        ? "♥"
                        : "♡";
                }
            });

            container.appendChild(gameCard);
        });
    }


}


export class FavoriteGames {

    constructor() {
        this.storageKey = "gamescout-favorites";
    }

    getFavorites() {
        return JSON.parse(localStorage.getItem(this.storageKey)) || [];
    }

    isFavorite(gameId) {
        return this.getFavorites().some(
            game => String(game.id) === String(gameId)
        );
    }

    addFavorite(game) {
        const favorites = this.getFavorites();

        if (this.isFavorite(game.id)) return;

        favorites.push(game);

        localStorage.setItem(
            this.storageKey,
            JSON.stringify(favorites)
        );
    }

    removeFavorite(gameId) {
        const favorites = this.getFavorites().filter(
            game => String(game.id) !== String(gameId)
        );

        localStorage.setItem(
            this.storageKey,
            JSON.stringify(favorites)
        );
    }

    toggleFavorite(game) {
        if (this.isFavorite(game.id)) {
            this.removeFavorite(game.id);
            return false;
        }

        this.addFavorite(game);
        return true;
    }
}
