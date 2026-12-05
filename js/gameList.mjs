
export default class GameList {

    constructor(dataSource) {
        this.dataSource = dataSource;
        this.games = [];
    }


    async getGames() {
        const games = await this.dataSource.getGames();

        this.games = games
            .filter(game => !this.isAdultGame(game))
            .slice(0, 12);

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


    renderGames(container, template) {

        container.innerHTML = "";

        this.games.forEach(game => {

            const gameCard = template.content.cloneNode(true);

            const image = gameCard.querySelector("[data-image]");
            const title = gameCard.querySelector("[data-title]");
            const rating = gameCard.querySelector("[data-rating]");
            const release = gameCard.querySelector("[data-release]");
            const link = gameCard.querySelector("[data-link]");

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
            container.appendChild(gameCard);

        });

    }

}
