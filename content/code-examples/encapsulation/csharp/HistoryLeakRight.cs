// @region snippet
var account = new BankAccount(100);
account.GetHistory().Add(1000);

Console.WriteLine(account.Balance);
Console.WriteLine($"[{string.Join(", ", account.GetHistory())}]");

class BankAccount
{
    private readonly List<int> _history = [];

    public BankAccount(int openingBalance)
    {
        Balance = openingBalance;
        _history.Add(openingBalance);
    }

    public int Balance { get; private set; }

    public List<int> GetHistory()
    {
        return new List<int>(_history); // a copy
    }
}
// @end
