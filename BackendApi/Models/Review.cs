namespace Rentify_Project_api.Models;

public class Review
{
    public int ReviewId { get; set; }
    public int Rating { get; set; }
    public string? Status { get; set; }
    public int? ReviewerId { get; set; }
    public int? RentalPaymentId { get; set; }
    public DateTime CreatedAt { get; set; }

    // Navigation properties
    public User? Reviewer { get; set; }
    public Payment? RentalPayment { get; set; }
}
