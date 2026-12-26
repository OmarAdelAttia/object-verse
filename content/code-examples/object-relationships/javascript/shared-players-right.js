import { Player, Team } from "./assembly.js";

// @region snippet
const sam = new Player("Sam");
const club = new Team([new Player("Mia"), sam]);
const national = new Team([sam, new Player("Lea")]);
console.log(club.names.join(", "), "/", national.names.join(", "));
console.log(club.has(sam), national.has(sam));
// @end
