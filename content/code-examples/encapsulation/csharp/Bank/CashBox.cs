namespace Bank;

// @region cash-box
// Open data: any code can change the balance and the history.
public class CashBox
{
    public int Balance { get; set; }
    public List<int> History { get; set; } = [];

    public CashBox(int balance)
    {
        Balance = balance;
        History.Add(balance);
    }

    public void Deposit(int amount)
    {
        Balance += amount;
        History.Add(amount);
    }

    public void Withdraw(int amount)
    {
        Balance -= amount;
        History.Add(-amount);
    }
}
// @end
