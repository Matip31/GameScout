
export default class GameDetails {

    constructor(dataSource) {
        this.dataSource = dataSource;
    }

    async getGame(id) {

        const [game, screenshots] = await Promise.all([
            this.dataSource.getGameDetails(id),
            this.dataSource.getGameScreenshots(id)
        ]);

        this.renderGame(game);
        this.renderScreenshots(screenshots);
    }

    renderGame(game) {

        document.querySelector("#game-title").textContent = game.name;

        const image = document.querySelector("#game-image");

        image.src = game.background_image || "";
        image.alt = `${game.name} cover`;

        document.querySelector("#game-rating").textContent =
            `★ ${game.rating ?? "N/A"} / 5`;

        document.querySelector("#game-release").textContent =
            game.released || "Release date unavailable";

        // RAWG provides a description with HTML tags.
        // We extract the text before displaying it.

        const descriptionElement = document.createElement("div");

        descriptionElement.innerHTML = game.description || "";

        document.querySelector("#game-description").textContent =
            game.description_raw || descriptionElement.textContent ||
            "No description available.";

        document.querySelector("#game-genres").textContent =
            game.genres?.map(genre => genre.name).join(", ") || "N/A";

        document.querySelector("#game-platforms").textContent =
            game.platforms?.map(item => item.platform.name).join(", ") || "N/A";

        document.querySelector("#game-ratings").textContent =
            `${game.rating ?? "N/A"} / 5 (${game.ratings_count ?? 0} ratings)`;

        document.querySelector("#game-release-date").textContent =
            game.released || "N/A";

    }

    renderScreenshots(screenshots) {

        const container = document.querySelector("#game-screenshots");

        container.innerHTML = "";

        if (!screenshots || screenshots.length === 0) {
            container.textContent = "No screenshots available.";
            return;
        }

        screenshots.forEach(screenshot => {

            const image = document.createElement("img");

            image.src = screenshot.image;
            image.alt = "Game screenshot";

            container.appendChild(image);

        });

    }

}
