# Second Paw

**English** | [Русский](README.ru.md)

A website for a fictional dog and cat shelter in Lviv: a public site, an adoption form and an admin area for the staff. The site is in Russian.

**[Open the demo](https://daniilmedvin.github.io/second-paw/)**. It runs without a server: the data stays in your browser, and the admin area opens with one button.

![First screen: two dogs with a leash running behind them](docs/images/hero.webp)

- Filters by species, age, size and "gets on with children" live in the page address, so a selection can be shared as a link.
- Each adoption form belongs to one pet. When the staff arrange a meeting, the pet is reserved and stops taking new forms. When it goes home, the other new forms are closed.
- Two employees cannot book the same pet at once: the database checks the row version and the second one gets a clear message.
- Uploaded photos are checked, rotated, shrunk to two WebP sizes and stripped of EXIF, which may hold home coordinates.

| Pet page | Admin area |
|---|---|
| ![A pet page with facts and a photo](docs/images/pet.webp) | ![An adoption form in the admin area](docs/images/admin.webp) |

<img src="docs/images/mobile.webp" alt="First screen on a phone" width="260">

## Run the full version

```bash
docker compose up --build
```

Open http://localhost:8090. The admin area is at `/admin`, login `staff`, password `second-paw-demo`. Copy `.env.example` to `.env` to change them.

For development: `docker compose up -d postgres`, then `dotnet run --project src/SecondPaw.Api` and, in `web`, `npm install && npm run dev`.

```bash
dotnet test                      # rules and API against a real PostgreSQL, needs Docker
npm test --prefix web            # filters and demo rules
```

## Stack

ASP.NET Core, EF Core, PostgreSQL, SkiaSharp, xUnit, Testcontainers, React, TypeScript, Vite, Docker Compose, GitHub Actions.

- `src/SecondPaw.Api`: the API, one folder per area. `Adoption/AdoptionRules.cs` holds the status rules.
- `web`: the site and the admin area. `src/api` has two versions of the same interface: `http.ts` for the server and `demo.ts` for the browser.
- `seed`: sample pets, forms and photos shared by both versions.

The shelter, its address and phone numbers are made up. Photos come from Wikimedia Commons and videos from Mixkit, see [CREDITS.md](CREDITS.md).
