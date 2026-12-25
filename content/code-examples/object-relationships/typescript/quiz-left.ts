import { Player, Team } from "./assembly.ts";

// @region snippet
const sam = new Player("Sam");
let team: Team | null = new Team([new Player("Mia"), sam]);
team.remove(sam);
team = null;
console.log(sam.name);
// @end
