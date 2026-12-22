// @region snippet
/** Shows its water, and says whether it could brew. */
class HonestMachine {
  #water = 1;

  get water(): number {
    return this.#water;
  }

  brew(): boolean {
    if (this.#water === 0) return false;
    this.#water -= 1;
    return true;
  }
}

const machine = new HonestMachine();

console.log(machine.brew());
console.log(machine.brew(), machine.water);
// @end
