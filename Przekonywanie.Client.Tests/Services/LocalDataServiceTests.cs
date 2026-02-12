/*=====================================================================================

	Przekonywanie.Client.Tests
        Testy jednostkowe LocalDataService weryfikujące operacje CRUD na IndexedDB.
	(C)2009-2026 ABC PRO sp. z o.o.
	Wszelkie prawa zastrzeżone.
	http://abcpro.pl

	Autor: (C)2009-2026 ITORG Krzysztof Radzimski
	http://itorg.pl

  ===================================================================================*/

using System.Text.Json;
using Microsoft.Extensions.Logging;
using NSubstitute;
using NSubstitute.ExceptionExtensions;
using Przekonywanie.Client.Services;
using Przekonywanie.Shared.Models;

namespace Przekonywanie.Client.Tests.Services;

public class LocalDataServiceTests
{
    private readonly IAppDatabase _db;
    private readonly ILogger<LocalDataService> _logger;
    private readonly LocalDataService _sut;

    public LocalDataServiceTests()
    {
        _db = Substitute.For<IAppDatabase>();
        _logger = Substitute.For<ILogger<LocalDataService>>();
        _sut = new LocalDataService(_db, _logger);
    }

    // --- GetAllAsync ---

    [Fact]
    public async Task GetAllAsync_ShouldReturnItemsFromIndexedDb()
    {
        var items = new List<TodoItem>
        {
            new() { Title = "Item 1" },
            new() { Title = "Item 2" }
        };
        _db.GetAll<TodoItem>("todoItems")
            .Returns(new ValueTask<List<TodoItem>>(items));

        var result = await _sut.GetAllAsync();

        Assert.Equal(2, result.Count);
        Assert.Equal("Item 1", result[0].Title);
        Assert.Equal("Item 2", result[1].Title);
    }

    [Fact]
    public async Task GetAllAsync_WhenDbReturnsNull_ShouldReturnEmptyList()
    {
        _db.GetAll<TodoItem>("todoItems")
            .Returns(new ValueTask<List<TodoItem>>((List<TodoItem>)null!));

        var result = await _sut.GetAllAsync();

        Assert.NotNull(result);
        Assert.Empty(result);
    }

    [Fact]
    public async Task GetAllAsync_WhenDbReturnsEmpty_ShouldReturnEmptyList()
    {
        _db.GetAll<TodoItem>("todoItems")
            .Returns(new ValueTask<List<TodoItem>>(new List<TodoItem>()));

        var result = await _sut.GetAllAsync();

        Assert.NotNull(result);
        Assert.Empty(result);
    }

    [Fact]
    public async Task GetAllAsync_WhenDbThrows_ShouldRethrow()
    {
        _db.GetAll<TodoItem>("todoItems")
            .Returns<List<TodoItem>>(_ => throw new Exception("IndexedDB error"));

        await Assert.ThrowsAsync<Exception>(() => _sut.GetAllAsync());
    }

    // --- GetByIdAsync ---

    [Fact]
    public async Task GetByIdAsync_ShouldReturnItemFromIndexedDb()
    {
        var id = Guid.NewGuid();
        var item = new TodoItem { Id = id, Title = "Found" };
        _db.GetByKey<Guid, TodoItem>("todoItems", id)
            .Returns(new ValueTask<TodoItem>(item));

        var result = await _sut.GetByIdAsync(id);

        Assert.NotNull(result);
        Assert.Equal(id, result.Id);
        Assert.Equal("Found", result.Title);
    }

    [Fact]
    public async Task GetByIdAsync_WhenDbThrows_ShouldRethrow()
    {
        var id = Guid.NewGuid();
        _db.GetByKey<Guid, TodoItem>("todoItems", id)
            .Returns<TodoItem>(_ => throw new Exception("IndexedDB error"));

        await Assert.ThrowsAsync<Exception>(() => _sut.GetByIdAsync(id));
    }

    // --- CreateAsync ---

    [Fact]
    public async Task CreateAsync_ShouldAddItemToIndexedDb()
    {
        var item = new TodoItem { Title = "New item" };
        _db.AddItems("todoItems", Arg.Any<List<TodoItem>>())
            .Returns(new ValueTask<string>("ok"));
        _db.AddItems("pendingChanges", Arg.Any<List<PendingChange>>())
            .Returns(new ValueTask<string>("ok"));

        var result = await _sut.CreateAsync(item);

        Assert.Equal(item.Id, result.Id);
        Assert.Equal("New item", result.Title);
        await _db.Received(1).AddItems("todoItems", Arg.Is<List<TodoItem>>(l => l.Count == 1 && l[0].Id == item.Id));
    }

    [Fact]
    public async Task CreateAsync_ShouldEnqueueCreateChange()
    {
        var item = new TodoItem { Title = "New item" };
        _db.AddItems("todoItems", Arg.Any<List<TodoItem>>())
            .Returns(new ValueTask<string>("ok"));
        _db.AddItems("pendingChanges", Arg.Any<List<PendingChange>>())
            .Returns(new ValueTask<string>("ok"));

        await _sut.CreateAsync(item);

        await _db.Received(1).AddItems("pendingChanges",
            Arg.Is<List<PendingChange>>(l =>
                l.Count == 1 &&
                l[0].Operation == ChangeOperation.Create &&
                l[0].EntityType == nameof(TodoItem) &&
                l[0].EntityId == item.Id));
    }

    [Fact]
    public async Task CreateAsync_PendingChangeShouldContainSerializedEntity()
    {
        var item = new TodoItem { Title = "Serialized" };
        _db.AddItems("todoItems", Arg.Any<List<TodoItem>>())
            .Returns(new ValueTask<string>("ok"));
        _db.AddItems("pendingChanges", Arg.Any<List<PendingChange>>())
            .Returns(new ValueTask<string>("ok"));

        await _sut.CreateAsync(item);

        await _db.Received(1).AddItems("pendingChanges",
            Arg.Is<List<PendingChange>>(l =>
                l[0].SerializedEntity.Contains("Serialized")));
    }

    [Fact]
    public async Task CreateAsync_WhenDbThrows_ShouldRethrow()
    {
        var item = new TodoItem { Title = "Fail" };
        _db.AddItems("todoItems", Arg.Any<List<TodoItem>>())
            .Returns<string>(_ => throw new Exception("IndexedDB error"));

        await Assert.ThrowsAsync<Exception>(() => _sut.CreateAsync(item));
    }

    // --- UpdateAsync ---

    [Fact]
    public async Task UpdateAsync_ShouldUpdateItemInIndexedDb()
    {
        var item = new TodoItem { Title = "Updated" };
        _db.UpdateItems("todoItems", Arg.Any<List<TodoItem>>())
            .Returns(new ValueTask<string>("ok"));
        _db.AddItems("pendingChanges", Arg.Any<List<PendingChange>>())
            .Returns(new ValueTask<string>("ok"));

        var result = await _sut.UpdateAsync(item);

        Assert.Equal(item.Id, result.Id);
        await _db.Received(1).UpdateItems("todoItems", Arg.Is<List<TodoItem>>(l => l.Count == 1 && l[0].Id == item.Id));
    }

    [Fact]
    public async Task UpdateAsync_ShouldSetUpdatedAt()
    {
        var item = new TodoItem { Title = "Updated" };
        var before = DateTime.UtcNow;
        _db.UpdateItems("todoItems", Arg.Any<List<TodoItem>>())
            .Returns(new ValueTask<string>("ok"));
        _db.AddItems("pendingChanges", Arg.Any<List<PendingChange>>())
            .Returns(new ValueTask<string>("ok"));

        var result = await _sut.UpdateAsync(item);

        Assert.NotNull(result.UpdatedAt);
        Assert.True(result.UpdatedAt >= before);
    }

    [Fact]
    public async Task UpdateAsync_ShouldEnqueueUpdateChange()
    {
        var item = new TodoItem { Title = "Updated" };
        _db.UpdateItems("todoItems", Arg.Any<List<TodoItem>>())
            .Returns(new ValueTask<string>("ok"));
        _db.AddItems("pendingChanges", Arg.Any<List<PendingChange>>())
            .Returns(new ValueTask<string>("ok"));

        await _sut.UpdateAsync(item);

        await _db.Received(1).AddItems("pendingChanges",
            Arg.Is<List<PendingChange>>(l =>
                l.Count == 1 &&
                l[0].Operation == ChangeOperation.Update &&
                l[0].EntityId == item.Id));
    }

    [Fact]
    public async Task UpdateAsync_WhenDbThrows_ShouldRethrow()
    {
        var item = new TodoItem { Title = "Fail" };
        _db.UpdateItems("todoItems", Arg.Any<List<TodoItem>>())
            .Returns<string>(_ => throw new Exception("IndexedDB error"));

        await Assert.ThrowsAsync<Exception>(() => _sut.UpdateAsync(item));
    }

    // --- DeleteAsync ---

    [Fact]
    public async Task DeleteAsync_ShouldDeleteItemFromIndexedDb()
    {
        var id = Guid.NewGuid();
        _db.DeleteByKey<Guid>("todoItems", id)
            .Returns(new ValueTask<string>("ok"));
        _db.AddItems("pendingChanges", Arg.Any<List<PendingChange>>())
            .Returns(new ValueTask<string>("ok"));

        await _sut.DeleteAsync(id);

        await _db.Received(1).DeleteByKey<Guid>("todoItems", id);
    }

    [Fact]
    public async Task DeleteAsync_ShouldEnqueueDeleteChange()
    {
        var id = Guid.NewGuid();
        _db.DeleteByKey<Guid>("todoItems", id)
            .Returns(new ValueTask<string>("ok"));
        _db.AddItems("pendingChanges", Arg.Any<List<PendingChange>>())
            .Returns(new ValueTask<string>("ok"));

        await _sut.DeleteAsync(id);

        await _db.Received(1).AddItems("pendingChanges",
            Arg.Is<List<PendingChange>>(l =>
                l.Count == 1 &&
                l[0].Operation == ChangeOperation.Delete &&
                l[0].EntityId == id));
    }

    [Fact]
    public async Task DeleteAsync_WhenDbThrows_ShouldRethrow()
    {
        var id = Guid.NewGuid();
        _db.DeleteByKey<Guid>("todoItems", id)
            .Returns<string>(_ => throw new Exception("IndexedDB error"));

        await Assert.ThrowsAsync<Exception>(() => _sut.DeleteAsync(id));
    }
}
