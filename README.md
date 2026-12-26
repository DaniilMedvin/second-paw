# Second Paw

**English** | [Русский](README.ru.md)

A website for a fictional dog and cat shelter in Lviv. Visitors choose a pet, read honestly about its health and habits, and send an adoption form. The staff review the forms in an admin area.

**[Open the site](https://daniilmedvin.github.io/second-paw/)**

![First screen: two dogs with a yellow leash running behind them](docs/images/hero.webp)

- Filter pets by species, age, size and whether they get on with children. The filters stay in the page address, so a selection can be shared as a link.
- Each form is about one pet. Once a meeting is arranged, the pet is reserved and takes no new forms. When it goes home, its other new forms are closed.
- The staff add pets, change their status, keep notes on forms and upload photos.
- Photos are shrunk to two WebP sizes and lose their EXIF data, which may hold home coordinates.
- If two employees change the same pet at once, the second one gets a clear message instead of overwriting the first.

| Pet page | Admin area |
|---|---|
| ![A white cat with different-coloured eyes and the facts about her](docs/images/pet.webp) | ![An adoption form in the admin area](docs/images/admin.webp) |

<img src="docs/images/mobile.webp" alt="First screen on a phone" width="260">

The full version is an ASP.NET Core API with PostgreSQL and a React site. It starts with one command and opens at http://localhost:8090; the admin area is at `/admin`, login `staff`, password `second-paw-demo`:

```bash
docker compose up --build
```

The site on GitHub Pages is the same frontend without a server: `web/src/api/demo.ts` replaces the API and keeps the data in your browser, and the admin area opens with one button.

This is a demo: the shelter, its pets and contacts are made up, and nobody receives the forms. The photos are from Wikimedia Commons and the videos from Mixkit, see [CREDITS.md](CREDITS.md). The site is in Russian.
