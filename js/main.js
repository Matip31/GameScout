import GameData from "./externalServices.mjs";
import GameList from "./gameList.mjs";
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

async function loadInitialGames() {
    try {
        const gamesContainer = qs("#popular-games");
        if (!gamesContainer) return;
        const dataSource = new GameData();
        const gameList = new GameList(dataSource);

        const games = await gameList.getGames();

        console.log("Games retrieved successfully:", games);
        const gameTemplate = qs("#game-card-template");

        gameList.renderGames(gamesContainer, gameTemplate);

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


loadInitialGames();
if (document.querySelector("#game-title")) {
    loadGameDetails();
}
loadInitialGames();

