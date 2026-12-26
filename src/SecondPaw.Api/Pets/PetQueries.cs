using Microsoft.EntityFrameworkCore;
using SecondPaw.Api.Data;
using SecondPaw.Api.Photos;

namespace SecondPaw.Api.Pets;

public enum AgeGroup { Young, Adult, Senior }

public static class PetQueries
{
    public static IQueryable<Pet> InAgeGroup(this IQueryable<Pet> pets, AgeGroup group, DateOnly today)
    {
        DateOnly oneYearAgo = today.AddYears(-1);
        DateOnly eightYearsAgo = today.AddYears(-8);

        return group switch
        {
            AgeGroup.Young => pets.Where(p => p.BirthDate > oneYearAgo),
            AgeGroup.Adult => pets.Where(p => p.BirthDate <= oneYearAgo && p.BirthDate > eightYearsAgo),
            AgeGroup.Senior => pets.Where(p => p.BirthDate <= eightYearsAgo),
            _ => throw new ArgumentOutOfRangeException(nameof(group), group, null)
        };
    }

    public static async Task<List<PetSummary>> ToSummariesAsync(this IQueryable<Pet> pets, CancellationToken ct)
    {
        List<Pet> found = await pets.AsNoTracking()
            .Include(p => p.Photos)
            .OrderBy(p => p.Status).ThenByDescending(p => p.CreatedAt).ThenByDescending(p => p.Id)
            .ToListAsync(ct);

        return found.Select(ToSummary).ToList();
    }

    public static async Task<PetDetails?> FindDetailsAsync(this AppDbContext db, int id, CancellationToken ct)
    {
        Pet? pet = await db.Pets.AsNoTracking().Include(p => p.Photos).FirstOrDefaultAsync(p => p.Id == id, ct);
        return pet is null ? null : ToDetails(pet);
    }

    private static PetSummary ToSummary(Pet p) => new(
        p.Id, p.Name, p.Species, p.Sex, p.Size, p.BirthDate, p.GoodWithKids, p.GoodWithDogs, p.GoodWithCats,
        p.Summary, p.Status, ToPhotos(p).FirstOrDefault());

    private static PetDetails ToDetails(Pet p)
    {
        List<PhotoResponse> photos = ToPhotos(p);
        return new PetDetails(
            p.Id, p.Name, p.Species, p.Sex, p.Size, p.BirthDate, p.GoodWithKids, p.GoodWithDogs, p.GoodWithCats,
            p.Summary, p.Status, photos.FirstOrDefault(), p.Story, p.Care, photos);
    }

    private static List<PhotoResponse> ToPhotos(Pet p) =>
        p.Photos.OrderBy(x => x.Position).ThenBy(x => x.Id).Select(PhotoResponse.From).ToList();
}
