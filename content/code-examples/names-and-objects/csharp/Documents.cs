// @region snippet
var shared = new Document("Helo");
Document link = shared; // a second link to the same document
link.Text = "Hello";
Console.WriteLine(shared.Text);

var own = new Document(shared.Text); // a copy: a new document with the same text
own.Text = "Hi";
Console.WriteLine($"{shared.Text} {own.Text}");

class Document
{
    public Document(string text)
    {
        Text = text;
    }

    public string Text { get; set; }
}
// @end
