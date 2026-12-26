namespace SecondPaw.Api.Photos;

public class PetPhoto
{
    public int Id { get; set; }
    public int PetId { get; set; }
    public required string FileName { get; set; }
    public int Position { get; set; }
}

public record PhotoResponse(int Id, string Large, string Small)
{
    public static PhotoResponse From(PetPhoto photo) => new(
        photo.Id,
        $"/photos/{PhotoStorage.LargeName(photo.FileName)}",
        $"/photos/{PhotoStorage.SmallName(photo.FileName)}");
}
