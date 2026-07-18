namespace JobTracker.API.DTOs
{
    public class DashboardStatsDto
    {
        public int TotalApplications { get; set; }
        public int TotalApplied { get; set; }
        public int TotalInterviews { get; set; }
        public int TotalOffers { get; set; }
        public int TotalRejected { get; set; }
        public double ResponseRate { get; set; }
        public string MostAppliedCompany { get; set; } = string.Empty;
        public List<MonthlyStatDto> MonthlyStats { get; set; } = new();
    }

    public class MonthlyStatDto
    {
        public string Month { get; set; } = string.Empty;
        public int Count { get; set; }
    }
}