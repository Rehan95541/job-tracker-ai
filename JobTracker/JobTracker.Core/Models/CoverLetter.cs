namespace JobTracker.Core.Models
{
    public class CoverLetter
    {
        public int Id { get; set; }
        public int JobApplicationId { get; set; }
        public string GeneratedText { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public JobApplication JobApplication { get; set; } = null!;
    }
}