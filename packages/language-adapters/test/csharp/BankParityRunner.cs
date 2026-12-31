/// <summary>
/// Runs the requests of the parity test against the C# classes of the encapsulation lesson, with a
/// new cash box and a new account for each scenario, both opened with the amount that <c>Main</c>
/// gets. A request is a target, <c>box</c> or <c>account</c>, an operation, <c>Deposit</c>,
/// <c>Withdraw</c> or <c>write</c>, and an amount, separated by tabs. To write, the runner sets the
/// property <c>Balance</c> as a program would, which the account refuses.
///
/// Each answer is whether the request was accepted, then the balance and the history of the box,
/// and the balance and the history of the account, which only <c>GetHistory</c> shows.
/// </summary>
internal static class BankParityRunner
{
    public static void Main(string[] args)
    {
        int opening = int.Parse(args[0]);
        Lines.Serve(() =>
        {
            object box = Watch.Make("Bank.CashBox", opening);
            object account = Watch.Make("Bank.BankAccount", opening);
            return request =>
            {
                object target = request[0] == "box" ? box : account;
                string operation = request[1];
                int amount = int.Parse(request[2]);
                bool accepted = true;
                if (operation == "write")
                {
                    try
                    {
                        Watch.Set(target, "Balance", amount);
                    }
                    catch (Watch.Refused)
                    {
                        accepted = false;
                    }
                }
                else if (Watch.Call(target, operation, amount) is bool answer)
                {
                    accepted = answer;
                }
                return Lines.Line(accepted, Watch.Get(box, "Balance"), Watch.Get(box, "History"),
                    Watch.Get(account, "Balance"), Watch.Call(account, "GetHistory"));
            };
        });
    }
}
