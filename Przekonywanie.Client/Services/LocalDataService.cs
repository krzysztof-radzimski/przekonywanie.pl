/*=====================================================================================

	Przekonywanie.Client
        Serwis danych offline zapisujący dane w IndexedDB z kolejkowaniem zmian.
	(C)2009-2026 ABC PRO sp. z o.o.
	Wszelkie prawa zastrzeżone.
	http://abcpro.pl

	Autor: (C)2009-2026 ITORG Krzysztof Radzimski
	http://itorg.pl

  ===================================================================================*/

using System.Text.Json;
using Microsoft.Extensions.Logging;
using Przekonywanie.Shared.Models;

namespace Przekonywanie.Client.Services;

public class LocalDataService : IDataService
{
    private const string TodoStoreName = "todoItems";
    private const string PendingChangesStoreName = "pendingChanges";

    private readonly IAppDatabase _db;
    private readonly ILogger<LocalDataService> _logger;

    public LocalDataService(IAppDatabase db, ILogger<LocalDataService> logger)
    {
        _db = db;
        _logger = logger;
    }

    public async Task<List<TodoItem>> GetAllAsync()
    {
        try
        {
            _logger.LogInformation("Fetching all todo items from IndexedDB");
            var items = await _db.GetAll<TodoItem>(TodoStoreName);
            _logger.LogInformation("Fetched {Count} todo items from IndexedDB", items?.Count ?? 0);
            return items ?? [];
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error fetching todo items from IndexedDB");
            throw;
        }
    }

    public async Task<TodoItem?> GetByIdAsync(Guid id)
    {
        try
        {
            _logger.LogInformation("Fetching todo item {TodoId} from IndexedDB", id);
            return await _db.GetByKey<Guid, TodoItem>(TodoStoreName, id);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error fetching todo item {TodoId} from IndexedDB", id);
            throw;
        }
    }

    public async Task<TodoItem> CreateAsync(TodoItem item)
    {
        try
        {
            _logger.LogInformation("Creating todo item {TodoId} in IndexedDB", item.Id);
            await _db.AddItems(TodoStoreName, new List<TodoItem> { item });
            await EnqueueChange(item, ChangeOperation.Create);
            _logger.LogInformation("Created todo item {TodoId} in IndexedDB", item.Id);
            return item;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error creating todo item {TodoId} in IndexedDB", item.Id);
            throw;
        }
    }

    public async Task<TodoItem> UpdateAsync(TodoItem item)
    {
        try
        {
            _logger.LogInformation("Updating todo item {TodoId} in IndexedDB", item.Id);
            item.UpdatedAt = DateTime.UtcNow;
            await _db.UpdateItems(TodoStoreName, new List<TodoItem> { item });
            await EnqueueChange(item, ChangeOperation.Update);
            _logger.LogInformation("Updated todo item {TodoId} in IndexedDB", item.Id);
            return item;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating todo item {TodoId} in IndexedDB", item.Id);
            throw;
        }
    }

    public async Task DeleteAsync(Guid id)
    {
        try
        {
            _logger.LogInformation("Deleting todo item {TodoId} from IndexedDB", id);
            await _db.DeleteByKey<Guid>(TodoStoreName, id);
            await EnqueueChange(new TodoItem { Id = id }, ChangeOperation.Delete);
            _logger.LogInformation("Deleted todo item {TodoId} from IndexedDB", id);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting todo item {TodoId} from IndexedDB", id);
            throw;
        }
    }

    private async Task EnqueueChange(TodoItem entity, ChangeOperation operation)
    {
        var change = new PendingChange
        {
            EntityType = nameof(TodoItem),
            EntityId = entity.Id,
            Operation = operation,
            SerializedEntity = JsonSerializer.Serialize(entity),
            Timestamp = DateTime.UtcNow
        };
        await _db.AddItems(PendingChangesStoreName, new List<PendingChange> { change });
        _logger.LogDebug("Enqueued {Operation} change for {EntityType} {EntityId}", operation, nameof(TodoItem), entity.Id);
    }
}
