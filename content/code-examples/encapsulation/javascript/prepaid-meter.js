// @region snippet
class PrepaidMeter {
  #credit;
  #paid;
  #used = 0;

  constructor(credit) {
    this.#credit = credit;
    this.#paid = credit;
  }

  get credit() {
    return this.#credit;
  }

  get paid() {
    return this.#paid;
  }

  get used() {
    return this.#used;
  }

  topUp(amount) {
    if (amount <= 0) return false;
    this.#paid += amount;
    this.#credit += amount;
    return true;
  }

  use(amount) {
    if (amount <= 0 || amount > this.#credit) return false;
    this.#used += amount;
    this.#credit -= amount;
    return true;
  }
}

const meter = new PrepaidMeter(20);

console.log(meter.use(25));
console.log(meter.topUp(10));
console.log(meter.use(25));
console.log(meter.credit, meter.paid - meter.used);
// @end
