namespace Rentify_Project_api.Models;

public class StaffAssignment
{
    public int AssignmentId { get; set; }
    public int UserId { get; set; }
    public int ListingId { get; set; }
    public bool Active { get; set; }
    public DateTime? ActiveAt { get; set; }

    // Navigation properties
    public User StaffUser { get; set; } = null!;
    public Listing Listing { get; set; } = null!;
}
