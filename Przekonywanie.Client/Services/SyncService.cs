/*=====================================================================================

	Przekonywanie.Client
        Serwis synchronizacji danych offline z API po przywróceniu połączenia sieciowego.
	(C)2009-2026 ABC PRO sp. z o.o.
	Wszelkie prawa zastrzeżone.
	http://abcpro.pl

	Autor: (C)2009-2026 ITORG Krzysztof Radzimski
	http://itorg.pl

  ===================================================================================*/

using System.Text.Json;
using Microsoft.Extensions.Logging;
using Przekonywanie.Shared.Models;

namespace Przekonywanie.Client.Services;

public class SyncService
{
    private const string PendingChangesStoreName = "pendingChanges";

    private readonly IAppDatabase _db;
    private readonly ApiDataService _apiDataService;
    private readonly NetworkStatusService _networkStatus;
    private readonly ILogger<SyncService> _logger;

    public SyncService(IAppDatabase db, ApiDataService apiDataService, NetworkStatusService networkStatus, ILogger<SyncService> logger)
    {
        _db = db;
        _apiDataService = apiDataService;
        _networkStatus = networkStatus;
        _logger = logger;
    }

    public void Initialize()
    {
        _networkStatus.OnStatusChanged += async (isOnline) =>
        {
            _logger.LogInformation("Network status changed: {IsOnline}", isOnline);
            if (isOnline)
            {
                await SyncPendingChangesAsync();
            }
        };
    }

    public async Task SyncPendingChangesAsync()
    {
        if (!_networkStatus.IsOnline)
        {
            _logger.LogDebug("Sync skipped — offline");
            return;
        }

        try
        {
            var pendingChanges = await _db.GetAll<PendingChange>(PendingChangesStoreName);
            if (pendingChanges is null || pendingChanges.Count == 0)
            {
                _logger.LogDebug("No pending changes to sync");
                return;
            }

            var ordered = pendingChanges.OrderBy(c => c.Timestamp).ToList();
            _logger.LogInformation("Starting sync of {Count} pending changes", ordered.Count);

            var synced = 0;
            foreach (var change in ordered)
            {
                try
                {
                    await ApplyChangeAsync(change);
                    await _db.DeleteByKey<Guid>(PendingChangesStoreName, change.Id);
                    synced++;
                    _logger.LogDebug("Synced change {ChangeId} ({Operation} {EntityType})", change.Id, change.Operation, change.EntityType);
                }
                catch (HttpRequestException ex)
                {
                    _logger.LogWarning(ex, "HTTP error syncing change {ChangeId}, will retry later. Synced {Synced}/{Total}", change.Id, synced, ordered.Count);
                    break;
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Unexpected error syncing change {ChangeId}, stopping sync. Synced {Synced}/{Total}", change.Id, synced, ordered.Count);
                    break;
                }
            }

            _logger.LogInformation("Sync completed: {Synced}/{Total} changes applied", synced, ordered.Count);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error during sync process");
        }
    }

    private async Task ApplyChangeAsync(PendingChange change)
    {
        switch (change.EntityType)
        {
            case nameof(TodoItem):
                await ApplyTodoChangeAsync(change);
                break;
            default:
                _logger.LogWarning("Unknown entity type in pending change: {EntityType}", change.EntityType);
                break;
        }
    }

    private async Task ApplyTodoChangeAsync(PendingChange change)
    {
        var item = JsonSerializer.Deserialize<TodoItem>(change.SerializedEntity);
        if (item is null)
        {
            _logger.LogWarning("Failed to deserialize TodoItem from pending change {ChangeId}", change.Id);
            return;
        }

        switch (change.Operation)
        {
            case ChangeOperation.Create:
                await _apiDataService.CreateAsync(item);
                break;
            case ChangeOperation.Update:
                await _apiDataService.UpdateAsync(item);
                break;
            case ChangeOperation.Delete:
                await _apiDataService.DeleteAsync(item.Id);
                break;
        }
    }
}
