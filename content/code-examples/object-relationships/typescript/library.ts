/** A page of a book. Only the book that makes it holds it. */
class Page {
  readonly number: number;

  constructor(number: number) {
    this.number = number;
  }
}

/** Makes its pages itself. */
class Book {
  readonly title: string;
  readonly #pages: Page[];

  constructor(title: string, pages: number) {
    this.title = title;
    this.#pages = Array.from({ length: pages }, (_, index) => new Page(index + 1));
  }

  get pageCount(): number {
    return this.#pages.length;
  }
}

/** Holds the books that it is given. */
class Library {
  readonly #books: Book[];

  constructor(books: Book[]) {
    this.#books = [...books];
  }

  get titles(): string[] {
    return this.#books.map((book) => book.title);
  }
}

// @region snippet
let novel: Book | null = new Book("Novel", 3);
const atlas = new Book("Atlas", 2);
let library: Library | null = new Library([novel, atlas]);
console.log(library.titles.join(", "));

library = null; // the library closed, and novel and atlas still reach the books
console.log(novel.title, novel.pageCount);
novel = null; // nothing reaches the novel now, and only the novel reached its pages
console.log(atlas.title, atlas.pageCount);
// @end
