using SecondPaw.Api.Adoption;
using SecondPaw.Api.Pets;

namespace SecondPaw.Tests;

public class AdoptionRulesTests
{
    private readonly AdoptionRequest _first = NewRequest();
    private readonly AdoptionRequest _second = NewRequest();
    private readonly Pet _pet;

    public AdoptionRulesTests() =>
        _pet = new Pet { Name = "Кекс", Summary = "", Story = "", Care = "", Requests = [_first, _second] };

    [Fact]
    public void MoveRequest_ToMeeting_ReservesPet()
    {
        AdoptionRules.MoveRequest(_pet, _first, RequestStatus.Meeting);

        Assert.Equal(RequestStatus.Meeting, _first.Status);
        Assert.Equal(PetStatus.Meeting, _pet.Status);
    }

    [Fact]
    public void MoveRequest_SecondMeeting_IsRejected()
    {
        AdoptionRules.MoveRequest(_pet, _first, RequestStatus.Meeting);

        Assert.Throws<AdoptionException>(() => AdoptionRules.MoveRequest(_pet, _second, RequestStatus.Meeting));
        Assert.Equal(RequestStatus.New, _second.Status);
    }

    [Fact]
    public void MoveRequest_Approved_SendsPetHomeAndDeclinesOthers()
    {
        AdoptionRules.MoveRequest(_pet, _first, RequestStatus.Meeting);
        AdoptionRules.MoveRequest(_pet, _first, RequestStatus.Approved);

        Assert.Equal(PetStatus.Home, _pet.Status);
        Assert.Equal(RequestStatus.Approved, _first.Status);
        Assert.Equal(RequestStatus.Declined, _second.Status);
    }

    [Fact]
    public void MoveRequest_MeetingDeclined_ReturnsPetToSearch()
    {
        AdoptionRules.MoveRequest(_pet, _first, RequestStatus.Meeting);
        AdoptionRules.MoveRequest(_pet, _first, RequestStatus.Declined);

        Assert.Equal(PetStatus.LookingForHome, _pet.Status);
        Assert.Equal(RequestStatus.New, _second.Status);
    }

    [Theory]
    [InlineData(RequestStatus.New, RequestStatus.Approved)]
    [InlineData(RequestStatus.Approved, RequestStatus.Declined)]
    [InlineData(RequestStatus.Declined, RequestStatus.Meeting)]
    public void MoveRequest_ForbiddenStep_IsRejected(RequestStatus from, RequestStatus to)
    {
        _first.Status = from;

        Assert.Throws<AdoptionException>(() => AdoptionRules.MoveRequest(_pet, _first, to));
    }

    [Fact]
    public void SetPetStatus_BackToSearch_ReopensMeetingRequest()
    {
        AdoptionRules.MoveRequest(_pet, _first, RequestStatus.Meeting);

        AdoptionRules.SetPetStatus(_pet, PetStatus.LookingForHome);

        Assert.Equal(RequestStatus.New, _first.Status);
    }

    private static AdoptionRequest NewRequest() => new() { Name = "", Phone = "", Email = "", About = "" };
}
