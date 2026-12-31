using Bank;

// @region snippet
var account = new BankAccount(100);

account.Balance = 1000; // the set accessor of Balance is private

Console.WriteLine(account.Balance);
// @end
