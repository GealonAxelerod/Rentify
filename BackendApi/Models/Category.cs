namespace Rentify_Project_api.Models;

public class Category
{
    public int CategoryId { get; set; }
    public int? UserId { get; set; }
    public string? CategoryName { get; set; }
    public string? Description { get; set; }

    // Navigation properties
    public User? User { get; set; }
    public ICollection<Listing>? Listings { get; set; }
}
