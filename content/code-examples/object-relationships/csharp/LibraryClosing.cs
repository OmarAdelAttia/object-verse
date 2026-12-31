// @region snippet
var novel = new Book("Novel", 3);
var atlas = new Book("Atlas", 2);
var library = new Library([novel, atlas]);
Console.WriteLine(string.Join(", ", library.GetTitles()));

library = null; // the library closed, and novel and atlas still reach the books
Console.WriteLine($"{novel.Title} {novel.PageCount}");
novel = null; // nothing reaches the novel now, and only the novel reached its pages
Console.WriteLine($"{atlas.Title} {atlas.PageCount}");
// @end

// A page of a book. Only the book that makes it holds it.
class Page
{
    public Page(int number)
    {
        Number = number;
    }

    public int Number { get; }
}

// Makes its pages itself.
class Book
{
    private readonly List<Page> _pages = [];

    public Book(string title, int pageCount)
    {
        Title = title;
        for (int number = 1; number <= pageCount; number++) _pages.Add(new Page(number));
    }

    public string Title { get; }

    public int PageCount => _pages.Count;
}

// Holds the books that it is given.
class Library
{
    private readonly List<Book> _books;

    public Library(List<Book> books)
    {
        _books = new List<Book>(books);
    }

    public List<string> GetTitles()
    {
        return _books.Select(book => book.Title).ToList();
    }
}
