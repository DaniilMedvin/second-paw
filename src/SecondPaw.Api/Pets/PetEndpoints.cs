using Microsoft.EntityFrameworkCore;
using SecondPaw.Api.Data;

namespace SecondPaw.Api.Pets;

public static class PetEndpoints
{
    public static void MapPetEndpoints(this IEndpointRouteBuilder api)
    {
        api.MapGet("/pets", ListAsync).AllowAnonymous();
        api.MapGet("/pets/{id:int}", GetAsync).AllowAnonymous();
    }

    private static async Task<IResult> ListAsync(
        AppDbContext db, TimeProvider time, CancellationToken ct,
        string? species = null, string? age = null, string? size = null, bool kids = false)
    {
        IQueryable<Pet> pets = db.Pets;

        if (species is not null)
        {
            if (!TryParseName(species, out Species value))
            {
                return UnknownFilter("species");
            }
            pets = pets.Where(p => p.Species == value);
        }

        if (size is not null)
        {
            if (!TryParseName(size, out PetSize value))
            {
                return UnknownFilter("size");
            }
            pets = pets.Where(p => p.Size == value);
        }

        if (age is not null)
        {
            if (!TryParseName(age, out AgeGroup value))
            {
                return UnknownFilter("age");
            }
            pets = pets.InAgeGroup(value, DateOnly.FromDateTime(time.GetUtcNow().UtcDateTime));
        }

        if (kids)
        {
            pets = pets.Where(p => p.GoodWithKids);
        }

        // shortcut: без страниц, пока питомцев десятки; при сотнях добавить постраничную выдачу
        return Results.Ok(await pets.ToSummariesAsync(ct));
    }

    private static async Task<IResult> GetAsync(int id, AppDbContext db, CancellationToken ct) =>
        await db.FindDetailsAsync(id, ct) is { } pet ? Results.Ok(pet) : Results.NotFound();

    // Enum.TryParse принимает и числа («7»), поэтому проверяем, что значение объявлено
    private static bool TryParseName<T>(string text, out T value) where T : struct, Enum =>
        Enum.TryParse(text, ignoreCase: true, out value) && Enum.IsDefined(value);

    private static IResult UnknownFilter(string name) =>
        Results.ValidationProblem(new Dictionary<string, string[]> { [name] = ["Неизвестное значение фильтра"] });
}
