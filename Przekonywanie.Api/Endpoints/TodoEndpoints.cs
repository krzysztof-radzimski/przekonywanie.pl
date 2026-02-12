/*=====================================================================================

	Przekonywanie.Api
        Definicja endpointów REST API dla operacji CRUD na TodoItem.
	(C)2009-2026 ABC PRO sp. z o.o.
	Wszelkie prawa zastrzeżone.
	http://abcpro.pl

	Autor: (C)2009-2026 ITORG Krzysztof Radzimski
	http://itorg.pl

  ===================================================================================*/

using Przekonywanie.Api.Data;
using Przekonywanie.Shared.Models;

namespace Przekonywanie.Api.Endpoints;

public static class TodoEndpoints
{
    public static void MapTodoEndpoints(this WebApplication app)
    {
        var group = app.MapGroup("/api/todos");

        group.MapGet("/", (TodoRepository repo, ILogger<TodoRepository> logger) =>
        {
            logger.LogInformation("Getting all todo items");
            var items = repo.GetAll();
            logger.LogInformation("Retrieved {Count} todo items", items.Count);
            return Results.Ok(items);
        });

        group.MapGet("/{id:guid}", (Guid id, TodoRepository repo, ILogger<TodoRepository> logger) =>
        {
            logger.LogInformation("Getting todo item {TodoId}", id);
            var item = repo.GetById(id);
            if (item is null)
            {
                logger.LogWarning("Todo item {TodoId} not found", id);
                return Results.NotFound();
            }
            return Results.Ok(item);
        });

        group.MapPost("/", (TodoItem item, TodoRepository repo, ILogger<TodoRepository> logger) =>
        {
            logger.LogInformation("Creating todo item with title '{Title}'", item.Title);
            var created = repo.Create(item);
            logger.LogInformation("Created todo item {TodoId}", created.Id);
            return Results.Created($"/api/todos/{created.Id}", created);
        });

        group.MapPut("/{id:guid}", (Guid id, TodoItem item, TodoRepository repo, ILogger<TodoRepository> logger) =>
        {
            logger.LogInformation("Updating todo item {TodoId}", id);
            item.Id = id;
            var updated = repo.Update(item);
            if (updated is null)
            {
                logger.LogWarning("Todo item {TodoId} not found for update", id);
                return Results.NotFound();
            }
            logger.LogInformation("Updated todo item {TodoId}", id);
            return Results.Ok(updated);
        });

        group.MapDelete("/{id:guid}", (Guid id, TodoRepository repo, ILogger<TodoRepository> logger) =>
        {
            logger.LogInformation("Deleting todo item {TodoId}", id);
            if (!repo.Delete(id))
            {
                logger.LogWarning("Todo item {TodoId} not found for deletion", id);
                return Results.NotFound();
            }
            logger.LogInformation("Deleted todo item {TodoId}", id);
            return Results.NoContent();
        });
    }
}
