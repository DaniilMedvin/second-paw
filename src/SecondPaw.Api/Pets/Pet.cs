using SecondPaw.Api.Adoption;
using SecondPaw.Api.Photos;

namespace SecondPaw.Api.Pets;

public class Pet
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public Species Species { get; set; }
    public Sex Sex { get; set; }
    public PetSize Size { get; set; }
    public DateOnly BirthDate { get; set; }
    public bool GoodWithKids { get; set; }
    public bool GoodWithDogs { get; set; }
    public bool GoodWithCats { get; set; }
    public required string Summary { get; set; }
    public required string Story { get; set; }
    public required string Care { get; set; }
    public PetStatus Status { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public uint Version { get; set; }

    public List<PetPhoto> Photos { get; set; } = [];
    public List<AdoptionRequest> Requests { get; set; } = [];
}

public enum Species { Dog, Cat }

public enum Sex { Male, Female }

public enum PetSize { Small, Medium, Large }

public enum PetStatus { LookingForHome, Meeting, Home }
