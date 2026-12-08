namespace Rentify_Project_api.DTO.Outcoming;

/// <summary>
/// Row shape for the admin Customers dashboard (GET /api/admin/customers).
/// <see cref="Status"/> mirrors the frontend filter values: "active" / "inactive".
/// </summary>
public class AdminCustomerDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public DateTime JoinedDate { get; set; }
    /// <summary>"active" or "inactive" — the admin account status (User.IsActive).</summary>
    public string Status { get; set; } = "active";
}
