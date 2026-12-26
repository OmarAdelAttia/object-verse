import lab.Sample;

// @region snippet
void main() {
    Sample first = new Sample();
    Sample second = first;
    second.add(4);
    IO.println(first.readings);
}
// @end
