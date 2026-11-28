import GameData from "./externalServices.mjs";
import GameList from "./gameList.mjs";
import { qs } from "./utils.mjs";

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
        const dataSource = new GameData();
        const gameList = new GameList(dataSource);

        const games = await gameList.getGames();

        console.log("Games retrieved successfully:", games);

    } catch (error) {
        console.error("Could not load games:", error);
    }
}

loadInitialGames();

