// @region room
/** A room of a house. Only the house that makes it holds it. */
export class Room {
  name;

  constructor(name) {
    this.name = name;
  }
}
// @end

// @region house
/** Makes its rooms itself when it is built. It offers no way to take one out. */
export class House {
  #rooms = [new Room("kitchen"), new Room("living room"), new Room("bedroom")];
  // @end

  get roomNames() {
    return this.#rooms.map((room) => room.name);
  }
}

// @region player
/** A player exists before any team, and after it. */
export class Player {
  name;

  constructor(name) {
    this.name = name;
  }
}
// @end

// @region team
/** Holds the players that it is given. It does not make them. */
export class Team {
  #players;

  constructor(players) {
    this.#players = [...players];
  }
  // @end

  get names() {
    return this.#players.map((player) => player.name);
  }

  has(player) {
    return this.#players.includes(player);
  }

  // @region team-remove
  remove(player) {
    this.#players = this.#players.filter((member) => member !== player);
  }
  // @end

  // @region team-add
  add(player) {
    if (!this.#players.includes(player)) this.#players.push(player);
  }
  // @end
}
