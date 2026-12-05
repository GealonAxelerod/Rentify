namespace Rentify_Project_api.Models;

public class Notification
{
    public int NotificationId { get; set; }
    public int UserId { get; set; }
    public int NotificationTypeId { get; set; }
    public string Message { get; set; } = string.Empty;
    public DateTime? ReadAt { get; set; }
    public DateTime CreatedAt { get; set; }

    // Navigation properties
    public User User { get; set; } = null!;
    public NotificationType NotificationType { get; set; } = null!;
}
