using System.Net.Http.Json;
using Przekonywanie.Shared.Models;

namespace Przekonywanie.Client.Services;

public class ApiDataService : IDataService
{
    private readonly HttpClient _httpClient;

    public ApiDataService(HttpClient httpClient)
    {
        _httpClient = httpClient;
    }

    public async Task<List<TodoItem>> GetAllAsync()
    {
        return await _httpClient.GetFromJsonAsync<List<TodoItem>>("api/todos") ?? [];
    }

    public async Task<TodoItem?> GetByIdAsync(Guid id)
    {
        return await _httpClient.GetFromJsonAsync<TodoItem>($"api/todos/{id}");
    }

    public async Task<TodoItem> CreateAsync(TodoItem item)
    {
        var response = await _httpClient.PostAsJsonAsync("api/todos", item);
        response.EnsureSuccessStatusCode();
        return await response.Content.ReadFromJsonAsync<TodoItem>() ?? item;
    }

    public async Task<TodoItem> UpdateAsync(TodoItem item)
    {
        var response = await _httpClient.PutAsJsonAsync($"api/todos/{item.Id}", item);
        response.EnsureSuccessStatusCode();
        return await response.Content.ReadFromJsonAsync<TodoItem>() ?? item;
    }

    public async Task DeleteAsync(Guid id)
    {
        var response = await _httpClient.DeleteAsync($"api/todos/{id}");
        response.EnsureSuccessStatusCode();
    }
}
