class Page:
    """A page of a book. Only the book that makes it holds it."""

    def __init__(self, number: int) -> None:
        self.number = number


class Book:
    """Makes its pages itself."""

    def __init__(self, title: str, pages: int) -> None:
        self.title = title
        self._pages = [Page(number) for number in range(1, pages + 1)]

    @property
    def page_count(self) -> int:
        return len(self._pages)


class Library:
    """Holds the books that it is given."""

    def __init__(self, books: list[Book]) -> None:
        self._books = list(books)

    @property
    def titles(self) -> list[str]:
        return [book.title for book in self._books]


# @region snippet
novel = Book("Novel", 3)
atlas = Book("Atlas", 2)
library = Library([novel, atlas])
print(", ".join(library.titles))

library = None  # the library closed, and novel and atlas still reach the books
print(novel.title, novel.page_count)
novel = None  # nothing reaches the novel now, and only the novel reached its pages
print(atlas.title, atlas.page_count)
# @end
