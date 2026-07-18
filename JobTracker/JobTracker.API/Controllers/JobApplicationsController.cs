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
    [Authorize] // JWT token zaroori hai
    public class JobApplicationsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public JobApplicationsController(AppDbContext context)
        {
            _context = context;
        }

        // Helper — logged in user ka ID lo
        private int GetUserId() =>
            int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        // GET: api/jobapplications
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var userId = GetUserId();
            var applications = await _context.JobApplications
                .Where(j => j.UserId == userId)
                .OrderByDescending(j => j.AppliedDate)
                .Select(j => new
                {
                    j.Id,
                    j.CompanyName,
                    j.JobTitle,
                    j.Status,
                    j.AppliedDate,
                    j.Notes,
                    j.CreatedAt
                })
                .ToListAsync();

            return Ok(applications);
        }

        // GET: api/jobapplications/5
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var userId = GetUserId();
            var application = await _context.JobApplications
                .FirstOrDefaultAsync(j => j.Id == id && j.UserId == userId);

            if (application == null)
                return NotFound("Application not found.");

            return Ok(application);
        }

        // POST: api/jobapplications
        [HttpPost]
        public async Task<IActionResult> Create(CreateJobApplicationDto dto)
        {
            var userId = GetUserId();

            var application = new JobApplication
            {
                UserId = userId,
                CompanyName = dto.CompanyName,
                JobTitle = dto.JobTitle,
                AppliedDate = dto.AppliedDate,
                JobDescriptionText = dto.JobDescriptionText,
                Notes = dto.Notes,
                Status = ApplicationStatus.Applied
            };

            _context.JobApplications.Add(application);
            await _context.SaveChangesAsync();

            return Ok(application);
        }

        // PUT: api/jobapplications/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, UpdateJobApplicationDto dto)
        {
            var userId = GetUserId();
            var application = await _context.JobApplications
                .FirstOrDefaultAsync(j => j.Id == id && j.UserId == userId);

            if (application == null)
                return NotFound("Application not found.");

            if (dto.CompanyName != null)
                application.CompanyName = dto.CompanyName;
            if (dto.JobTitle != null)
                application.JobTitle = dto.JobTitle;
            if (dto.Status != null)
                application.Status = dto.Status.Value;
            if (dto.JobDescriptionText != null)
                application.JobDescriptionText = dto.JobDescriptionText;
            if (dto.Notes != null)
                application.Notes = dto.Notes;

            await _context.SaveChangesAsync();
            return Ok(application);
        }

        // DELETE: api/jobapplications/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var userId = GetUserId();
            var application = await _context.JobApplications
                .FirstOrDefaultAsync(j => j.Id == id && j.UserId == userId);

            if (application == null)
                return NotFound("Application not found.");

            _context.JobApplications.Remove(application);
            await _context.SaveChangesAsync();

            return Ok("Application deleted successfully.");
        }

        // GET: api/jobapplications/search
        [HttpGet("search")]
        public async Task<IActionResult> Search([FromQuery] SearchJobApplicationDto dto)
        {
            var userId = GetUserId();

            var query = _context.JobApplications
                .Where(j => j.UserId == userId)
                .AsQueryable();

            // Company name filter
            if (!string.IsNullOrEmpty(dto.CompanyName))
                query = query.Where(j => j.CompanyName
                    .Contains(dto.CompanyName));

            // Job title filter
            if (!string.IsNullOrEmpty(dto.JobTitle))
                query = query.Where(j => j.JobTitle
                    .Contains(dto.JobTitle));

            // Status filter
            if (dto.Status.HasValue)
                query = query.Where(j => j.Status == dto.Status.Value);

            // Date range filter
            if (dto.FromDate.HasValue)
                query = query.Where(j => j.AppliedDate >= dto.FromDate.Value);

            if (dto.ToDate.HasValue)
                query = query.Where(j => j.AppliedDate <= dto.ToDate.Value);

            // Sorting
            query = dto.SortBy?.ToLower() switch
            {
                "company" => dto.SortOrder == "asc"
                    ? query.OrderBy(j => j.CompanyName)
                    : query.OrderByDescending(j => j.CompanyName),
                _ => dto.SortOrder == "asc"
                    ? query.OrderBy(j => j.AppliedDate)
                    : query.OrderByDescending(j => j.AppliedDate)
            };

            var results = await query
                .Select(j => new
                {
                    j.Id,
                    j.CompanyName,
                    j.JobTitle,
                    j.Status,
                    j.AppliedDate,
                    j.Notes
                })
                .ToListAsync();

            return Ok(new
            {
                TotalCount = results.Count,
                Results = results
            });
        }

        // GET: api/jobapplications/filter?status=Interview
        [HttpGet("filter")]
        public async Task<IActionResult> FilterByStatus(
            [FromQuery] ApplicationStatus status)
        {
            var userId = GetUserId();
            var applications = await _context.JobApplications
                .Where(j => j.UserId == userId && j.Status == status)
                .OrderByDescending(j => j.AppliedDate)
                .ToListAsync();

            return Ok(applications);
        }
    }
}