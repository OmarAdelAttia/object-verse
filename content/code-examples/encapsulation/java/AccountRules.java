import bank.BankAccount;

// @region snippet
void main() {
    BankAccount account = new BankAccount(100);

    IO.println(account.deposit(50));
    IO.println(account.withdraw(500));
    IO.println(account.withdraw(30));
    IO.println(account.getBalance());
    IO.println(account.getHistory());
}
// @end
