/*=====================================================================================

	Przekonywanie.Shared.Tests
        Testy jednostkowe modelu TodoItem weryfikujące wartości domyślne i właściwości.
	(C)2009-2026 ABC PRO sp. z o.o.
	Wszelkie prawa zastrzeżone.
	http://abcpro.pl

	Autor: (C)2009-2026 ITORG Krzysztof Radzimski
	http://itorg.pl

  ===================================================================================*/

using Przekonywanie.Shared.Models;

namespace Przekonywanie.Shared.Tests.Models;

public class TodoItemTests
{
    [Fact]
    public void NewTodoItem_ShouldHaveDefaultValues()
    {
        var item = new TodoItem();

        Assert.NotEqual(Guid.Empty, item.Id);
        Assert.Equal(string.Empty, item.Title);
        Assert.Null(item.Description);
        Assert.False(item.IsCompleted);
        Assert.Null(item.UpdatedAt);
        Assert.True(item.CreatedAt <= DateTime.UtcNow);
        Assert.True(item.CreatedAt > DateTime.UtcNow.AddSeconds(-5));
    }

    [Fact]
    public void NewTodoItem_ShouldGenerateUniqueIds()
    {
        var item1 = new TodoItem();
        var item2 = new TodoItem();

        Assert.NotEqual(item1.Id, item2.Id);
    }

    [Fact]
    public void TodoItem_ShouldAllowSettingProperties()
    {
        var id = Guid.NewGuid();
        var now = DateTime.UtcNow;

        var item = new TodoItem
        {
            Id = id,
            Title = "Test Title",
            Description = "Test Description",
            IsCompleted = true,
            CreatedAt = now,
            UpdatedAt = now
        };

        Assert.Equal(id, item.Id);
        Assert.Equal("Test Title", item.Title);
        Assert.Equal("Test Description", item.Description);
        Assert.True(item.IsCompleted);
        Assert.Equal(now, item.CreatedAt);
        Assert.Equal(now, item.UpdatedAt);
    }
}
