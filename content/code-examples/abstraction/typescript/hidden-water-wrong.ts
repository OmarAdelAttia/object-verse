// @region snippet
/** Hides its water, and says nothing when it cannot brew. */
class QuietMachine {
  #water = 1;

  brew(): void {
    if (this.#water > 0) this.#water -= 1;
  }
}

const machine = new QuietMachine();

console.log(machine.brew());
console.log(machine.brew());
// @end
