namespace JobTracker.API.DTOs
{
    public class CreateJobApplicationDto
    {
        public string CompanyName { get; set; } = string.Empty;
        public string JobTitle { get; set; } = string.Empty;
        public DateTime AppliedDate { get; set; }
        public string? JobDescriptionText { get; set; }
        public string? Notes { get; set; }
    }
}