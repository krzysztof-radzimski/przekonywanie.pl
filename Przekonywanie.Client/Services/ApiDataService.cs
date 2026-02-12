/*=====================================================================================

	Przekonywanie.Client
        Serwis danych online komunikujący się z API przez HTTP.
	(C)2009-2026 ABC PRO sp. z o.o.
	Wszelkie prawa zastrzeżone.
	http://abcpro.pl

	Autor: (C)2009-2026 ITORG Krzysztof Radzimski
	http://itorg.pl

  ===================================================================================*/

using System.Net.Http.Json;
using Microsoft.Extensions.Logging;
using Przekonywanie.Shared.Models;

namespace Przekonywanie.Client.Services;

public class ApiDataService : IDataService
{
    private readonly HttpClient _httpClient;
    private readonly ILogger<ApiDataService> _logger;

    public ApiDataService(HttpClient httpClient, ILogger<ApiDataService> logger)
    {
        _httpClient = httpClient;
        _logger = logger;
    }

    public async Task<List<TodoItem>> GetAllAsync()
    {
        try
        {
            _logger.LogInformation("Fetching all todo items from API");
            var items = await _httpClient.GetFromJsonAsync<List<TodoItem>>("api/todos") ?? [];
            _logger.LogInformation("Fetched {Count} todo items from API", items.Count);
            return items;
        }
        catch (HttpRequestException ex)
        {
            _logger.LogError(ex, "HTTP error fetching todo items from API");
            throw;
        }
    }

    public async Task<TodoItem?> GetByIdAsync(Guid id)
    {
        try
        {
            _logger.LogInformation("Fetching todo item {TodoId} from API", id);
            return await _httpClient.GetFromJsonAsync<TodoItem>($"api/todos/{id}");
        }
        catch (HttpRequestException ex)
        {
            _logger.LogError(ex, "HTTP error fetching todo item {TodoId} from API", id);
            throw;
        }
    }

    public async Task<TodoItem> CreateAsync(TodoItem item)
    {
        try
        {
            _logger.LogInformation("Creating todo item via API");
            var response = await _httpClient.PostAsJsonAsync("api/todos", item);
            response.EnsureSuccessStatusCode();
            var created = await response.Content.ReadFromJsonAsync<TodoItem>() ?? item;
            _logger.LogInformation("Created todo item {TodoId} via API", created.Id);
            return created;
        }
        catch (HttpRequestException ex)
        {
            _logger.LogError(ex, "HTTP error creating todo item via API");
            throw;
        }
    }

    public async Task<TodoItem> UpdateAsync(TodoItem item)
    {
        try
        {
            _logger.LogInformation("Updating todo item {TodoId} via API", item.Id);
            var response = await _httpClient.PutAsJsonAsync($"api/todos/{item.Id}", item);
            response.EnsureSuccessStatusCode();
            var updated = await response.Content.ReadFromJsonAsync<TodoItem>() ?? item;
            _logger.LogInformation("Updated todo item {TodoId} via API", item.Id);
            return updated;
        }
        catch (HttpRequestException ex)
        {
            _logger.LogError(ex, "HTTP error updating todo item {TodoId} via API", item.Id);
            throw;
        }
    }

    public async Task DeleteAsync(Guid id)
    {
        try
        {
            _logger.LogInformation("Deleting todo item {TodoId} via API", id);
            var response = await _httpClient.DeleteAsync($"api/todos/{id}");
            response.EnsureSuccessStatusCode();
            _logger.LogInformation("Deleted todo item {TodoId} via API", id);
        }
        catch (HttpRequestException ex)
        {
            _logger.LogError(ex, "HTTP error deleting todo item {TodoId} via API", id);
            throw;
        }
    }
}
