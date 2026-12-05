namespace Rentify_Project_api.Models;

public class ListingApproval
{
    public int ApprovalId { get; set; }
    public int ListingId { get; set; }
    public int ReviewerUserId { get; set; }
    public string Decision { get; set; } = string.Empty;
    public DateTime ReviewedAt { get; set; }
    public string? Notes { get; set; }

    // Navigation properties
    public Listing Listing { get; set; } = null!;
    public User Reviewer { get; set; } = null!;
}
