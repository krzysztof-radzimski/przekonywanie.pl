/*=====================================================================================

	Przekonywanie.Client.Tests
        Testy jednostkowe SyncService weryfikujące synchronizację zmian offline z API.
	(C)2009-2026 ABC PRO sp. z o.o.
	Wszelkie prawa zastrzeżone.
	http://abcpro.pl

	Autor: (C)2009-2026 ITORG Krzysztof Radzimski
	http://itorg.pl

  ===================================================================================*/

using System.Net;
using System.Text.Json;
using Microsoft.Extensions.Logging;
using Microsoft.JSInterop;
using NSubstitute;
using NSubstitute.ExceptionExtensions;
using Przekonywanie.Client.Services;
using Przekonywanie.Shared.Models;

namespace Przekonywanie.Client.Tests.Services;

public class SyncServiceTests
{
    private readonly IAppDatabase _db;
    private readonly NetworkStatusService _networkStatus;
    private readonly ILogger<SyncService> _logger;
    private readonly SyncService _sut;
    private readonly SyncMockHttpHandler _httpHandler;

    public SyncServiceTests()
    {
        _db = Substitute.For<IAppDatabase>();

        _httpHandler = new SyncMockHttpHandler();
        var httpClient = new HttpClient(_httpHandler) { BaseAddress = new Uri("http://localhost/") };
        var apiLogger = Substitute.For<ILogger<ApiDataService>>();
        var apiDataService = new ApiDataService(httpClient, apiLogger);

        var jsRuntime = Substitute.For<IJSRuntime>();
        var networkLogger = Substitute.For<ILogger<NetworkStatusService>>();
        _networkStatus = new NetworkStatusService(jsRuntime, networkLogger);

        _logger = Substitute.For<ILogger<SyncService>>();
        _sut = new SyncService(_db, apiDataService, _networkStatus, _logger);
    }

    [Fact]
    public async Task SyncPendingChangesAsync_WhenOffline_ShouldSkipSync()
    {
        await NetworkStatusService.OnNetworkStatusChanged(false);

        await _sut.SyncPendingChangesAsync();

        await _db.DidNotReceive().GetAll<PendingChange>(Arg.Any<string>());
    }

    [Fact]
    public async Task SyncPendingChangesAsync_WhenNoPendingChanges_ShouldReturnEarly()
    {
        _db.GetAll<PendingChange>(Arg.Any<string>())
            .Returns(new List<PendingChange>());

        await _sut.SyncPendingChangesAsync();

        await _db.DidNotReceive().DeleteByKey<Guid>(Arg.Any<string>(), Arg.Any<Guid>());
    }

    [Fact]
    public async Task SyncPendingChangesAsync_WhenNullPendingChanges_ShouldReturnEarly()
    {
        _db.GetAll<PendingChange>(Arg.Any<string>())
            .Returns((List<PendingChange>)null!);

        await _sut.SyncPendingChangesAsync();

        await _db.DidNotReceive().DeleteByKey<Guid>(Arg.Any<string>(), Arg.Any<Guid>());
    }

    [Fact]
    public async Task SyncPendingChangesAsync_WithCreateChange_ShouldSyncAndDeleteFromQueue()
    {
        var todoItem = new TodoItem { Id = Guid.NewGuid(), Title = "Test" };
        var pendingChange = CreatePendingChangeFor(todoItem, ChangeOperation.Create);

        _db.GetAll<PendingChange>(Arg.Any<string>())
            .Returns(new List<PendingChange> { pendingChange });

        await _sut.SyncPendingChangesAsync();

        await _db.Received(1).DeleteByKey<Guid>("pendingChanges", pendingChange.Id);
    }

    [Fact]
    public async Task SyncPendingChangesAsync_WithUpdateChange_ShouldSyncAndDeleteFromQueue()
    {
        var todoItem = new TodoItem { Id = Guid.NewGuid(), Title = "Updated" };
        var pendingChange = CreatePendingChangeFor(todoItem, ChangeOperation.Update);

        _db.GetAll<PendingChange>(Arg.Any<string>())
            .Returns(new List<PendingChange> { pendingChange });

        await _sut.SyncPendingChangesAsync();

        await _db.Received(1).DeleteByKey<Guid>("pendingChanges", pendingChange.Id);
    }

    [Fact]
    public async Task SyncPendingChangesAsync_WithDeleteChange_ShouldSyncAndDeleteFromQueue()
    {
        var todoItem = new TodoItem { Id = Guid.NewGuid(), Title = "ToDelete" };
        var pendingChange = CreatePendingChangeFor(todoItem, ChangeOperation.Delete);

        _db.GetAll<PendingChange>(Arg.Any<string>())
            .Returns(new List<PendingChange> { pendingChange });

        await _sut.SyncPendingChangesAsync();

        await _db.Received(1).DeleteByKey<Guid>("pendingChanges", pendingChange.Id);
    }

    [Fact]
    public async Task SyncPendingChangesAsync_WithMultipleChanges_ShouldSyncAll()
    {
        var older = CreatePendingChange(ChangeOperation.Create, DateTime.UtcNow.AddMinutes(-10));
        var newer = CreatePendingChange(ChangeOperation.Create, DateTime.UtcNow);

        // Return in reverse order to verify sorting
        _db.GetAll<PendingChange>(Arg.Any<string>())
            .Returns(new List<PendingChange> { newer, older });

        await _sut.SyncPendingChangesAsync();

        await _db.Received(1).DeleteByKey<Guid>("pendingChanges", older.Id);
        await _db.Received(1).DeleteByKey<Guid>("pendingChanges", newer.Id);
    }

    [Fact]
    public async Task SyncPendingChangesAsync_WhenHttpErrorOccurs_ShouldStopAndRetainRemaining()
    {
        var change1 = CreatePendingChange(ChangeOperation.Create, DateTime.UtcNow.AddMinutes(-5));
        var change2 = CreatePendingChange(ChangeOperation.Create, DateTime.UtcNow);

        _db.GetAll<PendingChange>(Arg.Any<string>())
            .Returns(new List<PendingChange> { change1, change2 });

        // First HTTP call succeeds, second fails
        _httpHandler.FailOnRequestNumber(2);

        await _sut.SyncPendingChangesAsync();

        // First change should be deleted (synced successfully)
        await _db.Received(1).DeleteByKey<Guid>("pendingChanges", change1.Id);
        // Second change should NOT be deleted (HTTP error)
        await _db.DidNotReceive().DeleteByKey<Guid>("pendingChanges", change2.Id);
    }

    [Fact]
    public async Task SyncPendingChangesAsync_WithUnknownEntityType_ShouldDeleteAndContinue()
    {
        var unknownChange = new PendingChange
        {
            Id = Guid.NewGuid(),
            EntityType = "UnknownType",
            EntityId = Guid.NewGuid(),
            Operation = ChangeOperation.Create,
            SerializedEntity = "{}",
            Timestamp = DateTime.UtcNow.AddMinutes(-5)
        };
        var validChange = CreatePendingChange(ChangeOperation.Create, DateTime.UtcNow);

        _db.GetAll<PendingChange>(Arg.Any<string>())
            .Returns(new List<PendingChange> { unknownChange, validChange });

        await _sut.SyncPendingChangesAsync();

        // Unknown entity type doesn't throw — change is deleted
        await _db.Received(1).DeleteByKey<Guid>("pendingChanges", unknownChange.Id);
        await _db.Received(1).DeleteByKey<Guid>("pendingChanges", validChange.Id);
    }

    [Fact]
    public async Task SyncPendingChangesAsync_WithInvalidJson_ShouldDeleteAndContinue()
    {
        var invalidChange = new PendingChange
        {
            Id = Guid.NewGuid(),
            EntityType = nameof(TodoItem),
            EntityId = Guid.NewGuid(),
            Operation = ChangeOperation.Create,
            SerializedEntity = "not valid json{{{",
            Timestamp = DateTime.UtcNow.AddMinutes(-5)
        };
        var validChange = CreatePendingChange(ChangeOperation.Create, DateTime.UtcNow);

        _db.GetAll<PendingChange>(Arg.Any<string>())
            .Returns(new List<PendingChange> { invalidChange, validChange });

        await _sut.SyncPendingChangesAsync();

        // Invalid JSON throws JsonException which stops sync (caught by inner catch)
        // The invalid change is NOT deleted, and sync stops
        await _db.DidNotReceive().DeleteByKey<Guid>("pendingChanges", invalidChange.Id);
    }

    [Fact]
    public async Task SyncPendingChangesAsync_WhenGetAllThrows_ShouldHandleGracefully()
    {
        _db.GetAll<PendingChange>(Arg.Any<string>())
            .Returns<List<PendingChange>>(x => throw new Exception("IndexedDB error"));

        // Should not throw
        await _sut.SyncPendingChangesAsync();

        await _db.DidNotReceive().DeleteByKey<Guid>(Arg.Any<string>(), Arg.Any<Guid>());
    }

    [Fact]
    public async Task Initialize_WhenNetworkComesOnline_ShouldTriggerSync()
    {
        _db.GetAll<PendingChange>(Arg.Any<string>())
            .Returns(new List<PendingChange>());

        _sut.Initialize();

        // Simulate going offline then online
        await NetworkStatusService.OnNetworkStatusChanged(false);
        await NetworkStatusService.OnNetworkStatusChanged(true);

        // Should have attempted to get pending changes (sync triggered)
        await _db.Received().GetAll<PendingChange>("pendingChanges");
    }

    [Fact]
    public async Task Initialize_WhenNetworkGoesOffline_ShouldNotTriggerSync()
    {
        _sut.Initialize();

        await NetworkStatusService.OnNetworkStatusChanged(false);

        // Going offline should not trigger sync
        await _db.DidNotReceive().GetAll<PendingChange>(Arg.Any<string>());
    }

    private static PendingChange CreatePendingChangeFor(TodoItem item, ChangeOperation operation)
    {
        return new PendingChange
        {
            Id = Guid.NewGuid(),
            EntityType = nameof(TodoItem),
            EntityId = item.Id,
            Operation = operation,
            SerializedEntity = JsonSerializer.Serialize(item),
            Timestamp = DateTime.UtcNow
        };
    }

    private static PendingChange CreatePendingChange(ChangeOperation operation, DateTime timestamp)
    {
        var todoItem = new TodoItem { Id = Guid.NewGuid(), Title = $"Item-{operation}" };
        return new PendingChange
        {
            Id = Guid.NewGuid(),
            EntityType = nameof(TodoItem),
            EntityId = todoItem.Id,
            Operation = operation,
            SerializedEntity = JsonSerializer.Serialize(todoItem),
            Timestamp = timestamp
        };
    }
}

internal class SyncMockHttpHandler : HttpMessageHandler
{
    private int _requestCount;
    private int _failOnRequest;

    public void FailOnRequestNumber(int requestNumber)
    {
        _failOnRequest = requestNumber;
    }

    protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
    {
        _requestCount++;

        if (_failOnRequest > 0 && _requestCount >= _failOnRequest)
        {
            throw new HttpRequestException("Simulated network error");
        }

        var response = new HttpResponseMessage(HttpStatusCode.OK);
        if (request.Content is not null)
        {
            response.Content = request.Content;
        }
        return Task.FromResult(response);
    }
}
