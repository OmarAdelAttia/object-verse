// @region snippet
BankTransfer transfer = new InstantTransfer();
Console.WriteLine(transfer.Pay(18));

class BankTransfer
{
    public virtual string Pay(int amount)
    {
        return $"pending {amount}";
    }
}

class InstantTransfer : BankTransfer
{
    public override string Pay(int amount)
    {
        return $"arrived {amount}";
    }
}
// @end
