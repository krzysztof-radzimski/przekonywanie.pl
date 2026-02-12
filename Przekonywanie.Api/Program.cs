/*=====================================================================================

	Przekonywanie.Api
        Punkt wejścia aplikacji API z konfiguracją Serilog, Swagger i middleware.
	(C)2009-2026 ABC PRO sp. z o.o.
	Wszelkie prawa zastrzeżone.
	http://abcpro.pl

	Autor: (C)2009-2026 ITORG Krzysztof Radzimski
	http://itorg.pl

  ===================================================================================*/

using Przekonywanie.Api.Data;
using Przekonywanie.Api.Endpoints;
using Przekonywanie.Api.Middleware;
using Serilog;

Log.Logger = new LoggerConfiguration()
    .MinimumLevel.Information()
    .MinimumLevel.Override("Microsoft.AspNetCore", Serilog.Events.LogEventLevel.Warning)
    .Enrich.FromLogContext()
    .WriteTo.Console(outputTemplate: "[{Timestamp:HH:mm:ss} {Level:u3}] {Message:lj}{NewLine}{Exception}")
    .WriteTo.File("logs/api-.log",
        rollingInterval: RollingInterval.Day,
        outputTemplate: "{Timestamp:yyyy-MM-dd HH:mm:ss.fff zzz} [{Level:u3}] {Message:lj}{NewLine}{Exception}")
    .CreateLogger();

try
{
    Log.Information("Starting Przekonywanie.pl API");

    var builder = WebApplication.CreateBuilder(args);

    builder.Host.UseSerilog();

    builder.Services.AddOpenApi();
    builder.Services.AddSwaggerGen(options =>
    {
        options.SwaggerDoc("v1", new Microsoft.OpenApi.Models.OpenApiInfo
        {
            Title = "Przekonywanie.pl API",
            Version = "v1",
            Description = "API backend for Przekonywanie.pl PWA application"
        });
    });
    builder.Services.AddSingleton<TodoRepository>();
    builder.Services.AddTransient<GlobalExceptionHandler>();

    builder.Services.AddCors(options =>
    {
        options.AddDefaultPolicy(policy =>
        {
            policy.AllowAnyOrigin()
                  .AllowAnyMethod()
                  .AllowAnyHeader();
        });
    });

    var app = builder.Build();

    app.UseMiddleware<GlobalExceptionHandler>();
    app.UseSerilogRequestLogging();

    if (app.Environment.IsDevelopment())
    {
        app.MapOpenApi();
        app.UseSwagger();
        app.UseSwaggerUI(options =>
        {
            options.SwaggerEndpoint("/swagger/v1/swagger.json", "Przekonywanie.pl API v1");
        });
    }

    app.UseHttpsRedirection();
    app.UseCors();

    app.MapTodoEndpoints();

    app.Run();
}
catch (Exception ex)
{
    Log.Fatal(ex, "API terminated unexpectedly");
}
finally
{
    Log.CloseAndFlush();
}

public partial class Program { }
