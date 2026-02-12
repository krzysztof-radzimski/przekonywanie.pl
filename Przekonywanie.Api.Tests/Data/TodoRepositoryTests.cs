/*=====================================================================================

	Przekonywanie.Api.Tests
        Testy jednostkowe TodoRepository weryfikujące operacje CRUD na in-memory storage.
	(C)2009-2026 ABC PRO sp. z o.o.
	Wszelkie prawa zastrzeżone.
	http://abcpro.pl

	Autor: (C)2009-2026 ITORG Krzysztof Radzimski
	http://itorg.pl

  ===================================================================================*/

using Przekonywanie.Api.Data;
using Przekonywanie.Shared.Models;

namespace Przekonywanie.Api.Tests.Data;

public class TodoRepositoryTests
{
    private readonly TodoRepository _repo = new();

    [Fact]
    public void GetAll_WhenEmpty_ShouldReturnEmptyList()
    {
        var result = _repo.GetAll();
        Assert.Empty(result);
    }

    [Fact]
    public void Create_ShouldAddItemAndReturnIt()
    {
        var item = new TodoItem { Title = "Test" };

        var created = _repo.Create(item);

        Assert.NotNull(created);
        Assert.Equal("Test", created.Title);
        Assert.NotEqual(Guid.Empty, created.Id);
    }

    [Fact]
    public void Create_WithEmptyId_ShouldAssignNewId()
    {
        var item = new TodoItem { Id = Guid.Empty, Title = "Test" };

        var created = _repo.Create(item);

        Assert.NotEqual(Guid.Empty, created.Id);
    }

    [Fact]
    public void Create_ShouldSetCreatedAt()
    {
        var item = new TodoItem { Title = "Test" };

        var created = _repo.Create(item);

        Assert.True(created.CreatedAt <= DateTime.UtcNow);
        Assert.True(created.CreatedAt > DateTime.UtcNow.AddSeconds(-5));
    }

    [Fact]
    public void GetAll_AfterCreating_ShouldReturnItems()
    {
        _repo.Create(new TodoItem { Title = "First" });
        _repo.Create(new TodoItem { Title = "Second" });

        var result = _repo.GetAll();

        Assert.Equal(2, result.Count);
    }

    [Fact]
    public void GetAll_ShouldReturnOrderedByCreatedAtDescending()
    {
        var first = _repo.Create(new TodoItem { Title = "First" });
        var second = _repo.Create(new TodoItem { Title = "Second" });

        var result = _repo.GetAll();

        Assert.Equal("Second", result[0].Title);
        Assert.Equal("First", result[1].Title);
    }

    [Fact]
    public void GetById_WhenExists_ShouldReturnItem()
    {
        var created = _repo.Create(new TodoItem { Title = "Test" });

        var found = _repo.GetById(created.Id);

        Assert.NotNull(found);
        Assert.Equal(created.Id, found.Id);
        Assert.Equal("Test", found.Title);
    }

    [Fact]
    public void GetById_WhenNotExists_ShouldReturnNull()
    {
        var found = _repo.GetById(Guid.NewGuid());

        Assert.Null(found);
    }

    [Fact]
    public void Update_WhenExists_ShouldUpdateAndReturnItem()
    {
        var created = _repo.Create(new TodoItem { Title = "Original" });
        created.Title = "Updated";
        created.IsCompleted = true;

        var updated = _repo.Update(created);

        Assert.NotNull(updated);
        Assert.Equal("Updated", updated.Title);
        Assert.True(updated.IsCompleted);
        Assert.NotNull(updated.UpdatedAt);
    }

    [Fact]
    public void Update_WhenNotExists_ShouldReturnNull()
    {
        var item = new TodoItem { Id = Guid.NewGuid(), Title = "NonExistent" };

        var result = _repo.Update(item);

        Assert.Null(result);
    }

    [Fact]
    public void Delete_WhenExists_ShouldReturnTrueAndRemoveItem()
    {
        var created = _repo.Create(new TodoItem { Title = "ToDelete" });

        var deleted = _repo.Delete(created.Id);

        Assert.True(deleted);
        Assert.Null(_repo.GetById(created.Id));
    }

    [Fact]
    public void Delete_WhenNotExists_ShouldReturnFalse()
    {
        var deleted = _repo.Delete(Guid.NewGuid());

        Assert.False(deleted);
    }
}
