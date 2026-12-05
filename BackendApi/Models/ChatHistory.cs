namespace Rentify_Project_api.Models;

public class ChatHistory
{
    public int LogId { get; set; }
    public int? UserId { get; set; }
    public string? Action { get; set; }
    public string? IpAddress { get; set; }
    public DateTime CreatedAt { get; set; }

    // Navigation properties
    public User? User { get; set; }
}
