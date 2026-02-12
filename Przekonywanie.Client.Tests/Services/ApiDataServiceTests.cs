/*=====================================================================================

	Przekonywanie.Client.Tests
        Testy jednostkowe ApiDataService weryfikujące komunikację HTTP z API.
	(C)2009-2026 ABC PRO sp. z o.o.
	Wszelkie prawa zastrzeżone.
	http://abcpro.pl

	Autor: (C)2009-2026 ITORG Krzysztof Radzimski
	http://itorg.pl

  ===================================================================================*/

using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.Extensions.Logging;
using NSubstitute;
using Przekonywanie.Client.Services;
using Przekonywanie.Shared.Models;

namespace Przekonywanie.Client.Tests.Services;

public class ApiDataServiceTests
{
    private readonly ILogger<ApiDataService> _logger;

    public ApiDataServiceTests()
    {
        _logger = Substitute.For<ILogger<ApiDataService>>();
    }

    private static HttpClient CreateMockHttpClient(HttpMessageHandler handler)
    {
        return new HttpClient(handler)
        {
            BaseAddress = new Uri("http://localhost/")
        };
    }

    [Fact]
    public async Task GetAllAsync_ShouldReturnItems()
    {
        var expected = new List<TodoItem>
        {
            new() { Title = "Item 1" },
            new() { Title = "Item 2" }
        };
        var handler = new MockHttpHandler(HttpStatusCode.OK, expected);
        var httpClient = CreateMockHttpClient(handler);
        var service = new ApiDataService(httpClient, _logger);

        var result = await service.GetAllAsync();

        Assert.Equal(2, result.Count);
        Assert.Equal("Item 1", result[0].Title);
    }

    [Fact]
    public async Task GetByIdAsync_ShouldReturnItem()
    {
        var expected = new TodoItem { Id = Guid.NewGuid(), Title = "Found" };
        var handler = new MockHttpHandler(HttpStatusCode.OK, expected);
        var httpClient = CreateMockHttpClient(handler);
        var service = new ApiDataService(httpClient, _logger);

        var result = await service.GetByIdAsync(expected.Id);

        Assert.NotNull(result);
        Assert.Equal("Found", result.Title);
    }

    [Fact]
    public async Task CreateAsync_ShouldReturnCreatedItem()
    {
        var item = new TodoItem { Title = "New" };
        var handler = new MockHttpHandler(HttpStatusCode.Created, item);
        var httpClient = CreateMockHttpClient(handler);
        var service = new ApiDataService(httpClient, _logger);

        var result = await service.CreateAsync(item);

        Assert.NotNull(result);
        Assert.Equal("New", result.Title);
    }

    [Fact]
    public async Task UpdateAsync_ShouldReturnUpdatedItem()
    {
        var item = new TodoItem { Id = Guid.NewGuid(), Title = "Updated" };
        var handler = new MockHttpHandler(HttpStatusCode.OK, item);
        var httpClient = CreateMockHttpClient(handler);
        var service = new ApiDataService(httpClient, _logger);

        var result = await service.UpdateAsync(item);

        Assert.NotNull(result);
        Assert.Equal("Updated", result.Title);
    }

    [Fact]
    public async Task DeleteAsync_ShouldNotThrow()
    {
        var handler = new MockHttpHandler(HttpStatusCode.NoContent);
        var httpClient = CreateMockHttpClient(handler);
        var service = new ApiDataService(httpClient, _logger);

        await service.DeleteAsync(Guid.NewGuid());
    }

    [Fact]
    public async Task GetAllAsync_WhenHttpError_ShouldThrow()
    {
        var handler = new MockHttpHandler(HttpStatusCode.InternalServerError);
        var httpClient = CreateMockHttpClient(handler);
        var service = new ApiDataService(httpClient, _logger);

        await Assert.ThrowsAsync<HttpRequestException>(() => service.GetAllAsync());
    }
}

internal class MockHttpHandler : HttpMessageHandler
{
    private readonly HttpStatusCode _statusCode;
    private readonly object? _content;

    public MockHttpHandler(HttpStatusCode statusCode, object? content = null)
    {
        _statusCode = statusCode;
        _content = content;
    }

    protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
    {
        var response = new HttpResponseMessage(_statusCode);
        if (_content is not null)
        {
            response.Content = new StringContent(
                JsonSerializer.Serialize(_content),
                System.Text.Encoding.UTF8,
                "application/json");
        }
        return Task.FromResult(response);
    }
}
