namespace Rentify_Project_api.DTO.Outcoming;

/// <summary>
/// Admin-facing booking row for GET /api/admin/bookings and the
/// PATCH /api/admin/bookings/{id}/status response.
/// PascalCase properties serialize to the camelCase keys the admin UI reads
/// (id, renterName, itemTitle, startDate, endDate, status, paymentMethod, total, renterEmail).
/// </summary>
public class AdminBookingDto
{
    public int Id { get; set; }

    public string RenterName { get; set; } = string.Empty;

    public string RenterEmail { get; set; } = string.Empty;

    /// <summary>Best available "title" for the rented item: the listing's own title, falling back to property type, then listing type.</summary>
    public string ItemTitle { get; set; } = string.Empty;

    public DateOnly StartDate { get; set; }

    public DateOnly EndDate { get; set; }

    public string Status { get; set; } = string.Empty;

    public string PaymentMethod { get; set; } = string.Empty;

    public decimal Total { get; set; }
}
