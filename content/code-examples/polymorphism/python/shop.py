from payments import BankTransfer, Card, Cash, InstantTransfer, PaymentMethod, Wallet, checkout

# @region snippet
payments: list[PaymentMethod] = [
    Card(40),
    Cash(30),
    Wallet(25),
    BankTransfer(60),
    InstantTransfer(60),
]

for payment in payments:
    print(checkout(payment, 18))
# @end
