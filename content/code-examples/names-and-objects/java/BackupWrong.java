import lab.Sample;

// @region snippet
void main() {
    Sample today = new Sample();
    today.add(12);
    Sample backup = today; // meant as a backup, but it is only a second name
    today.add(15);
    IO.println(backup.readings);
    IO.println(backup == today);
}
// @end
