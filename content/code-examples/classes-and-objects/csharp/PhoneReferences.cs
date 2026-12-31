// @region snippet
var phoneA = new Phone();
var phoneB = new Phone();
Phone workPhone = phoneA; // a second name, not a second phone

workPhone.Ring();

Console.WriteLine(phoneA.Ringing);
Console.WriteLine(phoneB.Ringing);
Console.WriteLine(workPhone == phoneA);

class Phone
{
    public bool Ringing { get; set; } = false;

    public void Ring()
    {
        Ringing = true;
    }
}
// @end
