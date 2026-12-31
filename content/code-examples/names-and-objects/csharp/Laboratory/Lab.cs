namespace Laboratory;

// @region measure
public static class Lab
{
    // Measures a sample. The name sample exists only while Measure runs.
    public static void Measure(Sample sample)
    {
        sample.Add(7);
    }
}
// @end
