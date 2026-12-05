
const API_KEY = "62307f4d1a2e436d9061ac7e601d9dae";
const BASE_URL = "https://api.rawg.io/api/";

export default class GameData {

    async getGames() {
        const url = `${BASE_URL}games?key=${API_KEY}&page_size=20&ordering=-rating`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`RAWG API Error: ${response.status}`);
        }

        const data = await response.json();

        return data.results;
    }

    async getGameDetails(id) {
        const url = `${BASE_URL}games/${id}?key=${API_KEY}`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`RAWG API Error: ${response.status}`);
        }

        const data = await response.json();

        return data;
    }

    async getGameScreenshots(id) {
        const url = `${BASE_URL}games/${id}/screenshots?key=${API_KEY}`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`RAWG API Error: ${response.status}`);
        }

        const data = await response.json();

        return data.results;
    }

}
