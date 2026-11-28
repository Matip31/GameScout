
const API_KEY = "62307f4d1a2e436d9061ac7e601d9dae";
const BASE_URL = "https://api.rawg.io/api/";

export default class GameData {

    async getGames() {
        const url = `${BASE_URL}games?key=${API_KEY}&page_size=10&ordering=-rating`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`RAWG API Error: ${response.status}`);
        }

        const data = await response.json();

        return data.results;
    }

}
