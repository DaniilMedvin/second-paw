# Фронтенд
FROM node:22-alpine AS web
WORKDIR /web
COPY seed/*.json /seed/
COPY web/package.json web/package-lock.json ./
RUN npm ci
COPY web/ ./
RUN npm run build

# Бэкенд
FROM mcr.microsoft.com/dotnet/sdk:11.0 AS build
WORKDIR /src
COPY global.json Directory.Build.props ./
COPY src/SecondPaw.Api/SecondPaw.Api.csproj src/SecondPaw.Api/
RUN dotnet restore src/SecondPaw.Api/SecondPaw.Api.csproj
COPY src/ src/
RUN dotnet publish src/SecondPaw.Api/SecondPaw.Api.csproj -c Release --no-restore -o /app

# Запуск: сайт и API в одном контейнере
FROM mcr.microsoft.com/dotnet/aspnet:11.0
WORKDIR /app
COPY --from=build /app .
COPY --from=web /web/dist wwwroot
COPY seed /seed

# Каталоги томов заранее принадлежат пользователю app, иначе Docker создаст их от root
RUN mkdir -p /data/photos /home/app/.aspnet/DataProtection-Keys && chown -R $APP_UID /data /home/app/.aspnet
USER $APP_UID
ENTRYPOINT ["dotnet", "SecondPaw.Api.dll"]
