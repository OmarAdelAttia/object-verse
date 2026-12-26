// @region sample
/** A sample in a jar. It keeps a list of its own with the readings measured on it. */
export class Sample {
  readings;

  constructor(readings = []) {
    this.readings = [...readings];
  }
  // @end

  // @region add
  add(reading) {
    this.readings.push(reading);
  }
  // @end
}

// @region measure
/** Measures a sample. The name sample exists only while measure runs. */
export function measure(sample) {
  sample.add(7);
}
// @end
