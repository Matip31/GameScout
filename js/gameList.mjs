export default class GameList {

    constructor(dataSource) {
        this.dataSource = dataSource;
        this.games = [];
    }

    async getGames() {
        this.games = await this.dataSource.getGames();

        return this.games;
    }

}