// @region snippet
List<Media> playlist = [new Song(), new Film(), new Podcast(), new Radio()];
foreach (Media item in playlist)
{
    Console.WriteLine(item.Play());
}

class Media
{
    public virtual string Play()
    {
        return "plays from the start";
    }
}

class Song : Media
{
}

class Film : Media
{
    public override string Play()
    {
        return "plays with subtitles";
    }
}

class Podcast : Media
{
    public override string Play()
    {
        return "continues where you stopped";
    }
}

class Radio : Media
{
    public override string Play()
    {
        return "joins the live broadcast";
    }
}
// @end
