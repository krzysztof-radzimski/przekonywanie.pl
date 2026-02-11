using Przekonywanie.Shared.Models;

namespace Przekonywanie.Client.Services;

public interface IDataService
{
    Task<List<TodoItem>> GetAllAsync();
    Task<TodoItem?> GetByIdAsync(Guid id);
    Task<TodoItem> CreateAsync(TodoItem item);
    Task<TodoItem> UpdateAsync(TodoItem item);
    Task DeleteAsync(Guid id);
}
