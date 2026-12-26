using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using SecondPaw.Api.Data;

namespace SecondPaw.Api.Staff;

public record LoginRequest(
    [Required(ErrorMessage = "Введите логин"), StringLength(60)] string Login,
    [Required(ErrorMessage = "Введите пароль"), StringLength(200)] string Password);

public record MeResponse(string Login);

public static class AuthEndpoints
{
    public const string RateLimit = "login";

    public static void MapAuthEndpoints(this IEndpointRouteBuilder api)
    {
        api.MapPost("/auth/login", LoginAsync).AllowAnonymous().RequireRateLimiting(RateLimit);
        api.MapPost("/auth/logout", (HttpContext http) => http.SignOutAsync());
        api.MapGet("/auth/me", (ClaimsPrincipal user) => new MeResponse(user.Identity!.Name!));
    }

    private static async Task<IResult> LoginAsync(
        LoginRequest request, HttpContext http, AppDbContext db, IPasswordHasher<StaffUser> hasher, CancellationToken ct)
    {
        StaffUser? user = await db.Staff.AsNoTracking().FirstOrDefaultAsync(u => u.Login == request.Login, ct);

        // Для неизвестного логина тоже считаем хеш: по времени ответа не понять, есть ли такой сотрудник
        if (user is null)
        {
            hasher.HashPassword(new StaffUser { Login = "" }, request.Password);
        }
        if (user is null ||
            hasher.VerifyHashedPassword(user, user.PasswordHash, request.Password) == PasswordVerificationResult.Failed)
        {
            return Results.Problem("Неверный логин или пароль", statusCode: StatusCodes.Status401Unauthorized);
        }

        var identity = new ClaimsIdentity(
            [new Claim(ClaimTypes.Name, user.Login)], CookieAuthenticationDefaults.AuthenticationScheme);
        await http.SignInAsync(new ClaimsPrincipal(identity));
        return Results.Ok(new MeResponse(user.Login));
    }
}
