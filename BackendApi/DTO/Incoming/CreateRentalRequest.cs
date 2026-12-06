using System.ComponentModel.DataAnnotations;

namespace Rentify_Project_api.DTO.Incoming;

/// <summary>
/// Body for POST /api/rentals — the checkout cart. One batch request books
/// several items at once; the backend creates a rental (plus a pending
/// payment) per item. The customer is the caller (sub claim) and Status is
/// forced to "submitted" — a caller can no longer book under someone else's
/// CustomerUserId or pre-mark a rental "active".
/// </summary>
public class CreateRentalRequest
{
    /// <summary>Payer, e.g. "card" / "paystack" / "transfer". Stored on the pending payment.</summary>
    [StringLength(50)]
    public string? PaymentMethod { get; set; }

    [Required]
    public List<CreateRentalItem> Items { get; set; } = new();
}

public class CreateRentalItem
{
    /// <summary>The listing being booked (frontend sends this as "itemId").</summary>
    [Required]
    public int ItemId { get; set; }

    [Required]
    public DateOnly StartDate { get; set; }

    [Required]
    public DateOnly EndDate { get; set; }
}
