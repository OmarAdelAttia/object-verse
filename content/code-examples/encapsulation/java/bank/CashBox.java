package bank;

import java.util.ArrayList;
import java.util.List;

// @region cash-box
/** Open data: any code can change the balance and the history. */
public class CashBox {
    public int balance;
    public List<Integer> history = new ArrayList<>();

    public CashBox(int balance) {
        this.balance = balance;
        history.add(balance);
    }

    public void deposit(int amount) {
        balance += amount;
        history.add(amount);
    }

    public void withdraw(int amount) {
        balance -= amount;
        history.add(-amount);
    }
}
// @end
