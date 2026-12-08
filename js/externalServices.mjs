
const API_KEY = "62307f4d1a2e436d9061ac7e601d9dae";
const BASE_URL = "https://api.rawg.io/api/";
const CHEAPSHARK_BASE_URL = "https://www.cheapshark.com/api/1.0/";

export default class GameData {

    async getGames(page = 1) {
        const url = `${BASE_URL}games?key=${API_KEY}&page_size=20&ordering=-rating&page=${page}`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`RAWG API Error: ${response.status}`);
        }

        const data = await response.json();

        return data;
    }

    async getGenres() {
        const url = `${BASE_URL}genres?key=${API_KEY}&page_size=40`;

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

    async searchGames(searchTerm, page = 1) {
        const url = `${BASE_URL}games?key=${API_KEY}&search=${encodeURIComponent(searchTerm)}&page_size=20&ordering=-rating&page=${page}`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`RAWG API Error: ${response.status}`);
        }

        return await response.json();
    }


}

export class CheapSharkData {

    async getDeals(page = 0) {
        const url = `${CHEAPSHARK_BASE_URL}deals?pageNumber=${page}&pageSize=60&sortBy=DealRating&desc=1&onSale=1`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`CheapShark API Error: ${response.status}`);
        }

        const data = await response.json();

        return data.map(deal => ({
            id: deal.dealID,
            gameId: deal.gameID,
            title: deal.title,
            storeId: deal.storeID,
            salePrice: Number(deal.salePrice),
            normalPrice: Number(deal.normalPrice),
            savings: Number(deal.savings),
            dealRating: Number(deal.dealRating),
            steamRating: Number(deal.steamRatingPercent),
            image: deal.thumb,
            dealUrl: `https://www.cheapshark.com/redirect?dealID=${deal.dealID}`
        }));
    }


    async getStores() {
        const url = `${CHEAPSHARK_BASE_URL}stores`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`CheapShark API Error: ${response.status}`);
        }

        const data = await response.json();

        return data
            .filter(store => store.isActive)
            .map(store => ({
                id: store.storeID,
                name: store.storeName,
                logo: new URL(store.images.logo, "https://www.cheapshark.com").href,
                icon: new URL(store.images.icon, "https://www.cheapshark.com").href
            }));
    }

}
