// @region snippet
class Document {
  text: string;

  constructor(text: string) {
    this.text = text;
  }
}

const shared = new Document("Helo");
const link = shared; // a second link to the same document
link.text = "Hello";
console.log(shared.text);

const own = new Document(shared.text); // a copy: a new document with the same text
own.text = "Hi";
console.log(shared.text, own.text);
// @end
