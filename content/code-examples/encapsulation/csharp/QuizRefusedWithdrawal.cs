using Bank;

// @region snippet
var account = new BankAccount(100);
account.Withdraw(30);

Console.WriteLine(account.Withdraw(80));
Console.WriteLine(account.Balance);
// @end
