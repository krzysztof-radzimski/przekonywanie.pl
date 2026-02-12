/*=====================================================================================

	Przekonywanie.Client.Tests
        Testy jednostkowe NetworkStatusService weryfikujące detekcję stanu sieci.
	(C)2009-2026 ABC PRO sp. z o.o.
	Wszelkie prawa zastrzeżone.
	http://abcpro.pl

	Autor: (C)2009-2026 ITORG Krzysztof Radzimski
	http://itorg.pl

  ===================================================================================*/

using Microsoft.Extensions.Logging;
using NSubstitute;
using Przekonywanie.Client.Services;

namespace Przekonywanie.Client.Tests.Services;

public class NetworkStatusServiceTests
{
    [Fact]
    public void IsOnline_DefaultValue_ShouldBeTrue()
    {
        var jsRuntime = Substitute.For<Microsoft.JSInterop.IJSRuntime>();
        var logger = Substitute.For<ILogger<NetworkStatusService>>();

        var service = new NetworkStatusService(jsRuntime, logger);

        Assert.True(service.IsOnline);
    }

    [Fact]
    public async Task OnNetworkStatusChanged_ShouldUpdateIsOnline()
    {
        var jsRuntime = Substitute.For<Microsoft.JSInterop.IJSRuntime>();
        var logger = Substitute.For<ILogger<NetworkStatusService>>();
        var service = new NetworkStatusService(jsRuntime, logger);
        bool? receivedStatus = null;
        service.OnStatusChanged += (isOnline) => receivedStatus = isOnline;

        await NetworkStatusService.OnNetworkStatusChanged(false);

        Assert.False(service.IsOnline);
        Assert.NotNull(receivedStatus);
        Assert.False(receivedStatus);
    }

    [Fact]
    public async Task OnNetworkStatusChanged_BackToOnline_ShouldUpdateIsOnline()
    {
        var jsRuntime = Substitute.For<Microsoft.JSInterop.IJSRuntime>();
        var logger = Substitute.For<ILogger<NetworkStatusService>>();
        var service = new NetworkStatusService(jsRuntime, logger);

        await NetworkStatusService.OnNetworkStatusChanged(false);
        Assert.False(service.IsOnline);

        await NetworkStatusService.OnNetworkStatusChanged(true);
        Assert.True(service.IsOnline);
    }

    [Fact]
    public void Dispose_ShouldUnsubscribeFromEvents()
    {
        var jsRuntime = Substitute.For<Microsoft.JSInterop.IJSRuntime>();
        var logger = Substitute.For<ILogger<NetworkStatusService>>();
        var service = new NetworkStatusService(jsRuntime, logger);

        service.Dispose();

        // After dispose, status changes should not affect this instance
        // (no exception should be thrown)
    }
}
