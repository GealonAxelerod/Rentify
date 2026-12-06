using System.Security.Cryptography;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Rentify_Project_api.Data;
using Rentify_Project_api.DTO.Incoming;
using Rentify_Project_api.DTO.Outcoming;
using Rentify_Project_api.Models;

namespace Rentify_Project_api.Services;

public class AdminService : IAdminService
{
    private readonly AppDbContext _context;
    private readonly IPasswordHasher<User> _passwordHasher;
    private readonly IEmailService _emailService;
    private readonly ILogger<AdminService> _logger;

    public AdminService(AppDbContext context, IPasswordHasher<User> passwordHasher, IEmailService emailService, ILogger<AdminService> logger)
    {
        _context = context;
        _passwordHasher = passwordHasher;
        _emailService = emailService;
        _logger = logger;
    }

    // ── Applications ────────────────────────────────────────────────────

    public async Task<IEnumerable<StaffApplication>> GetPendingApplicationsAsync()
    {
        return await _context.StaffApplications
            .Where(a => a.Status == "pending")
            .Include(a => a.Applicant)
            .Include(a => a.Listing)
            .OrderByDescending(a => a.ApplicationId)
            .ToListAsync();
    }

    public async Task<IEnumerable<StaffApplication>> GetAllApplicationsAsync()
    {
        return await _context.StaffApplications
            .Include(a => a.Applicant)
            .Include(a => a.Listing)
            .Include(a => a.Reviewer)
            .OrderByDescending(a => a.ApplicationId)
            .ToListAsync();
    }

    public async Task<RegisterResponse> ReviewApplicationAsync(int applicationId, ReviewStaffApplicationRequest request)
    {
        var application = await _context.StaffApplications.FindAsync(applicationId);
        if (application == null)
            return new RegisterResponse { Message = "Application not found." };

        if (application.Status != "pending")
            return new RegisterResponse { Message = $"Application has already been processed (status: {application.Status})." };

        // The frontend sends a lowercase decision; accept either case for tolerance.
        var decision = (request.Decision ?? string.Empty).Trim();
        if (decision.Equals("rejected", StringComparison.OrdinalIgnoreCase))
        {
            application.Status = "rejected";
            application.ReviewedBy = request.AdminUserId;
            application.ReviewedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            return new RegisterResponse { Message = "Application rejected." };
        }

        if (!decision.Equals("approved", StringComparison.OrdinalIgnoreCase))
            return new RegisterResponse { Message = "Decision must be 'approved' or 'rejected'." };

        // ── APPROVED: create User + Staff account in one tap ──────────────

        // Prevent duplicate emails
        if (await _context.Users.AnyAsync(u => u.Email == application.ApplicantEmail))
            return new RegisterResponse { Message = "A user with that email already exists." };

        // Create User account using the hashed password from registration
        var staffUser = new User
        {
            Email = application.ApplicantEmail,
            UserName = application.ApplicantFullName,
            PasswordHash = application.ApplicantPasswordHash,
            LoginType = "Staff",
            CreatedAt = DateTime.UtcNow
        };
        await _context.Users.AddAsync(staffUser);
        await _context.SaveChangesAsync();

        // Generate staff code and store it hashed
        string plainStaffCode = GenerateStaffCode();

        var staffProfile = new Staff
        {
            StaffId = staffUser.UserId,
            ApplicationId = applicationId,
            OriginalCustomerUserId = staffUser.UserId, // self — no linked customer in new flow
            StaffCodeHash = _passwordHasher.HashPassword(staffUser, plainStaffCode),
            CreatedAt = DateTime.UtcNow
        };
        await _context.StaffMembers.AddAsync(staffProfile);

        application.Status = "approved";
        application.UserId = staffUser.UserId;
        application.ReviewedBy = request.AdminUserId;
        application.ReviewedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        // Send staff code to their email — one tap, fully automatic.
        // Non-fatal: the DB is already saved, so an email failure (e.g. SMTP
        // misconfigured) must not surface as a 500 and must not lose the code.
        try
        {
            await _emailService.SendStaffApprovalEmailAsync(
                application.ApplicantEmail,
                application.ApplicantFullName,
                plainStaffCode
            );

            return new RegisterResponse
            {
                Message = $"Application approved. Staff code sent to {application.ApplicantEmail}."
            };
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex,
                "Failed to send staff approval email to {Email}. The staff account was created; " +
                "staff code (recover only from this log) = {StaffCode}. Resend manually when email is configured.",
                application.ApplicantEmail, plainStaffCode);

            return new RegisterResponse
            {
                Message = $"Application approved, but the staff code email to {application.ApplicantEmail} could not be sent. " +
                          "The staff account exists — the code was logged server-side; resend it manually when email is configured."
            };
        }
    }

    // ── Staff account creation ──────────────────────────────────────────

    public async Task<RegisterResponse> CreateStaffAccountAsync(CreateStaffAccountRequest request)
    {
        var application = await _context.StaffApplications.FindAsync(request.ApplicationId);
        if (application == null)
            return new RegisterResponse { Message = "Application not found." };

        if (application.Status != "approved")
            return new RegisterResponse { Message = "Application must be approved before creating a staff account." };

        if (application.UserId != request.ApprovedUserId)
            return new RegisterResponse { Message = "ApprovedUserId does not match the application's applicant." };

        if (await _context.Users.AnyAsync(u => u.Email == request.StaffEmail))
            return new RegisterResponse { Message = "A user with that staff email already exists." };

        var staffUser = new User
        {
            Email = request.StaffEmail,
            UserName = $"staff_{request.ApprovedUserId}",
            LoginType = "Staff",
            CreatedAt = DateTime.UtcNow
        };
        staffUser.PasswordHash = _passwordHasher.HashPassword(staffUser, request.TemporaryPassword);

        await _context.Users.AddAsync(staffUser);
        await _context.SaveChangesAsync();

        string plainStaffCode = GenerateStaffCode();

        var staffProfile = new Staff
        {
            StaffId = staffUser.UserId,
            ApplicationId = request.ApplicationId,
            OriginalCustomerUserId = request.ApprovedUserId,
            StaffCodeHash = _passwordHasher.HashPassword(staffUser, plainStaffCode),
            CreatedAt = DateTime.UtcNow
        };
        await _context.StaffMembers.AddAsync(staffProfile);

        application.Status = "completed";
        await _context.SaveChangesAsync();

        // Notify original customer with their staff login credentials
        await NotifyUserAsync(
            request.ApprovedUserId,
            "StaffAccountCreated",
            $"Your staff account has been created. " +
            $"Login email: {request.StaffEmail} | Staff Code: {plainStaffCode} — " +
            $"use this code on the Staff login tab.",
            "Staff account ready"
        );

        return new RegisterResponse { Message = $"Staff account created. Staff UserId: {staffUser.UserId}. Code sent to customer notification." };
    }

    // ── Staff members dashboard ─────────────────────────────────────────

    public async Task<IEnumerable<object>> GetAllStaffAsync()
    {
        return await _context.StaffMembers
            .Include(s => s.User)
            .Include(s => s.Application)
            .Include(s => s.OriginalCustomer)
            .Select(s => new
            {
                s.StaffId,
                StaffEmail = s.User.Email,
                StaffUserName = s.User.UserName,
                s.CreatedAt,
                s.ApplicationId,
                s.OriginalCustomerUserId,
                OriginalCustomerEmail = s.OriginalCustomer.Email
            })
            .ToListAsync<object>();
    }

    // ── Admin notifications ─────────────────────────────────────────────

    public async Task<IEnumerable<Notification>> GetAdminNotificationsAsync()
    {
        var admin = await _context.Users.FirstOrDefaultAsync(u => u.LoginType == "Admin");
        if (admin == null) return Enumerable.Empty<Notification>();

        return await _context.Notifications
            .Where(n => n.UserId == admin.UserId)
            .Include(n => n.NotificationType)
            .OrderByDescending(n => n.CreatedAt)
            .ToListAsync();
    }

    // ── Users overview ──────────────────────────────────────────────────

    public async Task<IEnumerable<object>> GetAllUsersAsync()
    {
        return await _context.Users
            .Select(u => new
            {
                u.UserId,
                u.Email,
                u.UserName,
                u.LoginType,
                u.CreatedAt
            })
            .ToListAsync<object>();
    }

    // ── Bookings (rentals) dashboard ─────────────────────────────────────

    public async Task<IEnumerable<AdminBookingDto>> GetAdminBookingsAsync()
    {
        var rentals = await _context.Rentals
            .Include(r => r.Customer).ThenInclude(c => c!.User)
            .Include(r => r.Listing).ThenInclude(l => l!.Category)
            .Include(r => r.Payments)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync();

        return rentals.Select(BookingMapper.Map).ToList();
    }

    // ── Refund requests ───────────────────────────────────────────────────

    public async Task<IEnumerable<RefundRequestDto>> GetRefundRequestsAsync()
    {
        var refunds = await _context.Refunds
            .Include(r => r.Payment)
            .ThenInclude(p => p.Rental)
            .ThenInclude(r => r.Customer)
            .ThenInclude(c => c.User)
            .Include(r => r.Payment)
            .ThenInclude(p => p.Rental)
            .ThenInclude(r => r.Listing)
            .ThenInclude(l => l.Category)
            .OrderByDescending(r => r.CreatedAt)
            .ToListAsync();

        return refunds.Select(RefundRequestMapper.Map).ToList();
    }

    public async Task<RefundRequestUpdateResult> UpdateRefundRequestStatusAsync(int refundId, UpdateStatusRequest request)
    {
        var newStatus = request.Status.Trim().ToLowerInvariant();

        // Mock semantics: only "approved" / "rejected" are accepted (400 otherwise).
        if (newStatus is not ("approved" or "rejected"))
            return new RefundRequestUpdateResult { Error = "invalid_status" };

        var refund = await _context.Refunds.FindAsync(refundId);
        if (refund == null)
            return new RefundRequestUpdateResult { Error = "not_found" };

        // Unset status counts as "pending" (legacy rows created before this field was normalized).
        if (!string.IsNullOrEmpty(refund.Status) && !refund.Status.Equals("pending", StringComparison.OrdinalIgnoreCase))
            return new RefundRequestUpdateResult { Error = "already_reviewed" };

        refund.Status = newStatus;
        refund.ProcessedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return new RefundRequestUpdateResult { Refund = RefundRequestMapper.Map(refund) };
    }

    // ── Private helpers ─────────────────────────────────────────────────

    private static string GenerateStaffCode()
    {
        const string chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        using var rng = RandomNumberGenerator.Create();
        var bytes = new byte[8];
        rng.GetBytes(bytes);
        return new string(bytes.Select(b => chars[b % chars.Length]).ToArray());
    }

    private async Task NotifyUserAsync(int userId, string typeName, string message, string typeDescription)
    {
        var notifType = await _context.NotificationTypes
            .FirstOrDefaultAsync(nt => nt.TypeName == typeName);

        if (notifType == null)
        {
            notifType = new NotificationType { TypeName = typeName, Description = typeDescription };
            await _context.NotificationTypes.AddAsync(notifType);
            await _context.SaveChangesAsync();
        }

        await _context.Notifications.AddAsync(new Notification
        {
            UserId = userId,
            NotificationTypeId = notifType.NotificationTypeId,
            Message = message,
            CreatedAt = DateTime.UtcNow
        });
        await _context.SaveChangesAsync();
    }
}
