using Przekonywanie.Api.Data;
using Przekonywanie.Shared.Models;

namespace Przekonywanie.Api.Endpoints;

public static class TodoEndpoints
{
    public static void MapTodoEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/todos");

        group.MapGet("/", (TodoRepository repo) => Results.Ok(repo.GetAll()));

        group.MapGet("/{id:guid}", (Guid id, TodoRepository repo) =>
        {
            var item = repo.GetById(id);
            return item is not null ? Results.Ok(item) : Results.NotFound();
        });

        group.MapPost("/", (TodoItem item, TodoRepository repo) =>
        {
            var created = repo.Create(item);
            return Results.Created($"/api/todos/{created.Id}", created);
        });

        group.MapPut("/{id:guid}", (Guid id, TodoItem item, TodoRepository repo) =>
        {
            item.Id = id;
            var updated = repo.Update(item);
            return updated is not null ? Results.Ok(updated) : Results.NotFound();
        });

        group.MapDelete("/{id:guid}", (Guid id, TodoRepository repo) =>
        {
            return repo.Delete(id) ? Results.NoContent() : Results.NotFound();
        });
    }
}
