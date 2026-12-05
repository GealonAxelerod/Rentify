namespace Rentify_Project_api.Models;

public class Payment
{
    public int PaymentId { get; set; }
    public int RentalId { get; set; }
    public decimal Amount { get; set; }
    public string? Status { get; set; }
    public string? Provider { get; set; }
    public DateTime? ReviewedAt { get; set; }

    // Navigation properties
    public Rental Rental { get; set; } = null!;
    public ICollection<Refund>? Refunds { get; set; }
}
