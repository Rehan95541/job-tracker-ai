using JobTracker.Core.Models;

namespace JobTracker.API.DTOs
{
    public class SearchJobApplicationDto
    {
        public string? CompanyName { get; set; }
        public string? JobTitle { get; set; }
        public ApplicationStatus? Status { get; set; }
        public DateTime? FromDate { get; set; }
        public DateTime? ToDate { get; set; }
        public string? SortBy { get; set; } = "date"; // date or company
        public string? SortOrder { get; set; } = "desc"; // asc or desc
    }
}