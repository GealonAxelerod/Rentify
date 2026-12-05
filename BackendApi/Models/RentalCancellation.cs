namespace Rentify_Project_api.Models;

public class RentalCancellation
{
    public int CancelId { get; set; }
    public int RentalId { get; set; }
    public int CancelledByUserId { get; set; }
    public string? Reason { get; set; }
    public DateTime CancelledAt { get; set; }

    // Navigation properties
    public Rental Rental { get; set; } = null!;
    public User CancelledByUser { get; set; } = null!;
}
