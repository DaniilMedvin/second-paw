using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using SkiaSharp;

namespace SecondPaw.Tests;

public class ApiTests(ApiFixture api) : IClassFixture<ApiFixture>
{
    private static readonly object Request = new
    {
        name = "Тест",
        phone = "+380 00 000 00 09",
        email = "test@mail.example",
        housing = "flat",
        hasKids = false,
        hasPets = false,
        about = "Есть время и место для питомца.",
        consent = true
    };

    [Fact]
    public async Task Pets_Filters_ReturnOnlyMatching()
    {
        JsonElement pets = await api.CreateClient().GetFromJsonAsync<JsonElement>(
            "/api/pets?species=dog&age=young&size=small&kids=true");

        JsonElement pet = Assert.Single(pets.EnumerateArray());
        Assert.Equal("Чип", pet.GetProperty("name").GetString());
    }

    [Theory]
    [InlineData("species=hamster")]
    [InlineData("size=7")]
    [InlineData("age=ancient")]
    public async Task Pets_UnknownFilter_Returns400(string query)
    {
        HttpResponseMessage response = await api.CreateClient().GetAsync($"/api/pets?{query}");

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Theory]
    [InlineData("GET", "/api/admin/requests")]
    [InlineData("POST", "/api/admin/pets")]
    [InlineData("DELETE", "/api/admin/pets/1")]
    [InlineData("GET", "/api/auth/me")]
    public async Task Admin_WithoutLogin_Returns401(string method, string path)
    {
        var request = new HttpRequestMessage(new(method), path);
        if (method == "POST")
        {
            request.Content = JsonContent.Create(new { });
        }

        HttpResponseMessage response = await api.CreateClient().SendAsync(request);

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Request_Invalid_ReturnsFieldErrors()
    {
        int id = await FindPetAsync("Дым");

        HttpResponseMessage response = await api.CreateClient().PostAsJsonAsync(
            $"/api/pets/{id}/requests",
            new { name = "", phone = "abc", email = "нет", about = "мало", consent = false });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        JsonElement errors = (await response.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("errors");
        string[] fields = errors.EnumerateObject().Select(e => e.Name.ToLowerInvariant()).Order().ToArray();
        Assert.Equal(["about", "consent", "email", "housing", "name", "phone"], fields);
    }

    [Fact]
    public async Task Request_FullPath_ReservesPetAndStopsNewRequests()
    {
        int petId = await FindPetAsync("Марс");
        HttpClient guest = api.CreateClient();
        HttpClient staff = await api.SignInAsync();

        HttpResponseMessage created = await guest.PostAsJsonAsync($"/api/pets/{petId}/requests", Request);
        Assert.Equal(HttpStatusCode.Created, created.StatusCode);
        int number = (await created.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("number").GetInt32();

        HttpResponseMessage moved = await staff.PutAsJsonAsync(
            $"/api/admin/requests/{number}/status", new { status = "meeting" });
        Assert.Equal(HttpStatusCode.NoContent, moved.StatusCode);

        JsonElement pet = await guest.GetFromJsonAsync<JsonElement>($"/api/pets/{petId}");
        Assert.Equal("meeting", pet.GetProperty("status").GetString());

        HttpResponseMessage late = await guest.PostAsJsonAsync($"/api/pets/{petId}/requests", Request);
        Assert.Equal(HttpStatusCode.Conflict, late.StatusCode);
    }

    [Fact]
    public async Task Request_TwoMeetingsAtOnce_OnlyOneWins()
    {
        int petId = await FindPetAsync("Персик");
        HttpClient staff = await api.SignInAsync();
        var numbers = new List<int>();
        for (int i = 0; i < 2; i++)
        {
            HttpResponseMessage created = await api.CreateClient().PostAsJsonAsync($"/api/pets/{petId}/requests", Request);
            numbers.Add((await created.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("number").GetInt32());
        }

        HttpResponseMessage[] moves = await Task.WhenAll(numbers.Select(n =>
            staff.PutAsJsonAsync($"/api/admin/requests/{n}/status", new { status = "meeting" })));

        Assert.Equal(
            [HttpStatusCode.NoContent, HttpStatusCode.Conflict],
            moves.Select(m => m.StatusCode).Order().ToArray());
    }

    [Fact]
    public async Task Photo_Upload_StoresTwoSizesAndDeletesThem()
    {
        HttpClient staff = await api.SignInAsync();
        int petId = await FindPetAsync("Тигра");
        using var bitmap = new SKBitmap(2400, 1200);
        byte[] jpeg = bitmap.Encode(SKEncodedImageFormat.Jpeg, 80).ToArray();

        HttpResponseMessage uploaded = await staff.PostAsync($"/api/admin/pets/{petId}/photos", FileForm(jpeg));

        Assert.Equal(HttpStatusCode.OK, uploaded.StatusCode);
        JsonElement photo = (await uploaded.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("photos")[1];
        string large = Path.Combine(api.PhotosPath, Path.GetFileName(photo.GetProperty("large").GetString()!));
        using (SKBitmap saved = SKBitmap.Decode(large))
        {
            Assert.Equal((1600, 800), (saved.Width, saved.Height));
        }

        await staff.DeleteAsync($"/api/admin/pets/{petId}/photos/{photo.GetProperty("id").GetInt32()}");
        Assert.False(File.Exists(large));
    }

    [Fact]
    public async Task Photo_NotAnImage_Returns400()
    {
        HttpClient staff = await api.SignInAsync();
        int petId = await FindPetAsync("Тигра");

        HttpResponseMessage response = await staff.PostAsync(
            $"/api/admin/pets/{petId}/photos", FileForm("<svg onload=alert(1)>"u8.ToArray()));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Pet_CreateEditDelete_Works()
    {
        HttpClient staff = await api.SignInAsync();
        var pet = new Dictionary<string, object>
        {
            ["name"] = "Новый",
            ["species"] = "cat",
            ["sex"] = "male",
            ["size"] = "small",
            ["birthDate"] = "2025-01-10",
            ["summary"] = "Коротко",
            ["story"] = "История",
            ["care"] = "Здоров"
        };

        HttpResponseMessage created = await staff.PostAsJsonAsync("/api/admin/pets", pet);
        Assert.Equal(HttpStatusCode.Created, created.StatusCode);
        int id = (await created.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetInt32();

        pet["name"] = "Новее";
        HttpResponseMessage updated = await staff.PutAsJsonAsync($"/api/admin/pets/{id}", pet);
        Assert.Equal("Новее", (await updated.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("name").GetString());

        Assert.Equal(HttpStatusCode.NoContent, (await staff.DeleteAsync($"/api/admin/pets/{id}")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await staff.GetAsync($"/api/pets/{id}")).StatusCode);
    }

    private static MultipartFormDataContent FileForm(byte[] bytes)
    {
        var file = new ByteArrayContent(bytes);
        file.Headers.ContentType = new MediaTypeHeaderValue("image/jpeg");
        return new MultipartFormDataContent { { file, "file", "photo.jpg" } };
    }

    private async Task<int> FindPetAsync(string name)
    {
        JsonElement pets = await api.CreateClient().GetFromJsonAsync<JsonElement>("/api/pets");
        return pets.EnumerateArray().First(p => p.GetProperty("name").GetString() == name).GetProperty("id").GetInt32();
    }
}
