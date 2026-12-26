using System.Linq.Expressions;
using Microsoft.EntityFrameworkCore;
using SecondPaw.Api.Data;
using SecondPaw.Api.Pets;

namespace SecondPaw.Api.Adoption;

public static class AdoptionEndpoints
{
    public const string RateLimit = "adoption";

    public static void MapAdoptionEndpoints(this IEndpointRouteBuilder api) =>
        api.MapPost("/pets/{petId:int}/requests", CreateAsync).AllowAnonymous().RequireRateLimiting(RateLimit);

    public static void MapAdminAdoptionEndpoints(this IEndpointRouteBuilder admin)
    {
        admin.MapGet("/requests", ListAsync);
        admin.MapPut("/requests/{id:int}/status", MoveAsync);
        admin.MapPut("/requests/{id:int}/note", SaveNoteAsync);
    }

    private static async Task<IResult> CreateAsync(
        int petId, CreateAdoptionRequest request, AppDbContext db, TimeProvider time, CancellationToken ct)
    {
        Pet? pet = await db.Pets.AsNoTracking().FirstOrDefaultAsync(p => p.Id == petId, ct);
        if (pet is null)
        {
            return Results.NotFound();
        }
        if (pet.Status != PetStatus.LookingForHome)
        {
            return Results.Problem($"{pet.Name} сейчас не принимает новые анкеты", statusCode: 409);
        }

        var created = new AdoptionRequest
        {
            PetId = petId,
            Name = request.Name.Trim(),
            Phone = request.Phone.Trim(),
            Email = request.Email.Trim(),
            Housing = request.Housing!.Value,
            HasKids = request.HasKids,
            HasPets = request.HasPets,
            About = request.About.Trim(),
            CreatedAt = time.GetUtcNow()
        };
        db.Requests.Add(created);
        await db.SaveChangesAsync(ct);
        return Results.Json(new AdoptionCreated(created.Id), statusCode: StatusCodes.Status201Created);
    }

    private static async Task<IResult> ListAsync(AppDbContext db, CancellationToken ct) =>
        Results.Ok(await db.Requests.AsNoTracking()
            .OrderByDescending(r => r.CreatedAt).ThenByDescending(r => r.Id)
            .Select(ToResponse).ToListAsync(ct));

    private static async Task<IResult> MoveAsync(
        int id, MoveRequestRequest body, AppDbContext db, CancellationToken ct)
    {
        AdoptionRequest? request = await db.Requests
            .Include(r => r.Pet!).ThenInclude(p => p.Requests)
            .FirstOrDefaultAsync(r => r.Id == id, ct);
        if (request is null)
        {
            return Results.NotFound();
        }

        AdoptionRules.MoveRequest(request.Pet!, request, body.Status!.Value);
        await db.SaveChangesAsync(ct);
        return Results.NoContent();
    }

    private static async Task<IResult> SaveNoteAsync(int id, SaveNoteRequest body, AppDbContext db, CancellationToken ct)
    {
        AdoptionRequest? request = await db.Requests.FindAsync([id], ct);
        if (request is null)
        {
            return Results.NotFound();
        }

        request.Note = body.Note?.Trim() ?? "";
        await db.SaveChangesAsync(ct);
        return Results.NoContent();
    }

    private static readonly Expression<Func<AdoptionRequest, AdoptionRequestResponse>> ToResponse = r =>
        new AdoptionRequestResponse(
            r.Id, r.PetId, r.Pet!.Name, r.Pet.Status, r.Name, r.Phone, r.Email, r.Housing,
            r.HasKids, r.HasPets, r.About, r.Status, r.Note, r.CreatedAt);
}
