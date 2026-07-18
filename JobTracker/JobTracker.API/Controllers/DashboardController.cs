using JobTracker.API.DTOs;
using JobTracker.Core.Data;
using JobTracker.Core.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace JobTracker.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class DashboardController : ControllerBase
    {
        private readonly AppDbContext _context;

        public DashboardController(AppDbContext context)
        {
            _context = context;
        }

        private int GetUserId() =>
            int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        // GET: api/dashboard/stats
        [HttpGet("stats")]
        public async Task<IActionResult> GetStats()
        {
            var userId = GetUserId();

            var applications = await _context.JobApplications
                .Where(j => j.UserId == userId)
                .ToListAsync();

            if (!applications.Any())
                return Ok(new DashboardStatsDto());

            var total = applications.Count;
            var totalApplied = applications
                .Count(j => j.Status == ApplicationStatus.Applied);
            var totalInterviews = applications
                .Count(j => j.Status == ApplicationStatus.Interview);
            var totalOffers = applications
                .Count(j => j.Status == ApplicationStatus.Offer);
            var totalRejected = applications
                .Count(j => j.Status == ApplicationStatus.Rejected);

            // Response rate = (Interviews + Offers) / Total * 100
            var responseRate = Math.Round(
                (double)(totalInterviews + totalOffers) / total * 100, 1);

            // Most applied company
            var mostApplied = applications
                .GroupBy(j => j.CompanyName)
                .OrderByDescending(g => g.Count())
                .Select(g => g.Key)
                .FirstOrDefault() ?? "N/A";

            // Monthly stats (last 6 months)
            var monthlyStats = applications
                .GroupBy(j => j.AppliedDate.ToString("MMM yyyy"))
                .Select(g => new MonthlyStatDto
                {
                    Month = g.Key,
                    Count = g.Count()
                })
                .OrderBy(m => m.Month)
                .TakeLast(6)
                .ToList();

            var stats = new DashboardStatsDto
            {
                TotalApplications = total,
                TotalApplied = totalApplied,
                TotalInterviews = totalInterviews,
                TotalOffers = totalOffers,
                TotalRejected = totalRejected,
                ResponseRate = responseRate,
                MostAppliedCompany = mostApplied,
                MonthlyStats = monthlyStats
            };

            return Ok(stats);
        }

        // GET: api/dashboard/recent
        [HttpGet("recent")]
        public async Task<IActionResult> GetRecent()
        {
            var userId = GetUserId();

            var recent = await _context.JobApplications
                .Where(j => j.UserId == userId)
                .OrderByDescending(j => j.CreatedAt)
                .Take(5)
                .Select(j => new
                {
                    j.Id,
                    j.CompanyName,
                    j.JobTitle,
                    j.Status,
                    j.AppliedDate
                })
                .ToListAsync();

            return Ok(recent);
        }
    }
}