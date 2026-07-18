using JobTracker.Core.Models;
using Microsoft.EntityFrameworkCore;

namespace JobTracker.Core.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options) { }

        public DbSet<User> Users { get; set; }
        public DbSet<JobApplication> JobApplications { get; set; }
        public DbSet<CoverLetter> CoverLetters { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<User>()
                .HasIndex(u => u.Email)
                .IsUnique();

            modelBuilder.Entity<JobApplication>()
                .Property(j => j.Status)
                .HasConversion<string>();
        }
    }
}