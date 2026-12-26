package bank;

import java.util.ArrayList;
import java.util.List;

// @region account
/** Guarded data: the balance changes only through checked methods. */
public class BankAccount {
    public static final int LIMIT = 500; // the most that one withdrawal may take
    // @end

    // @region constructor
    private int balance;
    private final List<Integer> history = new ArrayList<>();

    public BankAccount(int openingBalance) {
        if (openingBalance < 0) {
            throw new IllegalArgumentException("an account cannot open below zero");
        }
        balance = openingBalance;
        history.add(openingBalance);
    }
    // @end

    // @region balance
    public int getBalance() {
        return balance;
    }
    // @end

    // @region deposit
    public boolean deposit(int amount) {
        if (amount <= 0) return false;
        balance += amount;
        history.add(amount);
        return true;
    }
    // @end

    // @region withdraw
    public boolean withdraw(int amount) {
        if (amount <= 0 || amount > LIMIT) return false;
        if (amount > balance) return false;
        balance -= amount;
        history.add(-amount);
        return true;
    }
    // @end

    // @region history
    public List<Integer> getHistory() {
        return new ArrayList<>(history); // a copy: changing it changes nothing here
    }
    // @end
}
