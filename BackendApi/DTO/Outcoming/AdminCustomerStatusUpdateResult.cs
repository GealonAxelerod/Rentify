namespace Rentify_Project_api.DTO.Outcoming;

/// <summary>
/// Result of PATCH /api/admin/customers/{id}/status.
/// Exactly one of <see cref="Customer"/> or <see cref="Error"/> is set:
/// "invalid_status" -> 400, "not_found" -> 404.
/// </summary>
public class AdminCustomerStatusUpdateResult
{
    /// <summary>The updated customer row, when the status flip succeeded.</summary>
    public AdminCustomerDto? Customer { get; set; }

    /// <summary>Error code ("invalid_status", "not_found") when it did not.</summary>
    public string? Error { get; set; }
}
