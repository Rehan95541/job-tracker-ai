using JobTracker.Core.Models;

namespace JobTracker.API.DTOs
{
    public class UpdateJobApplicationDto
    {
        public string? CompanyName { get; set; }
        public string? JobTitle { get; set; }
        public ApplicationStatus? Status { get; set; }
        public string? JobDescriptionText { get; set; }
        public string? Notes { get; set; }
    }
}