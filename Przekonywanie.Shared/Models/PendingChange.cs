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
