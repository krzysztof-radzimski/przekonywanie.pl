/*=====================================================================================

	Przekonywanie.Client
        Punkt wejścia aplikacji Blazor WASM PWA z konfiguracją Serilog i IndexedDB.
	(C)2009-2026 ABC PRO sp. z o.o.
	Wszelkie prawa zastrzeżone.
	http://abcpro.pl

	Autor: (C)2009-2026 ITORG Krzysztof Radzimski
	http://itorg.pl

  ===================================================================================*/

using DnetIndexedDb;
using DnetIndexedDb.Fluent;
using DnetIndexedDb.Models;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.WebAssembly.Hosting;
using Przekonywanie.Client;
using Przekonywanie.Client.Services;
using Serilog;
using Serilog.Debugging;
using Serilog.Events;

SelfLog.Enable(m => Console.Error.WriteLine(m));

Log.Logger = new LoggerConfiguration()
    .MinimumLevel.Debug()
    .MinimumLevel.Override("Microsoft", LogEventLevel.Warning)
    .Enrich.FromLogContext()
    .WriteTo.BrowserConsole()
    .CreateLogger();

try
{
    Log.Information("Starting Przekonywanie Client");

    var builder = WebAssemblyHostBuilder.CreateDefault(args);
    builder.RootComponents.Add<App>("#app");
    builder.RootComponents.Add<HeadOutlet>("head::after");

    builder.Logging.ClearProviders();
    builder.Logging.AddSerilog(dispose: true);

    builder.Services.AddScoped(sp => new HttpClient { BaseAddress = new Uri(builder.HostEnvironment.BaseAddress) });

    // IndexedDB
    builder.Services.AddIndexedDbDatabase<AppDatabase>(options =>
    {
        var model = new IndexedDbDatabaseModel()
            .WithName("PrzekonywanieDb")
            .WithVersion(1)
            .WithModelId(0);

        model.AddStore("todoItems")
            .WithAutoIncrementingKey("id")
            .AddUniqueIndex("id")
            .AddIndex("isCompleted")
            .AddIndex("createdAt");

        model.AddStore("pendingChanges")
            .WithAutoIncrementingKey("id")
            .AddUniqueIndex("id")
            .AddIndex("timestamp")
            .AddIndex("entityType");

        options.UseDatabase(model);
    });

    builder.Services.AddScoped<IAppDatabase>(sp => sp.GetRequiredService<AppDatabase>());

    // Services
    builder.Services.AddScoped<NetworkStatusService>();
    builder.Services.AddScoped<ApiDataService>();
    builder.Services.AddScoped<LocalDataService>();
    builder.Services.AddScoped<SyncService>();

    builder.Services.AddScoped<IDataService>(sp =>
    {
        var network = sp.GetRequiredService<NetworkStatusService>();
        return network.IsOnline
            ? sp.GetRequiredService<ApiDataService>()
            : sp.GetRequiredService<LocalDataService>();
    });

    var host = builder.Build();
    await host.RunAsync();
}
catch (Exception ex)
{
    Log.Fatal(ex, "Client terminated unexpectedly");
}
finally
{
    Log.CloseAndFlush();
}
