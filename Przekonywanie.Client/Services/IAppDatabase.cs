namespace Przekonywanie.Client.Services;

public interface IAppDatabase
{
    ValueTask<List<T>> GetAll<T>(string storeName);
    ValueTask<T> GetByKey<TKey, T>(string storeName, TKey key);
    ValueTask<string> AddItems<T>(string storeName, List<T> items);
    ValueTask<string> UpdateItems<T>(string storeName, List<T> items);
    ValueTask<string> DeleteByKey<TKey>(string storeName, TKey key);
}
