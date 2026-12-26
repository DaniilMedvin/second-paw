using System.ComponentModel.DataAnnotations;
using SecondPaw.Api.Photos;

namespace SecondPaw.Api.Pets;

public record PetSummary(
    int Id,
    string Name,
    Species Species,
    Sex Sex,
    PetSize Size,
    DateOnly BirthDate,
    bool GoodWithKids,
    bool GoodWithDogs,
    bool GoodWithCats,
    string Summary,
    PetStatus Status,
    PhotoResponse? Photo);

public record PetDetails(
    int Id,
    string Name,
    Species Species,
    Sex Sex,
    PetSize Size,
    DateOnly BirthDate,
    bool GoodWithKids,
    bool GoodWithDogs,
    bool GoodWithCats,
    string Summary,
    PetStatus Status,
    PhotoResponse? Photo,
    string Story,
    string Care,
    IReadOnlyList<PhotoResponse> Photos);

public record SavePetRequest(
    [Required(ErrorMessage = "Напишите кличку"), StringLength(40, ErrorMessage = "Не длиннее 40 символов")] string Name,
    [Required(ErrorMessage = "Выберите вид")] Species? Species,
    [Required(ErrorMessage = "Выберите пол")] Sex? Sex,
    [Required(ErrorMessage = "Выберите размер")] PetSize? Size,
    [Required(ErrorMessage = "Укажите дату рождения")] DateOnly? BirthDate,
    bool GoodWithKids,
    bool GoodWithDogs,
    bool GoodWithCats,
    [Required(ErrorMessage = "Опишите питомца одной фразой"), StringLength(140, ErrorMessage = "Не длиннее 140 символов")] string Summary,
    [Required(ErrorMessage = "Расскажите историю"), StringLength(2000, ErrorMessage = "Не длиннее 2000 символов")] string Story,
    [Required(ErrorMessage = "Напишите о здоровье и уходе"), StringLength(1000, ErrorMessage = "Не длиннее 1000 символов")] string Care);

public record SetPetStatusRequest([Required(ErrorMessage = "Выберите статус")] PetStatus? Status);
