using System.Text.Json;
using Przekonywanie.Shared.Models;

namespace Przekonywanie.Client.Services;

public class LocalDataService : IDataService
{
    private const string TodoStoreName = "todoItems";
    private const string PendingChangesStoreName = "pendingChanges";

    private readonly AppDatabase _db;

    public LocalDataService(AppDatabase db)
    {
        _db = db;
    }

    public async Task<List<TodoItem>> GetAllAsync()
    {
        var items = await _db.GetAll<TodoItem>(TodoStoreName);
        return items ?? [];
    }

    public async Task<TodoItem?> GetByIdAsync(Guid id)
    {
        return await _db.GetByKey<Guid, TodoItem>(TodoStoreName, id);
    }

    public async Task<TodoItem> CreateAsync(TodoItem item)
    {
        await _db.AddItems(TodoStoreName, new List<TodoItem> { item });
        await EnqueueChange(item, ChangeOperation.Create);
        return item;
    }

    public async Task<TodoItem> UpdateAsync(TodoItem item)
    {
        item.UpdatedAt = DateTime.UtcNow;
        await _db.UpdateItems(TodoStoreName, new List<TodoItem> { item });
        await EnqueueChange(item, ChangeOperation.Update);
        return item;
    }

    public async Task DeleteAsync(Guid id)
    {
        await _db.DeleteByKey<Guid>(TodoStoreName, id);
        await EnqueueChange(new TodoItem { Id = id }, ChangeOperation.Delete);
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
    }
}
