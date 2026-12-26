// @region snippet
void main() {
    Book novel = new Book("Novel", 3);
    Book atlas = new Book("Atlas", 2);
    Library library = new Library(List.of(novel, atlas));
    IO.println(String.join(", ", library.getTitles()));

    library = null; // the library closed, and novel and atlas still reach the books
    IO.println(novel.title + " " + novel.getPageCount());
    novel = null; // nothing reaches the novel now, and only the novel reached its pages
    IO.println(atlas.title + " " + atlas.getPageCount());
}
// @end

/** A page of a book. Only the book that makes it holds it. */
class Page {
    final int number;

    Page(int number) {
        this.number = number;
    }
}

/** Makes its pages itself. */
class Book {
    final String title;
    private final List<Page> pages = new ArrayList<>();

    Book(String title, int pageCount) {
        this.title = title;
        for (int number = 1; number <= pageCount; number++) pages.add(new Page(number));
    }

    int getPageCount() {
        return pages.size();
    }
}

/** Holds the books that it is given. */
class Library {
    private final List<Book> books;

    Library(List<Book> books) {
        this.books = new ArrayList<>(books);
    }

    List<String> getTitles() {
        return books.stream().map(book -> book.title).toList();
    }
}
