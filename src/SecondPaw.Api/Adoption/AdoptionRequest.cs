using SecondPaw.Api.Pets;

namespace SecondPaw.Api.Adoption;

public class AdoptionRequest
{
    public int Id { get; set; }
    public int PetId { get; set; }
    public Pet? Pet { get; set; }
    public required string Name { get; set; }
    public required string Phone { get; set; }
    public required string Email { get; set; }
    public Housing Housing { get; set; }
    public bool HasKids { get; set; }
    public bool HasPets { get; set; }
    public required string About { get; set; }
    public RequestStatus Status { get; set; }
    public string Note { get; set; } = "";
    public DateTimeOffset CreatedAt { get; set; }
    public uint Version { get; set; }
}

public enum Housing { Flat, House, Rented }

public enum RequestStatus { New, Meeting, Approved, Declined }
