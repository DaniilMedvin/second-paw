using Microsoft.EntityFrameworkCore;
using SecondPaw.Api.Adoption;
using SecondPaw.Api.Data;
using SecondPaw.Api.Photos;

namespace SecondPaw.Api.Pets;

public static class AdminPetEndpoints
{
    private const int MaxPhotos = 8;

    public static void MapAdminPetEndpoints(this IEndpointRouteBuilder admin)
    {
        RouteGroupBuilder pets = admin.MapGroup("/pets");

        pets.MapPost("/", CreateAsync);
        pets.MapPut("/{id:int}", UpdateAsync);
        pets.MapDelete("/{id:int}", DeleteAsync);
        pets.MapPut("/{id:int}/status", SetStatusAsync);

        // Антифорджери-токен не нужен: cookie входа SameSite=Strict, чужой сайт её не отправит
        pets.MapPost("/{id:int}/photos", AddPhotoAsync).DisableAntiforgery()
            .WithMetadata(new Microsoft.AspNetCore.Mvc.RequestSizeLimitAttribute(PhotoStorage.MaxBytes + 64 * 1024));
        pets.MapPut("/{id:int}/photos/{photoId:int}/main", MakeMainAsync);
        pets.MapDelete("/{id:int}/photos/{photoId:int}", DeletePhotoAsync);
    }

    private static async Task<IResult> CreateAsync(
        SavePetRequest request, AppDbContext db, TimeProvider time, CancellationToken ct)
    {
        if (IsInFuture(request, time))
        {
            return FutureBirthDate();
        }

        var pet = new Pet { Name = "", Summary = "", Story = "", Care = "", CreatedAt = time.GetUtcNow() };
        Apply(request, pet);
        db.Pets.Add(pet);
        await db.SaveChangesAsync(ct);
        return Results.Created($"/api/pets/{pet.Id}", await db.FindDetailsAsync(pet.Id, ct));
    }

    private static async Task<IResult> UpdateAsync(
        int id, SavePetRequest request, AppDbContext db, TimeProvider time, CancellationToken ct)
    {
        if (IsInFuture(request, time))
        {
            return FutureBirthDate();
        }

        Pet? pet = await db.Pets.FindAsync([id], ct);
        if (pet is null)
        {
            return Results.NotFound();
        }

        Apply(request, pet);
        await db.SaveChangesAsync(ct);
        return Results.Ok(await db.FindDetailsAsync(id, ct));
    }

    private static async Task<IResult> DeleteAsync(int id, AppDbContext db, PhotoStorage storage, CancellationToken ct)
    {
        Pet? pet = await db.Pets.Include(p => p.Photos).FirstOrDefaultAsync(p => p.Id == id, ct);
        if (pet is null)
        {
            return Results.NotFound();
        }

        db.Pets.Remove(pet);
        await db.SaveChangesAsync(ct);

        // Файлы — после базы: лишний файл на диске безобиден, битая ссылка на сайте — нет
        foreach (PetPhoto photo in pet.Photos)
        {
            storage.Delete(photo.FileName);
        }
        return Results.NoContent();
    }

    private static async Task<IResult> SetStatusAsync(
        int id, SetPetStatusRequest request, AppDbContext db, CancellationToken ct)
    {
        Pet? pet = await db.Pets.Include(p => p.Requests).FirstOrDefaultAsync(p => p.Id == id, ct);
        if (pet is null)
        {
            return Results.NotFound();
        }

        AdoptionRules.SetPetStatus(pet, request.Status!.Value);
        await db.SaveChangesAsync(ct);
        return Results.Ok(await db.FindDetailsAsync(id, ct));
    }

    private static async Task<IResult> AddPhotoAsync(
        int id, IFormFile file, AppDbContext db, PhotoStorage storage, CancellationToken ct)
    {
        Pet? pet = await db.Pets.Include(p => p.Photos).FirstOrDefaultAsync(p => p.Id == id, ct);
        if (pet is null)
        {
            return Results.NotFound();
        }
        if (pet.Photos.Count >= MaxPhotos)
        {
            return Results.Problem($"У питомца уже {MaxPhotos} фото. Удалите лишнее.", statusCode: 409);
        }

        await using Stream stream = file.OpenReadStream();
        string? fileName = await storage.SaveAsync(stream, ct);
        if (fileName is null)
        {
            return Results.ValidationProblem(new Dictionary<string, string[]>
            {
                ["file"] = ["Не получилось прочитать картинку. Подойдёт JPEG, PNG или WebP до 10 МБ."]
            });
        }

        pet.Photos.Add(new PetPhoto
        {
            FileName = fileName,
            Position = pet.Photos.Select(p => p.Position).DefaultIfEmpty(-1).Max() + 1
        });
        await db.SaveChangesAsync(ct);
        return Results.Ok(await db.FindDetailsAsync(id, ct));
    }

    private static async Task<IResult> MakeMainAsync(int id, int photoId, AppDbContext db, CancellationToken ct)
    {
        List<PetPhoto> photos = await db.Photos.Where(p => p.PetId == id).ToListAsync(ct);
        PetPhoto? photo = photos.Find(p => p.Id == photoId);
        if (photo is null)
        {
            return Results.NotFound();
        }

        photo.Position = photos.Min(p => p.Position) - 1;
        await db.SaveChangesAsync(ct);
        return Results.Ok(await db.FindDetailsAsync(id, ct));
    }

    private static async Task<IResult> DeletePhotoAsync(
        int id, int photoId, AppDbContext db, PhotoStorage storage, CancellationToken ct)
    {
        PetPhoto? photo = await db.Photos.FirstOrDefaultAsync(p => p.Id == photoId && p.PetId == id, ct);
        if (photo is null)
        {
            return Results.NotFound();
        }

        db.Photos.Remove(photo);
        await db.SaveChangesAsync(ct);
        storage.Delete(photo.FileName);
        return Results.Ok(await db.FindDetailsAsync(id, ct));
    }

    private static bool IsInFuture(SavePetRequest request, TimeProvider time) =>
        request.BirthDate > DateOnly.FromDateTime(time.GetUtcNow().UtcDateTime).AddDays(1);

    private static IResult FutureBirthDate() =>
        Results.ValidationProblem(new Dictionary<string, string[]> { ["birthDate"] = ["Дата ещё не наступила"] });

    private static void Apply(SavePetRequest request, Pet pet)
    {
        pet.Name = request.Name.Trim();
        pet.Species = request.Species!.Value;
        pet.Sex = request.Sex!.Value;
        pet.Size = request.Size!.Value;
        pet.BirthDate = request.BirthDate!.Value;
        pet.GoodWithKids = request.GoodWithKids;
        pet.GoodWithDogs = request.GoodWithDogs;
        pet.GoodWithCats = request.GoodWithCats;
        pet.Summary = request.Summary.Trim();
        pet.Story = request.Story.Trim();
        pet.Care = request.Care.Trim();
    }
}
