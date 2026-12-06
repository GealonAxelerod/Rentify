using Rentify_Project_api.DTO.Outcoming;
using Rentify_Project_api.Models;

namespace Rentify_Project_api.Services;

/// <summary>
/// Maps a Rental (with Customer/User, Listing/Category, Payments loaded) into the
/// admin booking row shape the frontend expects:
/// { id, renterName, renterEmail, itemTitle, startDate, endDate, status, paymentMethod, total }
/// Shared by AdminService (GET /api/admin/bookings) and
/// RentalsController.UpdateStatus (PATCH /api/admin/bookings/{id}/status response),
/// so the list row and the post-update row are built from the same code.
/// </summary>
public static class BookingMapper
{
    public static AdminBookingDto Map(Rental rental)
    {
        var customer = rental.Customer;
        var listing = rental.Listing;

        // Prefer the listing's own title; fall back property type -> type.
        var itemTitle = listing?.Title
                        ?? listing?.PropertyType
                        ?? listing?.Type
                        ?? "Untitled item";

        var paymentMethod = (rental.Payments ?? Enumerable.Empty<Payment>())
            .Select(p => p.Provider)
            .FirstOrDefault(p => !string.IsNullOrEmpty(p));

        return new AdminBookingDto
        {
            Id = rental.RentalId,
            RenterName = customer == null
                ? "Unknown customer"
                : $"{customer.FirstName} {customer.LastName}".Trim(),
            RenterEmail = customer?.User?.Email ?? string.Empty,
            ItemTitle = itemTitle,
            StartDate = rental.StartDate,
            EndDate = rental.EndDate,
            Status = NormalizeStatus(rental.Status),
            PaymentMethod = paymentMethod ?? string.Empty,
            Total = rental.Payments?.Sum(p => p.Amount) ?? 0m
        };
    }

    /// <summary>
    /// The UI keys on lowercase status values (submitted/under_review/ready/
    /// active/completed/cancelled). Older rows may still carry the PascalCase
    /// "Pending" seed; normalize both to "submitted" so the UI sees one vocabulary.
    /// </summary>
    public static string NormalizeStatus(string? status)
    {
        if (string.IsNullOrWhiteSpace(status)) return "submitted";
        var value = status.Trim();
        if (value.Equals("Pending", StringComparison.OrdinalIgnoreCase)) return "submitted";
        return value.ToLowerInvariant();
    }
}
