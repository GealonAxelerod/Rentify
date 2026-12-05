namespace Rentify_Project_api.Models;

public class NotificationType
{
    public int NotificationTypeId { get; set; }
    public string TypeName { get; set; } = string.Empty;
    public string? Description { get; set; }

    // Navigation properties
    public ICollection<Notification>? Notifications { get; set; }
}
