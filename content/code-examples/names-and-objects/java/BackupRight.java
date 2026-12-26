import lab.Sample;

// @region snippet
void main() {
    Sample today = new Sample();
    today.add(12);
    Sample backup = new Sample(today.readings); // a new sample, with a list of its own
    today.add(15);
    IO.println(backup.readings);
    IO.println(backup == today);
}
// @end
