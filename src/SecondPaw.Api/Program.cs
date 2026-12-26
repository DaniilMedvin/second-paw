using System.Text.Json;
using System.Text.Json.Serialization;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;
using Microsoft.Extensions.Options;
using SecondPaw.Api.Adoption;
using SecondPaw.Api.Data;
using SecondPaw.Api.Pets;
using SecondPaw.Api.Photos;
using SecondPaw.Api.Staff;

var builder = WebApplication.CreateBuilder(args);

// EF Core на PostgreSQL, имена таблиц и колонок в snake_case
builder.Services.AddDbContext<AppDbContext>((sp, options) => options
    .UseNpgsql(sp.GetRequiredService<IConfiguration>().GetConnectionString("Postgres")
        ?? throw new InvalidOperationException("Нет строки подключения ConnectionStrings:Postgres"))
    .UseSnakeCaseNamingConvention());

// JSON: перечисления строками в camelCase
builder.Services.ConfigureHttpJsonOptions(options =>
    options.SerializerOptions.Converters.Add(new JsonStringEnumConverter(JsonNamingPolicy.CamelCase, allowIntegerValues: false)));
builder.Services.AddSingleton(sp =>
    sp.GetRequiredService<IOptions<Microsoft.AspNetCore.Http.Json.JsonOptions>>().Value.SerializerOptions);

// Проверка тел запросов по атрибутам, ошибки в формате problem+json
builder.Services.AddValidation();
builder.Services.AddProblemDetails();

// Вход сотрудников по cookie; для API — коды 401 и 403 вместо редиректа
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(options =>
    {
        options.Cookie.Name = "second_paw_staff";
        options.Cookie.HttpOnly = true;
        options.Cookie.SameSite = SameSiteMode.Strict;
        options.ExpireTimeSpan = TimeSpan.FromHours(12);
        options.Events.OnRedirectToLogin = context =>
        {
            context.Response.StatusCode = StatusCodes.Status401Unauthorized;
            return Task.CompletedTask;
        };
        options.Events.OnRedirectToAccessDenied = context =>
        {
            context.Response.StatusCode = StatusCodes.Status403Forbidden;
            return Task.CompletedTask;
        };
    });

// Закрыто по умолчанию: без явного AllowAnonymous эндпоинт требует вход
builder.Services.AddAuthorizationBuilder()
    .SetFallbackPolicy(new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build());
builder.Services.AddSingleton<IPasswordHasher<StaffUser>, PasswordHasher<StaffUser>>();

// Лимиты с одного адреса: перебор пароля и спам анкетами
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddPolicy(AuthEndpoints.RateLimit, http => PerAddress(http, 10));
    options.AddPolicy(AdoptionEndpoints.RateLimit, http => PerAddress(http, 5));
});

// Фото на диске, путь — Photos:Path
builder.Services.AddSingleton(sp => new PhotoStorage(sp.GetRequiredService<IConfiguration>()["Photos:Path"]!));

// Сотрудник из настроек и демо-данные при старте
builder.Services.AddScoped<Seeder>();
builder.Services.AddSingleton(TimeProvider.System);

var app = builder.Build();

// Миграции и начальные данные — до приёма запросов
using (IServiceScope scope = app.Services.CreateScope())
{
    await scope.ServiceProvider.GetRequiredService<AppDbContext>().Database.MigrateAsync();
    await scope.ServiceProvider.GetRequiredService<Seeder>().RunAsync(app.Lifetime.ApplicationStopping);
}

// Нарушенное правило или одновременная правка — ответ 409 с понятным текстом
app.UseExceptionHandler(errors => errors.Run(async context =>
{
    Exception? error = context.Features.Get<IExceptionHandlerFeature>()?.Error;
    IResult result = error switch
    {
        AdoptionException e => Results.Problem(e.Message, statusCode: 409),
        DbUpdateConcurrencyException => Results.Problem("Данные только что изменил другой сотрудник. Обновите страницу.", statusCode: 409),
        BadHttpRequestException e => Results.Problem(statusCode: e.StatusCode),
        _ => Results.Problem(statusCode: 500)
    };
    await result.ExecuteAsync(context);
}));

// Собранный фронтенд из wwwroot
app.UseDefaultFiles();
app.UseStaticFiles();

// Фото питомцев: имя файла не повторяется, поэтому кеш навсегда
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(app.Services.GetRequiredService<PhotoStorage>().Root),
    RequestPath = "/photos",
    OnPrepareResponse = context => context.Context.Response.Headers.CacheControl = "public, max-age=31536000, immutable"
});

app.UseAuthentication();
app.UseAuthorization();
app.UseRateLimiter();

RouteGroupBuilder api = app.MapGroup("/api");
api.MapPetEndpoints();
api.MapAdoptionEndpoints();
api.MapAuthEndpoints();

RouteGroupBuilder admin = api.MapGroup("/admin");
admin.MapAdminPetEndpoints();
admin.MapAdminAdoptionEndpoints();

// Неизвестный адрес API — 404, а не страница сайта
api.MapFallback(() => Results.NotFound()).AllowAnonymous();

// Остальные адреса открывает React Router
app.MapFallbackToFile("index.html").AllowAnonymous();

app.Run();

static RateLimitPartition<string> PerAddress(HttpContext http, int perMinute) =>
    RateLimitPartition.GetFixedWindowLimiter(
        http.Connection.RemoteIpAddress?.ToString() ?? "",
        _ => new FixedWindowRateLimiterOptions { PermitLimit = perMinute, Window = TimeSpan.FromMinutes(1) });

public partial class Program;
