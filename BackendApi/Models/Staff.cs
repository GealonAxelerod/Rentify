using System.Text.Json.Serialization;

namespace Rentify_Project_api.Models;

/// <summary>
/// Staff profile — StaffId is both PK and FK to Users.UserId.
/// Only created by admin after approving a StaffApplication.
/// </summary>
public class Staff
{
    public int StaffId { get; set; }
    public int ApplicationId { get; set; }
    public int OriginalCustomerUserId { get; set; }

    /// <summary>Hashed staff code — required on the staff login form alongside email+password.
    /// Secret: never serialized to the client.</summary>
    [JsonIgnore]
    public string StaffCodeHash { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; }

    // Navigation properties
    public User User { get; set; } = null!;
    public StaffApplication Application { get; set; } = null!;
    public User OriginalCustomer { get; set; } = null!;
}
