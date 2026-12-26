// @region snippet
class Media {
  play() {
    return "plays from the start";
  }
}

class Song extends Media {}

class Film extends Media {
  play() {
    return "plays with subtitles";
  }
}

class Podcast extends Media {
  play() {
    return "continues where you stopped";
  }
}

class Radio extends Media {
  play() {
    return "joins the live broadcast";
  }
}

/** @type {Media[]} */
const playlist = [new Song(), new Film(), new Podcast(), new Radio()];
for (const item of playlist) {
  console.log(item.play());
}
// @end
