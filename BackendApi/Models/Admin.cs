namespace Rentify_Project_api.Models;

/// <summary>
/// Admin profile — AdminId is both PK and FK to Users.UserId (one-to-one identity pattern,
/// same as Customers). One admin is allowed in the system at a time.
/// </summary>
public class Admin
{
    // Shared PK/FK with Users — same identity, split across two tables
    public int AdminId { get; set; }
    public DateTime CreatedAt { get; set; }

    // Navigation property
    public User User { get; set; } = null!;
}
