// @region snippet
class Media {
    String play() {
        return "plays from the start";
    }
}

class Song extends Media {}

class Film extends Media {
    @Override
    String play() {
        return "plays with subtitles";
    }
}

class Podcast extends Media {
    @Override
    String play() {
        return "continues where you stopped";
    }
}

class Radio extends Media {
    @Override
    String play() {
        return "joins the live broadcast";
    }
}

void main() {
    List<Media> playlist = new ArrayList<>(
            List.of(new Song(), new Film(), new Podcast(), new Radio()));
    for (Media item : playlist) {
        IO.println(item.play());
    }
}
// @end
