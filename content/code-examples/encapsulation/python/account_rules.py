from bank import BankAccount

# @region snippet
account = BankAccount(100)

print(account.deposit(50))
print(account.withdraw(500))
print(account.withdraw(30))
print(account.balance)
print(account.history)
# @end
