namespace Rentify_Project_api.Models;

public class Customer
{
    // customer_id is both PK and FK to user — one-to-one identity pattern
    public int CustomerId { get; set; }
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public DateTime CreatedAt { get; set; }

    // Online status: true/1 when logged in to the web page, false/0 when logged out (set automatically)
    public bool Status { get; set; }

    // Navigation properties
    public User User { get; set; } = null!;
    public ICollection<Rental>? Rentals { get; set; }
}
