using System.ComponentModel.DataAnnotations;
using SecondPaw.Api.Pets;

namespace SecondPaw.Api.Adoption;

public record CreateAdoptionRequest(
    [Required(ErrorMessage = "Напишите, как к вам обращаться"), StringLength(80, ErrorMessage = "Не длиннее 80 символов")] string Name,
    [Required(ErrorMessage = "Оставьте телефон"), RegularExpression(@"\+?[\d\s()\-]{9,20}", ErrorMessage = "Проверьте номер телефона")] string Phone,
    [Required(ErrorMessage = "Оставьте почту"), RegularExpression(@"[^@\s]+@[^@\s]+\.[^@\s]+", ErrorMessage = "Проверьте адрес почты"), StringLength(120, ErrorMessage = "Не длиннее 120 символов")] string Email,
    [Required(ErrorMessage = "Выберите, где вы живёте")] Housing? Housing,
    bool HasKids,
    bool HasPets,
    [Required(ErrorMessage = "Расскажите немного о себе"), StringLength(1500, MinimumLength = 20, ErrorMessage = "От 20 до 1500 символов")] string About,
    [Range(typeof(bool), "true", "true", ErrorMessage = "Без согласия мы не сможем связаться с вами")] bool Consent);

public record AdoptionCreated(int Number);

public record MoveRequestRequest([Required(ErrorMessage = "Выберите статус")] RequestStatus? Status);

public record SaveNoteRequest([StringLength(1000, ErrorMessage = "Не длиннее 1000 символов")] string? Note);

public record AdoptionRequestResponse(
    int Id,
    int PetId,
    string PetName,
    PetStatus PetStatus,
    string Name,
    string Phone,
    string Email,
    Housing Housing,
    bool HasKids,
    bool HasPets,
    string About,
    RequestStatus Status,
    string Note,
    DateTimeOffset CreatedAt);
