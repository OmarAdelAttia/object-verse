// @region sample
/** A sample in a jar. It keeps a list of its own with the readings measured on it. */
export class Sample {
  readonly readings: number[];

  constructor(readings: Iterable<number> = []) {
    this.readings = [...readings];
  }
  // @end

  // @region add
  add(reading: number): void {
    this.readings.push(reading);
  }
  // @end
}

// @region measure
/** Measures a sample. The name sample exists only while measure runs. */
export function measure(sample: Sample): void {
  sample.add(7);
}
// @end
