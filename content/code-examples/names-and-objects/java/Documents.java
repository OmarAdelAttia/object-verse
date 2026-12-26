// @region snippet
class Document {
    String text;

    Document(String text) {
        this.text = text;
    }
}

void main() {
    Document shared = new Document("Helo");
    Document link = shared; // a second link to the same document
    link.text = "Hello";
    IO.println(shared.text);

    Document own = new Document(shared.text); // a copy: a new document with the same text
    own.text = "Hi";
    IO.println(shared.text + " " + own.text);
}
// @end
