namespace Bank;

// @region account
// Guarded data: the balance changes only through checked methods.
public class BankAccount
{
    public const int Limit = 500; // the most that one withdrawal may take
    // @end

    // @region constructor
    private readonly List<int> _history = [];

    public BankAccount(int openingBalance)
    {
        if (openingBalance < 0)
        {
            throw new ArgumentOutOfRangeException(
                nameof(openingBalance), "an account cannot open below zero");
        }
        Balance = openingBalance;
        _history.Add(openingBalance);
    }
    // @end

    // @region balance
    public int Balance { get; private set; } // anyone can read it, only the class can set it
    // @end

    // @region deposit
    public bool Deposit(int amount)
    {
        if (amount <= 0) return false;
        Balance += amount;
        _history.Add(amount);
        return true;
    }
    // @end

    // @region withdraw
    public bool Withdraw(int amount)
    {
        if (amount <= 0 || amount > Limit) return false;
        if (amount > Balance) return false;
        Balance -= amount;
        _history.Add(-amount);
        return true;
    }
    // @end

    // @region history
    public List<int> GetHistory()
    {
        return new List<int>(_history); // a copy: changing it changes nothing here
    }
    // @end
}
