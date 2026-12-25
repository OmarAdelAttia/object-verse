import { Player } from "./assembly.ts";

/** Makes its players itself, as the house makes its rooms. */
class OwnTeam {
  readonly players: Player[];

  constructor(names: string[]) {
    this.players = names.map((name) => new Player(name));
  }
}

// @region snippet
const club = new OwnTeam(["Mia", "Sam"]);
const national = new OwnTeam(["Sam", "Lea"]);
console.log(club.players[1]?.name, national.players[0]?.name);
console.log(club.players[1] === national.players[0]);
// @end
