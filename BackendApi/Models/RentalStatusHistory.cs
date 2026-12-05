namespace Rentify_Project_api.Models;

public class RentalStatusHistory
{
    public int HistoryId { get; set; }
    public int RentalId { get; set; }
    public string? OldStatus { get; set; }
    public string? NewStatus { get; set; }
    public int? ChangedBy { get; set; }
    public DateTime ChangedAt { get; set; }

    // Navigation properties
    public Rental Rental { get; set; } = null!;
    public User? ChangedByUser { get; set; }
}
