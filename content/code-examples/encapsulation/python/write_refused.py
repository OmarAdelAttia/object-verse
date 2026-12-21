from bank import BankAccount

# @region snippet
account = BankAccount(100)

try:
    account.balance = 1000
except AttributeError:
    print("AttributeError")

print(account.balance)
# @end
