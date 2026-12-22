// @region snippet
interface Bulb {
  light(power: boolean): boolean;
}

class FilamentBulb implements Bulb {
  light(power: boolean): boolean {
    return power; // a thin wire glows while current flows
  }
}

class LedBulb implements Bulb {
  light(power: boolean): boolean {
    return power; // a chip turns the current into light
  }
}

/** Breaks the promise: it lights only at every second switch-on. */
class SmartBulb implements Bulb {
  #switchedOn = 0;

  light(power: boolean): boolean {
    if (power) this.#switchedOn += 1;
    return power && this.#switchedOn % 2 === 0;
  }
}

function switchOn(bulb: Bulb): boolean {
  return bulb.light(true);
}

for (const bulb of [new FilamentBulb(), new LedBulb(), new SmartBulb()]) {
  console.log(switchOn(bulb));
}
// @end
