// @region snippet
var meter = new PrepaidMeter(20);

Console.WriteLine(meter.Use(25));
Console.WriteLine(meter.TopUp(10));
Console.WriteLine(meter.Use(25));
Console.WriteLine($"{meter.Credit} {meter.Paid - meter.Used}");

class PrepaidMeter
{
    public int Credit { get; private set; }
    public int Paid { get; private set; }
    public int Used { get; private set; } = 0;

    public PrepaidMeter(int credit)
    {
        Credit = credit;
        Paid = credit;
    }

    public bool TopUp(int amount)
    {
        if (amount <= 0) return false;
        Paid += amount;
        Credit += amount;
        return true;
    }

    public bool Use(int amount)
    {
        if (amount <= 0 || amount > Credit) return false;
        Used += amount;
        Credit -= amount;
        return true;
    }
}
// @end
