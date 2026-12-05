namespace Rentify_Project_api.Models;

public class ActivityLog
{
    public int LogId { get; set; }
    public int? UserId { get; set; }
    public string Action { get; set; } = string.Empty;
    public string EntityType { get; set; } = string.Empty;
    public int? EntityId { get; set; }
    public DateTime OccurredAt { get; set; }

    // Navigation properties
    public User? User { get; set; }
}
