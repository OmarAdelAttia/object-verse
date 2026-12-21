from bank import BankAccount

# @region snippet
account = BankAccount(100)
account.withdraw(30)

print(account.withdraw(80))
print(account.balance)
# @end
