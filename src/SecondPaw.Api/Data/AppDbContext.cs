using Microsoft.EntityFrameworkCore;
using SecondPaw.Api.Adoption;
using SecondPaw.Api.Pets;
using SecondPaw.Api.Photos;
using SecondPaw.Api.Staff;

namespace SecondPaw.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Pet> Pets => Set<Pet>();
    public DbSet<PetPhoto> Photos => Set<PetPhoto>();
    public DbSet<AdoptionRequest> Requests => Set<AdoptionRequest>();
    public DbSet<StaffUser> Staff => Set<StaffUser>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        model.Entity<Pet>(pet =>
        {
            // Длины полей — как в SavePetRequest
            pet.Property(p => p.Name).HasMaxLength(40);
            pet.Property(p => p.Summary).HasMaxLength(140);
            pet.Property(p => p.Story).HasMaxLength(2000);
            pet.Property(p => p.Care).HasMaxLength(1000);

            // Версия строки: два сотрудника не назначат питомцу два знакомства
            pet.Property(p => p.Version).IsRowVersion();

            // Фото и анкеты удаляются вместе с питомцем
            pet.HasMany(p => p.Photos).WithOne().HasForeignKey(p => p.PetId).OnDelete(DeleteBehavior.Cascade);
            pet.HasMany(p => p.Requests).WithOne(r => r.Pet).HasForeignKey(r => r.PetId).OnDelete(DeleteBehavior.Cascade);
        });

        model.Entity<AdoptionRequest>(request =>
        {
            // Длины полей — как в CreateAdoptionRequest
            request.Property(r => r.Name).HasMaxLength(80);
            request.Property(r => r.Phone).HasMaxLength(20);
            request.Property(r => r.Email).HasMaxLength(120);
            request.Property(r => r.About).HasMaxLength(1500);
            request.Property(r => r.Note).HasMaxLength(1000);

            // Версия строки: анкету не разберут двое сразу
            request.Property(r => r.Version).IsRowVersion();
        });

        // Уникальный логин сотрудника
        model.Entity<StaffUser>().HasIndex(u => u.Login).IsUnique();
    }

    protected override void ConfigureConventions(ModelConfigurationBuilder conventions)
    {
        // Перечисления хранятся текстом; статус питомца — числом, по нему идёт сортировка каталога
        conventions.Properties<Species>().HaveConversion<string>().HaveMaxLength(20);
        conventions.Properties<Sex>().HaveConversion<string>().HaveMaxLength(20);
        conventions.Properties<PetSize>().HaveConversion<string>().HaveMaxLength(20);
        conventions.Properties<Housing>().HaveConversion<string>().HaveMaxLength(20);
        conventions.Properties<RequestStatus>().HaveConversion<string>().HaveMaxLength(20);
    }
}
