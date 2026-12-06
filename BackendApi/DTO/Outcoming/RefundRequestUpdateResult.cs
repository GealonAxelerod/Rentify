namespace Rentify_Project_api.DTO.Outcoming;

/// <summary>
/// Result of PATCH /api/admin/refund-requests/{id}/status.
/// Exactly one of <see cref="Refund"/> or <see cref="Error"/> is set.
/// Error codes mirror the frontend mock semantics:
/// "not_found" -> 404, "already_reviewed" -> 409, "invalid_status" -> 400.
/// </summary>
public class RefundRequestUpdateResult
{
    /// <summary>The updated refund row, when the review succeeded.</summary>
    public RefundRequestDto? Refund { get; set; }

    /// <summary>Error code ("not_found", "already_reviewed", "invalid_status") when it did not.</summary>
    public string? Error { get; set; }
}
