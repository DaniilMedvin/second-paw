using System.Text.Json;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using SecondPaw.Api.Adoption;
using SecondPaw.Api.Pets;
using SecondPaw.Api.Photos;
using SecondPaw.Api.Staff;

namespace SecondPaw.Api.Data;

public class Seeder(
    AppDbContext db,
    IConfiguration config,
    IPasswordHasher<StaffUser> hasher,
    PhotoStorage storage,
    JsonSerializerOptions json,
    TimeProvider time)
{
    private record SeedPet(
        string Name, Species Species, Sex Sex, PetSize Size, int AgeMonths,
        bool Kids, bool Dogs, bool Cats, PetStatus Status, string[] Photos, string Summary, string Story, string Care);

    private record SeedRequest(
        string Pet, string Name, string Phone, string Email, Housing Housing, bool HasKids, bool HasPets,
        string About, RequestStatus Status, string Note, int HoursAgo);

    public async Task RunAsync(CancellationToken ct)
    {
        await SyncStaffAsync(ct);

        string? seedPath = config["Seed:Path"];
        if (!string.IsNullOrWhiteSpace(seedPath) && !await db.Pets.AnyAsync(ct))
        {
            await AddDemoDataAsync(seedPath, ct);
        }
    }

    // Пароль меняется там же, где задаётся: новое значение в настройках и перезапуск
    private async Task SyncStaffAsync(CancellationToken ct)
    {
        string? login = config["Staff:Login"];
        string? password = config["Staff:Password"];
        if (string.IsNullOrWhiteSpace(login) || string.IsNullOrWhiteSpace(password))
        {
            throw new InvalidOperationException("Задайте Staff:Login и Staff:Password для входа в админку");
        }

        StaffUser? user = await db.Staff.FirstOrDefaultAsync(u => u.Login == login, ct);
        if (user is null)
        {
            user = new StaffUser { Login = login };
            db.Staff.Add(user);
        }
        if (user.PasswordHash == "" ||
            hasher.VerifyHashedPassword(user, user.PasswordHash, password) == PasswordVerificationResult.Failed)
        {
            user.PasswordHash = hasher.HashPassword(user, password);
        }
        await db.SaveChangesAsync(ct);
    }

    private async Task AddDemoDataAsync(string path, CancellationToken ct)
    {
        DateTimeOffset now = time.GetUtcNow();
        DateOnly today = DateOnly.FromDateTime(now.UtcDateTime);
        SeedPet[] pets = await ReadAsync<SeedPet>(Path.Combine(path, "pets.json"), ct);
        SeedRequest[] requests = await ReadAsync<SeedRequest>(Path.Combine(path, "requests.json"), ct);

        foreach (string file in Directory.GetFiles(Path.Combine(path, "photos")))
        {
            File.Copy(file, Path.Combine(storage.Root, Path.GetFileName(file)), overwrite: true);
        }

        // По порядку файла: первые в списке — самые новые в каталоге
        db.Pets.AddRange(pets.Select((p, i) => new Pet
        {
            Name = p.Name,
            Species = p.Species,
            Sex = p.Sex,
            Size = p.Size,
            BirthDate = today.AddMonths(-p.AgeMonths),
            GoodWithKids = p.Kids,
            GoodWithDogs = p.Dogs,
            GoodWithCats = p.Cats,
            Summary = p.Summary,
            Story = p.Story,
            Care = p.Care,
            Status = p.Status,
            CreatedAt = now.AddDays(-i),
            Photos = p.Photos.Select((name, position) => new PetPhoto { FileName = name, Position = position }).ToList(),
            Requests = requests.Where(r => r.Pet == p.Name).Select(r => new AdoptionRequest
            {
                Name = r.Name,
                Phone = r.Phone,
                Email = r.Email,
                Housing = r.Housing,
                HasKids = r.HasKids,
                HasPets = r.HasPets,
                About = r.About,
                Status = r.Status,
                Note = r.Note,
                CreatedAt = now.AddHours(-r.HoursAgo)
            }).ToList()
        }));
        await db.SaveChangesAsync(ct);
    }

    private async Task<T[]> ReadAsync<T>(string file, CancellationToken ct)
    {
        await using FileStream stream = File.OpenRead(file);
        return await JsonSerializer.DeserializeAsync<T[]>(stream, json, ct)
            ?? throw new InvalidOperationException($"Пустой файл {file}");
    }
}
