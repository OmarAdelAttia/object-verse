import bank.BankAccount;

// @region snippet
void main() {
    BankAccount account = new BankAccount(100);

    account.balance = 1000; // balance is private, and there is only getBalance()

    IO.println(account.getBalance());
}
// @end
