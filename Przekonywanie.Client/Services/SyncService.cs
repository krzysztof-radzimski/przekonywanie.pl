using System.Text.Json;
using Przekonywanie.Shared.Models;

namespace Przekonywanie.Client.Services;

public class SyncService
{
    private const string PendingChangesStoreName = "pendingChanges";

    private readonly AppDatabase _db;
    private readonly ApiDataService _apiDataService;
    private readonly NetworkStatusService _networkStatus;

    public SyncService(AppDatabase db, ApiDataService apiDataService, NetworkStatusService networkStatus)
    {
        _db = db;
        _apiDataService = apiDataService;
        _networkStatus = networkStatus;
    }

    public void Initialize()
    {
        _networkStatus.OnStatusChanged += async (isOnline) =>
        {
            if (isOnline)
            {
                await SyncPendingChangesAsync();
            }
        };
    }

    public async Task SyncPendingChangesAsync()
    {
        if (!_networkStatus.IsOnline) return;

        var pendingChanges = await _db.GetAll<PendingChange>(PendingChangesStoreName);
        if (pendingChanges is null) return;

        var ordered = pendingChanges.OrderBy(c => c.Timestamp).ToList();

        foreach (var change in ordered)
        {
            try
            {
                await ApplyChangeAsync(change);
                await _db.DeleteByKey<Guid>(PendingChangesStoreName, change.Id);
            }
            catch (Exception)
            {
                // If sync fails for a change, stop and retry later
                break;
            }
        }
    }

    private async Task ApplyChangeAsync(PendingChange change)
    {
        switch (change.EntityType)
        {
            case nameof(TodoItem):
                await ApplyTodoChangeAsync(change);
                break;
        }
    }

    private async Task ApplyTodoChangeAsync(PendingChange change)
    {
        var item = JsonSerializer.Deserialize<TodoItem>(change.SerializedEntity);
        if (item is null) return;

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
