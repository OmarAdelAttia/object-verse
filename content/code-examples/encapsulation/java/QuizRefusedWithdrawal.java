import bank.BankAccount;

// @region snippet
void main() {
    BankAccount account = new BankAccount(100);
    account.withdraw(30);

    IO.println(account.withdraw(80));
    IO.println(account.getBalance());
}
// @end
