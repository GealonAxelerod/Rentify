using Rentify_Project_api.DTO.Outcoming;
using Rentify_Project_api.Models;

namespace Rentify_Project_api.Services;

/// <summary>
/// Maps a Refund (with Payment → Rental → Customer/User and Listing/Category loaded)
/// into the admin refund-request row shape the frontend expects:
/// { id, rentalId, customerId, customerName, customerEmail, productName, amount,
///   phoneNumber, reason, status, createdAt, reviewedAt }
/// Shared by AdminService (GET /api/admin/refund-requests) and the post-update
/// response of PATCH /api/admin/refund-requests/{id}/status, so both are built
/// from the same code.
/// </summary>
public static class RefundRequestMapper
{
    public static RefundRequestDto Map(Refund refund)
    {
        var rental = refund.Payment?.Rental;
        var customer = rental?.Customer;
        var listing = rental?.Listing;

        // Prefer the listing's own title; fall back property type -> type.
        var productName = listing?.Title
                         ?? listing?.PropertyType
                         ?? listing?.Type
                         ?? "Untitled item";

        return new RefundRequestDto
        {
            Id = refund.RefundId,
            RentalId = rental?.RentalId ?? 0,
            CustomerId = customer?.CustomerId ?? 0,
            CustomerName = customer == null
                ? "Unknown customer"
                : $"{customer.FirstName} {customer.LastName}".Trim(),
            CustomerEmail = customer?.User?.Email ?? string.Empty,
            ProductName = productName,
            // The customer-requested amount (if captured) wins; legacy rows without one
            // surface the payment's full amount.
            Amount = refund.Amount ?? refund.Payment?.Amount ?? 0m,
            // Customer-supplied phone (captured on the request) wins; fall back to the
            // customer's profile phone, which the mock also surfaces.
            PhoneNumber = !string.IsNullOrWhiteSpace(refund.PhoneNumber)
                ? refund.PhoneNumber
                : customer?.Phone ?? string.Empty,
            Reason = refund.Reason,
            Status = NormalizeStatus(refund.Status),
            CreatedAt = refund.CreatedAt,
            ReviewedAt = refund.ProcessedAt
        };
    }

    /// <summary>
    /// The UI keys on lowercase "pending"/"approved"/"rejected". Unset rows
    /// (legacy, created before the status was written) surface as "pending".
    /// </summary>
    public static string NormalizeStatus(string? status)
        => string.IsNullOrWhiteSpace(status) ? "pending" : status.Trim().ToLowerInvariant();
}
