/*=====================================================================================

	Przekonywanie.Client
        Serwis monitorujący stan połączenia sieciowego przez JS interop.
	(C)2009-2026 ABC PRO sp. z o.o.
	Wszelkie prawa zastrzeżone.
	http://abcpro.pl

	Autor: (C)2009-2026 ITORG Krzysztof Radzimski
	http://itorg.pl

  ===================================================================================*/

using Microsoft.Extensions.Logging;
using Microsoft.JSInterop;

namespace Przekonywanie.Client.Services;

public class NetworkStatusService : IDisposable
{
    private readonly IJSRuntime _jsRuntime;
    private readonly ILogger<NetworkStatusService> _logger;
    private static event Action<bool>? StatusChanged;

    public bool IsOnline { get; private set; } = true;

    public event Action<bool>? OnStatusChanged;

    public NetworkStatusService(IJSRuntime jsRuntime, ILogger<NetworkStatusService> logger)
    {
        _jsRuntime = jsRuntime;
        _logger = logger;
        StatusChanged += HandleStatusChanged;
    }

    public async Task InitializeAsync()
    {
        try
        {
            IsOnline = await _jsRuntime.InvokeAsync<bool>("getNetworkStatus");
            _logger.LogInformation("Network status initialized: {IsOnline}", IsOnline);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error initializing network status, defaulting to online");
            IsOnline = true;
        }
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
        _logger.LogInformation("Network status changed to {IsOnline}", isOnline);
        OnStatusChanged?.Invoke(isOnline);
    }

    public void Dispose()
    {
        StatusChanged -= HandleStatusChanged;
    }
}
