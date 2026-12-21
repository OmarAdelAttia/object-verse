// @region snippet
class PrepaidMeter {
  #credit: number;
  #paid: number;
  #used = 0;

  constructor(credit: number) {
    this.#credit = credit;
    this.#paid = credit;
  }

  get credit(): number {
    return this.#credit;
  }

  get paid(): number {
    return this.#paid;
  }

  get used(): number {
    return this.#used;
  }

  topUp(amount: number): boolean {
    if (amount <= 0) return false;
    this.#paid += amount;
    this.#credit += amount;
    return true;
  }

  use(amount: number): boolean {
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
