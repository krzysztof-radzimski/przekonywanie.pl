# CLAUDE.md — Blazor WASM PWA z obsługą offline

## Cel projektu

Aplikacja webowa .NET (Blazor WebAssembly), która:
- działa w przeglądarce jak zwykła strona,
- może być zainstalowana na urządzeniu jako PWA (Progressive Web App),
- przechowuje dane lokalnie (IndexedDB) gdy brak dostępu do sieci,
- synchronizuje dane z serwerem po przywróceniu połączenia.

## Stos technologiczny

- **Frontend:** Blazor WebAssembly (.NET 8+), standalone (bez ASP.NET hosting w trybie offline)
- **Offline storage:** IndexedDB przez bibliotekę `Blazored.LocalStorage` lub `DnetIndexedDb` (wrapper na IndexedDB dla Blazor)
- **PWA:** wbudowany szablon `blazorwasm --pwa` (service worker + manifest)
- **Backend API (opcjonalnie):** ASP.NET Core Minimal API lub kontrolery, EF Core + SQL Server/PostgreSQL
- **Synchronizacja:** kolejka zmian offline → wysyłka przy powrocie online

## Struktura rozwiązania

```
Solution/
├── Przekonywanie.Client/          # Blazor WASM (PWA) — projekt standalone
│   ├── wwwroot/
│   │   ├── manifest.webmanifest
│   │   ├── service-worker.js
│   │   └── service-worker.published.js
│   ├── Services/
│   │   ├── IDataService.cs          # interfejs dostępu do danych
│   │   ├── ApiDataService.cs        # implementacja online (HTTP)
│   │   ├── LocalDataService.cs      # implementacja offline (IndexedDB)
│   │   └── SyncService.cs           # synchronizacja offline → online
│   ├── Models/
│   └── Pages/
├── Przekonywanie.Api/             # ASP.NET Core Web API (backend)
│   ├── Endpoints/
│   └── Data/
└── Przekonywanie.Shared/          # wspólne modele i kontrakty DTO
```

## Kluczowe zasady

### Tworzenie projektu
```bash
dotnet new blazorwasm -o Przekonywanie.Client --pwa
dotnet new webapi -o Przekonywanie.Api
dotnet new classlib -o Przekonywanie.Shared
```

### Wykrywanie stanu sieci
Użyj JS interop do nasłuchiwania zdarzeń `online`/`offline`:
```csharp
// NetworkStatusService.cs
[JSInvokable]
public static Task OnStatusChanged(bool isOnline) { ... }
```
W `index.html` zarejestruj listenery:
```javascript
window.addEventListener('online', () => DotNet.invokeMethodAsync('Przekonywanie.Client', 'OnStatusChanged', true));
window.addEventListener('offline', () => DotNet.invokeMethodAsync('Przekonywanie.Client', 'OnStatusChanged', false));
```

### Strategia danych offline
1. Każda operacja zapisu trafia najpierw do IndexedDB (local-first).
2. Zmiany są kolejkowane w tabeli `PendingChanges` (typ operacji, encja, timestamp).
3. Gdy sieć wraca, `SyncService` wysyła kolejkę do API w kolejności chronologicznej.
4. Konflikty rozwiązuj przez „last-write-wins" lub prezentuj użytkownikowi do wyboru.

### Service Worker
- Plik `service-worker.published.js` (nie `service-worker.js`) zawiera logikę cache'owania dla builda produkcyjnego.
- Strategia: cache-first dla zasobów statycznych, network-first dla wywołań API.
- Po deploymencie nowej wersji service worker wymusza aktualizację cache.

### Rejestracja serwisów (Program.cs)
```csharp
builder.Services.AddScoped<IDataService>(sp =>
{
    var network = sp.GetRequiredService<NetworkStatusService>();
    return network.IsOnline
        ? sp.GetRequiredService<ApiDataService>()
        : sp.GetRequiredService<LocalDataService>();
});
builder.Services.AddScoped<SyncService>();
```

### IndexedDB — preferowana biblioteka
Użyj `DnetIndexedDb` (NuGet: `DnetIndexedDb`). Definiujesz schemat bazy w C#:
```csharp
public class AppDatabase : IndexedDb
{
    public AppDatabase(IJSRuntime jsRuntime, IndexedDbOptions<AppDatabase> options)
        : base(jsRuntime, options) { }

    public IndexedDbStore<TodoItem> TodoItems { get; set; }
    public IndexedDbStore<PendingChange> PendingChanges { get; set; }
}
```

## Ograniczenia i uwagi

- Blazor WASM ładuje się wolniej przy pierwszym otwarciu (duży payload .NET runtime). Po instalacji PWA i cache'owaniu przez service workera kolejne uruchomienia są szybkie.
- IndexedDB ma limit ~50 MB w niektórych przeglądarkach bez zgody użytkownika. Dla większych danych rozważ OPFS (Origin Private File System).
- Service worker nie działa na `localhost` bez HTTPS (wyjątek: `localhost` jest traktowany jako bezpieczny origin w Chrome).
- Testuj tryb offline w DevTools → Application → Service Workers → Offline.

## Konwencje kodu

- C# 12+, nullable reference types włączone.
- Nazwy metod, zmiennych i interfejsów po angielsku.
- Komponenty Blazor: PascalCase, jeden komponent na plik.
- Serwisy rejestrowane jako `Scoped` (Blazor WASM nie ma `Singleton` per-user, ale `Scoped` = czas życia aplikacji w przeglądarce).