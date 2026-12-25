// @region snippet
class Media {
  play(): string {
    return "plays from the start";
  }
}

class Song extends Media {}

class Film extends Media {
  override play(): string {
    return "plays with subtitles";
  }
}

class Podcast extends Media {
  override play(): string {
    return "continues where you stopped";
  }
}

class Radio extends Media {
  override play(): string {
    return "joins the live broadcast";
  }
}

const playlist: Media[] = [new Song(), new Film(), new Podcast(), new Radio()];
for (const item of playlist) {
  console.log(item.play());
}
// @end
