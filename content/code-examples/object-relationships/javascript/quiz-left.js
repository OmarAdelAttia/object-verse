import { Player, Team } from "./assembly.js";

// @region snippet
const sam = new Player("Sam");
let team = new Team([new Player("Mia"), sam]);
team.remove(sam);
team = null;
console.log(sam.name);
// @end
