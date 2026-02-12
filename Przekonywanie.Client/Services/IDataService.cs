/*=====================================================================================

	Przekonywanie.Client
        Interfejs serwisu danych definiujący operacje CRUD na TodoItem.
	(C)2009-2026 ABC PRO sp. z o.o.
	Wszelkie prawa zastrzeżone.
	http://abcpro.pl

	Autor: (C)2009-2026 ITORG Krzysztof Radzimski
	http://itorg.pl

  ===================================================================================*/

using Przekonywanie.Shared.Models;

namespace Przekonywanie.Client.Services;

public interface IDataService
{
    Task<List<TodoItem>> GetAllAsync();
    Task<TodoItem?> GetByIdAsync(Guid id);
    Task<TodoItem> CreateAsync(TodoItem item);
    Task<TodoItem> UpdateAsync(TodoItem item);
    Task DeleteAsync(Guid id);
}
