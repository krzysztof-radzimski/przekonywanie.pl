using Microsoft.JSInterop;

namespace Przekonywanie.Client.Services;

public class NetworkStatusService : IDisposable
{
    private readonly IJSRuntime _jsRuntime;
    private static event Action<bool>? StatusChanged;

    public bool IsOnline { get; private set; } = true;

    public event Action<bool>? OnStatusChanged;

    public NetworkStatusService(IJSRuntime jsRuntime)
    {
        _jsRuntime = jsRuntime;
        StatusChanged += HandleStatusChanged;
    }

    public async Task InitializeAsync()
    {
        IsOnline = await _jsRuntime.InvokeAsync<bool>("navigator.onLine.valueOf");
    }

    [JSInvokable("OnNetworkStatusChanged")]
    public static Task OnNetworkStatusChanged(bool isOnline)
    {
        StatusChanged?.Invoke(isOnline);
        return Task.CompletedTask;
    }

    private void HandleStatusChanged(bool isOnline)
    {
        IsOnline = isOnline;
        OnStatusChanged?.Invoke(isOnline);
    }

    public void Dispose()
    {
        StatusChanged -= HandleStatusChanged;
    }
}
