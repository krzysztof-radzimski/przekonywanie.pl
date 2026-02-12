/*=====================================================================================

	Przekonywanie.Shared
        Model PendingChange reprezentujący oczekującą zmianę do synchronizacji offline-online.
	(C)2009-2026 ABC PRO sp. z o.o.
	Wszelkie prawa zastrzeżone.
	http://abcpro.pl

	Autor: (C)2009-2026 ITORG Krzysztof Radzimski
	http://itorg.pl

  ===================================================================================*/

namespace Przekonywanie.Shared.Models;

public enum ChangeOperation
{
    Create,
    Update,
    Delete
}

public class PendingChange
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string EntityType { get; set; } = string.Empty;
    public Guid EntityId { get; set; }
    public ChangeOperation Operation { get; set; }
    public string SerializedEntity { get; set; } = string.Empty;
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
}
