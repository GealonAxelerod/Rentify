namespace Rentify_Project_api.Models;

public class Refund
{
    public int RefundId { get; set; }
    public int PaymentId { get; set; }
    public string? Reason { get; set; }
    public string? Status { get; set; }
    public DateTime? ProcessedAt { get; set; }

    // Navigation properties
    public Payment Payment { get; set; } = null!;
}
