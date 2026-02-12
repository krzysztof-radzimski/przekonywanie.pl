/*=====================================================================================

	Przekonywanie.Api.Tests
        Testy integracyjne endpointów REST API TodoItems z WebApplicationFactory.
	(C)2009-2026 ABC PRO sp. z o.o.
	Wszelkie prawa zastrzeżone.
	http://abcpro.pl

	Autor: (C)2009-2026 ITORG Krzysztof Radzimski
	http://itorg.pl

  ===================================================================================*/

using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc.Testing;
using Przekonywanie.Shared.Models;

namespace Przekonywanie.Api.Tests.Endpoints;

public class TodoEndpointsTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly HttpClient _client;

    public TodoEndpointsTests(WebApplicationFactory<Program> factory)
    {
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task GetAll_WhenEmpty_ShouldReturnEmptyArray()
    {
        var response = await _client.GetAsync("/api/todos");

        response.EnsureSuccessStatusCode();
        var items = await response.Content.ReadFromJsonAsync<List<TodoItem>>();
        Assert.NotNull(items);
    }

    [Fact]
    public async Task Post_ShouldCreateTodoItem()
    {
        var newItem = new TodoItem { Title = "Integration Test Item", Description = "Created in test" };

        var response = await _client.PostAsJsonAsync("/api/todos", newItem);

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var created = await response.Content.ReadFromJsonAsync<TodoItem>();
        Assert.NotNull(created);
        Assert.Equal("Integration Test Item", created.Title);
        Assert.Equal("Created in test", created.Description);
        Assert.NotEqual(Guid.Empty, created.Id);
    }

    [Fact]
    public async Task GetById_WhenNotExists_ShouldReturn404()
    {
        var response = await _client.GetAsync($"/api/todos/{Guid.NewGuid()}");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task GetById_AfterCreate_ShouldReturnItem()
    {
        var newItem = new TodoItem { Title = "GetById Test" };
        var createResponse = await _client.PostAsJsonAsync("/api/todos", newItem);
        var created = await createResponse.Content.ReadFromJsonAsync<TodoItem>();

        var response = await _client.GetAsync($"/api/todos/{created!.Id}");

        response.EnsureSuccessStatusCode();
        var found = await response.Content.ReadFromJsonAsync<TodoItem>();
        Assert.NotNull(found);
        Assert.Equal(created.Id, found.Id);
        Assert.Equal("GetById Test", found.Title);
    }

    [Fact]
    public async Task Put_WhenExists_ShouldUpdateItem()
    {
        var newItem = new TodoItem { Title = "Before Update" };
        var createResponse = await _client.PostAsJsonAsync("/api/todos", newItem);
        var created = await createResponse.Content.ReadFromJsonAsync<TodoItem>();

        created!.Title = "After Update";
        created.IsCompleted = true;
        var response = await _client.PutAsJsonAsync($"/api/todos/{created.Id}", created);

        response.EnsureSuccessStatusCode();
        var updated = await response.Content.ReadFromJsonAsync<TodoItem>();
        Assert.NotNull(updated);
        Assert.Equal("After Update", updated.Title);
        Assert.True(updated.IsCompleted);
        Assert.NotNull(updated.UpdatedAt);
    }

    [Fact]
    public async Task Put_WhenNotExists_ShouldReturn404()
    {
        var item = new TodoItem { Title = "NonExistent" };

        var response = await _client.PutAsJsonAsync($"/api/todos/{Guid.NewGuid()}", item);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Delete_WhenExists_ShouldReturn204()
    {
        var newItem = new TodoItem { Title = "To Delete" };
        var createResponse = await _client.PostAsJsonAsync("/api/todos", newItem);
        var created = await createResponse.Content.ReadFromJsonAsync<TodoItem>();

        var response = await _client.DeleteAsync($"/api/todos/{created!.Id}");

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
    }

    [Fact]
    public async Task Delete_WhenNotExists_ShouldReturn404()
    {
        var response = await _client.DeleteAsync($"/api/todos/{Guid.NewGuid()}");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task Delete_ThenGet_ShouldReturn404()
    {
        var newItem = new TodoItem { Title = "Delete Then Get" };
        var createResponse = await _client.PostAsJsonAsync("/api/todos", newItem);
        var created = await createResponse.Content.ReadFromJsonAsync<TodoItem>();

        await _client.DeleteAsync($"/api/todos/{created!.Id}");

        var getResponse = await _client.GetAsync($"/api/todos/{created.Id}");
        Assert.Equal(HttpStatusCode.NotFound, getResponse.StatusCode);
    }
}
