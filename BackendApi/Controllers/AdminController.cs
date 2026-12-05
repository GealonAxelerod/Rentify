using Microsoft.AspNetCore.Mvc;
using Rentify_Project_api.DTO.Incoming;
using Rentify_Project_api.DTO.Outcoming;
using Rentify_Project_api.Services;

namespace Rentify_Project_api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AdminController : ControllerBase
{
    private readonly IAdminService _adminService;

    public AdminController(IAdminService adminService) => _adminService = adminService;

    // ── Staff applications ───────────────────────────────────────────────

    /// <summary>Get all pending staff applications waiting for admin review.</summary>
    [HttpGet("staff-applications/pending")]
    public async Task<IActionResult> GetPendingApplications()
    {
        var apps = await _adminService.GetPendingApplicationsAsync();
        return Ok(apps);
    }

    /// <summary>Get all staff applications (all statuses).</summary>
    [HttpGet("staff-applications")]
    public async Task<IActionResult> GetAllApplications()
    {
        var apps = await _adminService.GetAllApplicationsAsync();
        return Ok(apps);
    }

    /// <summary>
    /// Approve or reject a staff application.
    /// Decision must be "Approved" or "Rejected".
    /// The applicant is notified automatically.
    /// </summary>
    [HttpPut("staff-applications/{id}/review")]
    public async Task<IActionResult> ReviewApplication(int id, [FromBody] ReviewStaffApplicationRequest request)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        var result = await _adminService.ReviewApplicationAsync(id, request);
        if (result.Message.Contains("not found") || result.Message.Contains("already been processed"))
            return BadRequest(result);
        return Ok(result);
    }

    // ── Staff account creation ───────────────────────────────────────────

    /// <summary>
    /// Create a unique staff account for an approved applicant.
    /// Requires the ApplicationId to be in Approved status.
    /// The applicant is notified with their new staff email.
    /// </summary>
    [HttpPost("staff-accounts")]
    public async Task<IActionResult> CreateStaffAccount([FromBody] CreateStaffAccountRequest request)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        var result = await _adminService.CreateStaffAccountAsync(request);
        if (result.Message.Contains("not found") ||
            result.Message.Contains("must be Approved") ||
            result.Message.Contains("does not match") ||
            result.Message.Contains("already exists"))
            return BadRequest(result);
        return Ok(result);
    }

    // ── Staff members dashboard ──────────────────────────────────────────

    /// <summary>
    /// Get all admin-created staff accounts with their linked application
    /// and original customer identity. This is the staff section of the admin dashboard.
    /// </summary>
    [HttpGet("staff")]
    public async Task<IActionResult> GetAllStaff()
    {
        var staff = await _adminService.GetAllStaffAsync();
        return Ok(staff);
    }

    // ── Notifications ────────────────────────────────────────────────────
    /// <summary>Get all notifications sent to the admin account.</summary>
    [HttpGet("notifications")]
    public async Task<IActionResult> GetNotifications()
    {
        var notifications = await _adminService.GetAdminNotificationsAsync();
        return Ok(notifications);
    }

    // ── Users overview ───────────────────────────────────────────────────

    /// <summary>Get all registered users (passwords excluded).</summary>
    [HttpGet("users")]
    public async Task<IActionResult> GetAllUsers()
    {
        var users = await _adminService.GetAllUsersAsync();
        return Ok(users);
    }
}
