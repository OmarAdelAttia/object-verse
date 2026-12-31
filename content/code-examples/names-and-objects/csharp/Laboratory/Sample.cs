namespace Laboratory;

// @region sample
// A sample in a jar. It keeps a list of its own with the readings measured on it.
public class Sample
{
    public Sample(List<int> readings)
    {
        Readings = new List<int>(readings);
    }

    public Sample() : this([])
    {
    }

    public List<int> Readings { get; }
    // @end

    // @region add
    public void Add(int reading)
    {
        Readings.Add(reading);
    }
    // @end
}
