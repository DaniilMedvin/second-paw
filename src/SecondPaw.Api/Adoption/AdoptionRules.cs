using SecondPaw.Api.Pets;

namespace SecondPaw.Api.Adoption;

public class AdoptionException(string message) : Exception(message);

/// <summary>Статус питомца и статусы его анкет меняются только вместе</summary>
public static class AdoptionRules
{
    public static void MoveRequest(Pet pet, AdoptionRequest request, RequestStatus target)
    {
        switch (request.Status, target)
        {
            case (RequestStatus.New, RequestStatus.Meeting):
                if (pet.Status != PetStatus.LookingForHome)
                {
                    throw new AdoptionException($"{pet.Name}: знакомство уже назначено или питомец дома");
                }
                request.Status = RequestStatus.Meeting;
                pet.Status = PetStatus.Meeting;
                break;

            case (RequestStatus.Meeting, RequestStatus.Approved):
                SetPetStatus(pet, PetStatus.Home);
                break;

            case (RequestStatus.Meeting, RequestStatus.Declined):
                request.Status = RequestStatus.Declined;
                pet.Status = PetStatus.LookingForHome;
                break;

            case (RequestStatus.New, RequestStatus.Declined):
                request.Status = RequestStatus.Declined;
                break;

            case (RequestStatus.Declined, RequestStatus.New):
                request.Status = RequestStatus.New;
                break;

            default:
                throw new AdoptionException("Анкету уже разобрали. Обновите страницу.");
        }
    }

    public static void SetPetStatus(Pet pet, PetStatus status)
    {
        pet.Status = status;

        foreach (AdoptionRequest request in pet.Requests)
        {
            request.Status = (status, request.Status) switch
            {
                (PetStatus.LookingForHome, RequestStatus.Meeting) => RequestStatus.New,
                (PetStatus.Home, RequestStatus.Meeting) => RequestStatus.Approved,
                (PetStatus.Home, RequestStatus.New) => RequestStatus.Declined,
                _ => request.Status
            };
        }
    }
}
