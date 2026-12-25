# @region snippet
class Document:
    def __init__(self, text: str) -> None:
        self.text = text


shared = Document("Helo")
link = shared  # a second link to the same document
link.text = "Hello"
print(shared.text)

own = Document(shared.text)  # a copy: a new document with the same text
own.text = "Hi"
print(shared.text, own.text)
# @end
