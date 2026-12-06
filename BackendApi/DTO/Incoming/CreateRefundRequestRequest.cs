using System.ComponentModel.DataAnnotations;

namespace Rentify_Project_api.DTO.Incoming;

/// <summary>
/// JSON body for POST /api/rentals/refund-requests — the customer's "My Rentals"
/// page requests a refund on one of their cancelled rentals. The refund is
/// linked to a payment on that rental and surfaces to the admin UI through the
/// shared <c>RefundRequestMapper</c>, so customer-created and admin-reviewed
/// rows have identical shape.
/// </summary>
public class CreateRefundRequestRequest
{
    [Required]
    public int RentalId { get; set; }

    /// <summary>Customer id (== user id, one-to-one). Used to verify the caller owns the rental.</summary>
    [Required]
    public int CustomerId { get; set; }

    [Required]
    [StringLength(200)]
    public string CustomerName { get; set; } = string.Empty;

    [StringLength(254)]
    public string? CustomerEmail { get; set; }

    /// <summary>Display name of the item being refunded (captured by the UI from the rental).</summary>
    [Required]
    [StringLength(200)]
    public string ProductName { get; set; } = string.Empty;

    [Required]
    [Range(0.0, double.MaxValue)]
    public decimal Amount { get; set; }

    [Required]
    [StringLength(160)]
    public string Reason { get; set; } = string.Empty;

    [Required]
    [StringLength(32)]
    public string PhoneNumber { get; set; } = string.Empty;
}
