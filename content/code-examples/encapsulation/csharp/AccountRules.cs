using Bank;

// @region snippet
var account = new BankAccount(100);

Console.WriteLine(account.Deposit(50));
Console.WriteLine(account.Withdraw(500));
Console.WriteLine(account.Withdraw(30));
Console.WriteLine(account.Balance);
Console.WriteLine($"[{string.Join(", ", account.GetHistory())}]");
// @end
