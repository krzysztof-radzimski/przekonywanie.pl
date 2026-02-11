using System.Collections.Concurrent;
using Przekonywanie.Shared.Models;

namespace Przekonywanie.Api.Data;

public class TodoRepository
{
    private readonly ConcurrentDictionary<Guid, TodoItem> _items = new();

    public List<TodoItem> GetAll() => _items.Values.OrderByDescending(x => x.CreatedAt).ToList();

    public TodoItem? GetById(Guid id) => _items.GetValueOrDefault(id);

    public TodoItem Create(TodoItem item)
    {
        if (item.Id == Guid.Empty)
            item.Id = Guid.NewGuid();

        item.CreatedAt = DateTime.UtcNow;
        _items[item.Id] = item;
        return item;
    }

    public TodoItem? Update(TodoItem item)
    {
        if (!_items.ContainsKey(item.Id))
            return null;

        item.UpdatedAt = DateTime.UtcNow;
        _items[item.Id] = item;
        return item;
    }

    public bool Delete(Guid id) => _items.TryRemove(id, out _);
}
