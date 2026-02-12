/*=====================================================================================

	Przekonywanie.Client
        Implementacja bazy IndexedDB dziedzicząca po IndexedDbInterop z DnetIndexedDb.
	(C)2009-2026 ABC PRO sp. z o.o.
	Wszelkie prawa zastrzeżone.
	http://abcpro.pl

	Autor: (C)2009-2026 ITORG Krzysztof Radzimski
	http://itorg.pl

  ===================================================================================*/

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
