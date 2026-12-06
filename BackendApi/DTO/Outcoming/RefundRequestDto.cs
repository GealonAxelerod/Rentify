namespace Rentify_Project_api.DTO.Outcoming;

/// <summary>
/// Admin-facing refund-request row for GET /api/admin/refund-requests and the
/// PATCH /api/admin/refund-requests/{id}/status response.
/// PascalCase properties serialize to the camelCase keys the admin UI reads
/// (id, customerName, customerEmail, customerId, productName, amount,
/// rentalId, phoneNumber, reason, status, createdAt, reviewedAt).
/// </summary>
public class RefundRequestDto
{
    public int Id { get; set; }

    public int RentalId { get; set; }

    public int CustomerId { get; set; }

    public string CustomerName { get; set; } = string.Empty;

    public string CustomerEmail { get; set; } = string.Empty;

    /// <summary>Best available "title" for the rented item: the listing's own title, falling back to property type, then listing type.</summary>
    public string ProductName { get; set; } = string.Empty;

    public decimal Amount { get; set; }

    public string PhoneNumber { get; set; } = string.Empty;

    public string? Reason { get; set; }

    /// <summary>Normalized status: "pending", "approved", or "rejected". Unset rows surface as "pending".</summary>
    public string Status { get; set; } = "pending";

    public DateTime CreatedAt { get; set; }

    /// <summary>Set when the request is reviewed; serialized to "reviewedAt".</summary>
    public DateTime? ReviewedAt { get; set; }
}
