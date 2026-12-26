/** A page of a book. Only the book that makes it holds it. */
class Page {
  number;

  constructor(number) {
    this.number = number;
  }
}

/** Makes its pages itself. */
class Book {
  title;
  #pages;

  constructor(title, pages) {
    this.title = title;
    this.#pages = Array.from({ length: pages }, (_, index) => new Page(index + 1));
  }

  get pageCount() {
    return this.#pages.length;
  }
}

/** Holds the books that it is given. */
class Library {
  #books;

  constructor(books) {
    this.#books = [...books];
  }

  get titles() {
    return this.#books.map((book) => book.title);
  }
}

// @region snippet
let novel = new Book("Novel", 3);
const atlas = new Book("Atlas", 2);
let library = new Library([novel, atlas]);
console.log(library.titles.join(", "));

library = null; // the library closed, and novel and atlas still reach the books
console.log(novel.title, novel.pageCount);
novel = null; // nothing reaches the novel now, and only the novel reached its pages
console.log(atlas.title, atlas.pageCount);
// @end
