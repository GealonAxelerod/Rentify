namespace Rentify_Project_api.Models;

public class Rental
{
    public int RentalId { get; set; }
    public int ListingId { get; set; }
    public int CustomerUserId { get; set; }
    public string? Channel { get; set; }
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public string? Status { get; set; }
    public DateTime CreatedAt { get; set; }

    /// <summary>
    /// Unique, human-readable tracking number (e.g. "RT-20261207-A1B2C3D4")
    /// printed on the booking receipt and its QR code, so staff and customers
    /// can reference a specific booking by a number they can read out or type.
    /// </summary>
    public string? TrackingNumber { get; set; }

    // Navigation properties
    public Listing Listing { get; set; } = null!;
    public Customer Customer { get; set; } = null!;
    public ICollection<Payment>? Payments { get; set; }
    public ICollection<RentalStatusHistory>? StatusHistory { get; set; }
    public ICollection<RentalCancellation>? Cancellations { get; set; }
}
