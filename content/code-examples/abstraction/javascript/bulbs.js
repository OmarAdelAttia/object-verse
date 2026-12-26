// @region snippet
// Bulb, the contract: light(power) says whether the bulb shines.

class FilamentBulb {
  light(power) {
    return power; // a thin wire glows while current flows
  }
}

class LedBulb {
  light(power) {
    return power; // a chip turns the current into light
  }
}

/** Breaks the promise: it lights only at every second switch-on. */
class SmartBulb {
  #switchedOn = 0;

  light(power) {
    if (power) this.#switchedOn += 1;
    return power && this.#switchedOn % 2 === 0;
  }
}

function switchOn(bulb) {
  return bulb.light(true);
}

for (const bulb of [new FilamentBulb(), new LedBulb(), new SmartBulb()]) {
  console.log(switchOn(bulb));
}
// @end
