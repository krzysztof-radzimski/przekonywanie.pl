using DnetIndexedDb;
using Microsoft.JSInterop;

namespace Przekonywanie.Client.Services;

public class AppDatabase : IndexedDbInterop, IAppDatabase
{
    public AppDatabase(IJSRuntime jsRuntime, IndexedDbOptions<AppDatabase> options)
        : base(jsRuntime, options)
    {
    }
}
