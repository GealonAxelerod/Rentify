namespace Rentify_Project_api.DTO.Incoming;

/// <summary>
/// JSON body for the status-update endpoints
/// (PUT /api/rentals/{id}/status, PUT /api/reviews/{id}/status,
/// PATCH /api/admin/bookings/{id}/status).
/// Replaces the old raw-string body so the contract matches the frontend.
/// </summary>
public class UpdateStatusRequest
{
    /// <summary>New status value, e.g. "Active", "Cancelled", "Published", "Flagged".</summary>
    [System.ComponentModel.DataAnnotations.Required]
    public string Status { get; set; } = string.Empty;
}
