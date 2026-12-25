# @region snippet
class Media:
    def play(self) -> str:
        return "plays from the start"


class Song(Media):
    pass


class Film(Media):
    def play(self) -> str:
        return "plays with subtitles"


class Podcast(Media):
    def play(self) -> str:
        return "continues where you stopped"


class Radio(Media):
    def play(self) -> str:
        return "joins the live broadcast"


playlist: list[Media] = [Song(), Film(), Podcast(), Radio()]
for item in playlist:
    print(item.play())
# @end
