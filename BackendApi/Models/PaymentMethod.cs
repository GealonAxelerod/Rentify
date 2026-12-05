namespace Rentify_Project_api.Models;

public class PaymentMethod
{
    public int MethodId { get; set; }
    public int UserId { get; set; }
    public string? Provider { get; set; }
    public string? ExternalReference { get; set; }
    public bool IsDefault { get; set; }

    // Navigation properties
    public User User { get; set; } = null!;
}
