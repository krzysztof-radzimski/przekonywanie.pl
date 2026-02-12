/*=====================================================================================

	Przekonywanie.Client
        Interfejs abstrakcji nad IndexedDB do operacji na lokalnej bazie danych.
	(C)2009-2026 ABC PRO sp. z o.o.
	Wszelkie prawa zastrzeżone.
	http://abcpro.pl

	Autor: (C)2009-2026 ITORG Krzysztof Radzimski
	http://itorg.pl

  ===================================================================================*/

namespace Przekonywanie.Client.Services;

public interface IAppDatabase
{
    ValueTask<List<T>> GetAll<T>(string storeName);
    ValueTask<T> GetByKey<TKey, T>(string storeName, TKey key);
    ValueTask<string> AddItems<T>(string storeName, List<T> items);
    ValueTask<string> UpdateItems<T>(string storeName, List<T> items);
    ValueTask<string> DeleteByKey<TKey>(string storeName, TKey key);
}
