namespace Rentify_Project_api.Models;

public class Refund
{
    public int RefundId { get; set; }
    public int PaymentId { get; set; }
    /// <summary>Amount the customer requested refunded (captured on the request). Null on legacy rows; readers fall back to the payment's full amount.</summary>
    public decimal? Amount { get; set; }
    public string? Reason { get; set; }
    public string? Status { get; set; }
    /// <summary>Phone the customer wants the admin team to reach them on (customer-supplied).</summary>
    public string? PhoneNumber { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? ProcessedAt { get; set; }

    // Navigation properties
    public Payment Payment { get; set; } = null!;
}
