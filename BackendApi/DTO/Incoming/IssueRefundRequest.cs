using System.ComponentModel.DataAnnotations;

namespace Rentify_Project_api.DTO.Incoming;

/// <summary>
/// Body for POST /api/payments/{id}/refunds (admin-only). PaymentId comes
/// from the route, CreatedAt from the server clock, and Status defaults to
/// "pending" when omitted.
/// </summary>
public class IssueRefundRequest
{
    [Range(0, 10_000_000_000)]
    public decimal? Amount { get; set; }

    [StringLength(254)]
    public string? Reason { get; set; }

    [StringLength(32)]
    public string? PhoneNumber { get; set; }

    /// <summary>"pending" (default), "approved" or "rejected".</summary>
    public string? Status { get; set; }
}
