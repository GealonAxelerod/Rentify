namespace Rentify_Project_api.Models;

public class Message
{
    public int MessageId { get; set; }
    public int SenderId { get; set; }
    public int RecipientId { get; set; }
    public string MessageText { get; set; } = string.Empty;
    public DateTime? ReadAt { get; set; }

    // Navigation properties
    public User Sender { get; set; } = null!;
    public User Recipient { get; set; } = null!;
}
