using JobTracker.Core.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using System.Text;
using System.Text.Json;

namespace JobTracker.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class CoverLetterController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _config;
        private readonly HttpClient _httpClient;

        public CoverLetterController(
            AppDbContext context,
            IConfiguration config,
            IHttpClientFactory httpClientFactory)
        {
            _context = context;
            _config = config;
            _httpClient = httpClientFactory.CreateClient();
        }

        private int GetUserId() =>
            int.Parse(User.FindFirstValue(
                ClaimTypes.NameIdentifier)!);

        // POST: api/coverletter/generate
        [HttpPost("generate")]
        public async Task<IActionResult> Generate(
            [FromBody] GenerateCoverLetterDto dto)
        {
            var userId = GetUserId();

            var application = await _context.JobApplications
                .FirstOrDefaultAsync(j =>
                    j.Id == dto.JobApplicationId &&
                    j.UserId == userId);

            if (application == null)
                return NotFound("Application not found.");

            var prompt = $"""
                Write a professional cover letter for:
                
                Company: {application.CompanyName}
                Position: {application.JobTitle}
                
                Job Description:
                {application.JobDescriptionText ?? dto.CandidateInfo}
                
                Candidate Info:
                {dto.CandidateInfo}
                
                Instructions:
                - Keep it concise (3-4 paragraphs)
                - Professional tone
                - Highlight relevant skills
                - End with a call to action
                """;

            try
            {
                var apiKey = _config["Groq:ApiKey"]!;

                var requestBody = new
                {
                    model = "llama-3.3-70b-versatile",
                    messages = new[]
                    {
                        new
                        {
                            role = "user",
                            content = prompt
                        }
                    },
                    max_tokens = 1000
                };

                var json = JsonSerializer.Serialize(requestBody);
                var content = new StringContent(
                    json, Encoding.UTF8, "application/json");

                _httpClient.DefaultRequestHeaders.Clear();
                _httpClient.DefaultRequestHeaders
                    .Add("Authorization", $"Bearer {apiKey}");

                var response = await _httpClient.PostAsync(
                    "https://api.groq.com/openai/v1/chat/completions",
                    content);

                var responseString = await response.Content
                    .ReadAsStringAsync();

                if (!response.IsSuccessStatusCode)
                    return BadRequest($"Groq Error: {responseString}");

                var groqResponse = JsonSerializer.Deserialize
                    <JsonElement>(responseString);

                var generatedText = groqResponse
                    .GetProperty("choices")[0]
                    .GetProperty("message")
                    .GetProperty("content")
                    .GetString()!;

                // Save to database
                var coverLetter = new JobTracker.Core.Models
                    .CoverLetter
                {
                    JobApplicationId = dto.JobApplicationId,
                    GeneratedText = generatedText
                };

                _context.CoverLetters.Add(coverLetter);
                await _context.SaveChangesAsync();

                return Ok(new { coverLetter = generatedText });
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message}");
            }
        }

        // GET: api/coverletter/{jobApplicationId}
        [HttpGet("{jobApplicationId}")]
        public async Task<IActionResult> GetByApplication(
            int jobApplicationId)
        {
            var userId = GetUserId();

            var application = await _context.JobApplications
                .FirstOrDefaultAsync(j =>
                    j.Id == jobApplicationId &&
                    j.UserId == userId);

            if (application == null)
                return NotFound();

            var coverLetter = await _context.CoverLetters
                .Where(c => c.JobApplicationId == jobApplicationId)
                .OrderByDescending(c => c.CreatedAt)
                .FirstOrDefaultAsync();

            if (coverLetter == null)
                return NotFound("No cover letter yet.");

            return Ok(new
            {
                coverLetter = coverLetter.GeneratedText
            });
        }
    }

    public class GenerateCoverLetterDto
    {
        public int JobApplicationId { get; set; }
        public string CandidateInfo { get; set; } = string.Empty;
    }
}