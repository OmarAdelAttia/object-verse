import static lab.Lab.measure;

import lab.Sample;

// @region snippet
void main() {
    Sample today = new Sample();
    Sample backup = today; // a second name for the same sample, not a second sample
    today.add(12);
    IO.println(backup.readings);

    today = new Sample(); // today leads to a new sample, and backup still leads to the first
    IO.println(today.readings + " " + backup.readings);

    backup = null; // nothing leads to the first sample any more
    measure(today); // inside measure, the name sample leads to the same sample as today
    IO.println(today.readings);
}
// @end
