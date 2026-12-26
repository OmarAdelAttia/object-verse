// @region snippet
class BankAccount {
    private int balance;
    private final List<Integer> history = new ArrayList<>();

    BankAccount(int openingBalance) {
        balance = openingBalance;
        history.add(openingBalance);
    }

    int getBalance() {
        return balance;
    }

    List<Integer> getHistory() {
        return history; // the list itself
    }
}

void main() {
    BankAccount account = new BankAccount(100);
    account.getHistory().add(1000);

    IO.println(account.getBalance());
    IO.println(account.getHistory());
}
// @end
