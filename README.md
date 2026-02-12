# Przekonywanie.pl

Aplikacja webowa zbudowana w technologii **Blazor WebAssembly** jako **Progressive Web App (PWA)** z obsługą trybu offline. Dane przechowywane lokalnie w IndexedDB synchronizują się z backendem po przywróceniu połączenia z siecią.

## Stos technologiczny

- **.NET 9.0**
- **Blazor WebAssembly** (standalone PWA)
- **ASP.NET Core Minimal API** (backend)
- **DnetIndexedDb** 2.4.1 (IndexedDB dla Blazor)
- **Serilog** (logowanie)
- **Swagger / Swashbuckle** (dokumentacja API)
- **xUnit + NSubstitute** (testy)
- **GitHub Actions** (CI/CD)

## Struktura rozwiązania

```
Przekonywanie.sln
├── Przekonywanie.Client/          # Blazor WASM (PWA) — frontend
│   ├── Pages/                     # Komponenty stron
│   ├── Services/                  # Serwisy (dane, sync, sieć)
│   └── wwwroot/                   # Zasoby statyczne, manifest, service worker
├── Przekonywanie.Api/             # ASP.NET Core Web API — backend
│   ├── Data/                      # Repozytoria danych
│   ├── Endpoints/                 # Endpointy API
│   └── Middleware/                # Middleware (obsługa błędów)
├── Przekonywanie.Shared/          # Współdzielone modele i kontrakty DTO
├── Przekonywanie.Client.Tests/    # Testy jednostkowe klienta
├── Przekonywanie.Api.Tests/       # Testy jednostkowe i integracyjne API
└── Przekonywanie.Shared.Tests/    # Testy modeli współdzielonych
```

## Wymagania

- [.NET 9.0 SDK](https://dotnet.microsoft.com/download/dotnet/9.0)
- Visual Studio 2022 (17.0+) z zainstalowanym workloadem **ASP.NET and web development**

## Uruchamianie w Visual Studio

### 1. Otwarcie rozwiązania

Otwórz plik `Przekonywanie.sln` w Visual Studio.

### 2. Uruchomienie API (backend)

1. W **Solution Explorer** kliknij prawym przyciskiem na projekt **Przekonywanie.Api**.
2. Wybierz **Set as Startup Project**.
3. Naciśnij **F5** (lub **Ctrl+F5** bez debuggera).
4. API uruchomi się domyślnie pod adresem `http://localhost:5188`.
5. W trybie Development dostępny jest Swagger UI pod adresem `http://localhost:5188/swagger`.

### 3. Uruchomienie klienta (frontend)

1. W **Solution Explorer** kliknij prawym przyciskiem na projekt **Przekonywanie.Client**.
2. Wybierz **Set as Startup Project**.
3. Naciśnij **F5** (lub **Ctrl+F5** bez debuggera).
4. Aplikacja otworzy się w przeglądarce.

### 4. Uruchomienie obu projektów jednocześnie

1. Kliknij prawym przyciskiem na rozwiązanie **Przekonywanie** w Solution Explorer.
2. Wybierz **Configure Startup Projects...** (lub **Set Startup Projects...**).
3. Zaznacz **Multiple startup projects**.
4. Ustaw **Action** na **Start** dla projektów **Przekonywanie.Api** i **Przekonywanie.Client**.
5. Kliknij **OK** i naciśnij **F5**.

## Uruchamianie z linii poleceń

### Backend API

```bash
dotnet run --project Przekonywanie.Api
```

### Frontend (Blazor WASM)

```bash
dotnet run --project Przekonywanie.Client
```

### Budowanie całego rozwiązania

```bash
dotnet build
```

### Uruchomienie testów

```bash
dotnet test
```

## Architektura offline-first

Aplikacja stosuje strategię **local-first**:

1. Operacje zapisu trafiają najpierw do **IndexedDB** (przeglądarka).
2. Zmiany kolejkowane są w tabeli `pendingChanges` (typ operacji, encja, timestamp).
3. Po przywróceniu połączenia `SyncService` wysyła kolejkę do API chronologicznie.
4. `NetworkStatusService` wykrywa stan sieci przez JS interop (`online`/`offline` events).
5. `IDataService` automatycznie przełącza się między `ApiDataService` (online) a `LocalDataService` (offline).

## API Endpoints

| Metoda | Endpoint       | Opis                  |
|--------|----------------|-----------------------|
| GET    | /api/todos     | Pobierz wszystkie     |
| GET    | /api/todos/{id}| Pobierz po ID         |
| POST   | /api/todos     | Utwórz nowy           |
| PUT    | /api/todos/{id}| Zaktualizuj           |
| DELETE | /api/todos/{id}| Usuń                  |

## CI/CD

Projekt używa **GitHub Actions**. Pipeline uruchamia się automatycznie przy push/PR na branch `main` i wykonuje:

1. Restore zależności
2. Build (Release)
3. Testy (Release)

## Licencja

Projekt prywatny.
