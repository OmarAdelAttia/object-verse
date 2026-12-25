import { House, Player, Team } from "./assembly.ts";

// @region snippet
const mia = new Player("Mia");
const sam = new Player("Sam");
const lea = new Player("Lea");

let house: House | null = new House();
let team: Team | null = new Team([mia, sam, lea]);
console.log(house.roomNames.join(", "));
console.log(team.names.join(", "));

house = null; // nothing reaches the house now, and only the house reached its rooms
team = null; // mia, sam and lea still reach the players
console.log(mia.name, sam.name, lea.name);
// @end
