/*=====================================================================================

	Przekonywanie.Shared.Tests
        Testy jednostkowe modelu PendingChange i enuma ChangeOperation.
	(C)2009-2026 ABC PRO sp. z o.o.
	Wszelkie prawa zastrzeżone.
	http://abcpro.pl

	Autor: (C)2009-2026 ITORG Krzysztof Radzimski
	http://itorg.pl

  ===================================================================================*/

using Przekonywanie.Shared.Models;

namespace Przekonywanie.Shared.Tests.Models;

public class PendingChangeTests
{
    [Fact]
    public void NewPendingChange_ShouldHaveDefaultValues()
    {
        var change = new PendingChange();

        Assert.NotEqual(Guid.Empty, change.Id);
        Assert.Equal(string.Empty, change.EntityType);
        Assert.Equal(Guid.Empty, change.EntityId);
        Assert.Equal(ChangeOperation.Create, change.Operation);
        Assert.Equal(string.Empty, change.SerializedEntity);
        Assert.True(change.Timestamp <= DateTime.UtcNow);
        Assert.True(change.Timestamp > DateTime.UtcNow.AddSeconds(-5));
    }

    [Fact]
    public void NewPendingChange_ShouldGenerateUniqueIds()
    {
        var change1 = new PendingChange();
        var change2 = new PendingChange();

        Assert.NotEqual(change1.Id, change2.Id);
    }

    [Fact]
    public void PendingChange_ShouldAllowSettingProperties()
    {
        var id = Guid.NewGuid();
        var entityId = Guid.NewGuid();
        var now = DateTime.UtcNow;

        var change = new PendingChange
        {
            Id = id,
            EntityType = "TodoItem",
            EntityId = entityId,
            Operation = ChangeOperation.Update,
            SerializedEntity = "{\"title\":\"test\"}",
            Timestamp = now
        };

        Assert.Equal(id, change.Id);
        Assert.Equal("TodoItem", change.EntityType);
        Assert.Equal(entityId, change.EntityId);
        Assert.Equal(ChangeOperation.Update, change.Operation);
        Assert.Equal("{\"title\":\"test\"}", change.SerializedEntity);
        Assert.Equal(now, change.Timestamp);
    }

    [Theory]
    [InlineData(ChangeOperation.Create)]
    [InlineData(ChangeOperation.Update)]
    [InlineData(ChangeOperation.Delete)]
    public void ChangeOperation_ShouldHaveAllExpectedValues(ChangeOperation operation)
    {
        var change = new PendingChange { Operation = operation };
        Assert.Equal(operation, change.Operation);
    }
}
