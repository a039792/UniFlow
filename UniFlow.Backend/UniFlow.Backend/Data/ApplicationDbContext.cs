using Microsoft.EntityFrameworkCore;
using UniFlow.Backend.Models;
using Microsoft.EntityFrameworkCore.Design;

namespace UniFlow.Backend.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }
        public ApplicationDbContext()
        {
        }

        public DbSet<Estudante> Estudantes { get; set; } = null!;
        public DbSet<Disciplina> Disciplinas { get; set; } = null!;
        public DbSet<Categoria> Categorias { get; set; } = null!;
        public DbSet<Evento> Eventos { get; set; } = null!;
        public DbSet<Notificacao> Notificacoes { get; set; } = null!;


        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // Configurações Adicionais (Restrições UNIQUE e CHECK Constraint)
            modelBuilder.Entity<Estudante>()
                .HasIndex(e => e.NumeroEstudante)
                .IsUnique();

            modelBuilder.Entity<Estudante>()
                .HasIndex(e => e.Email)
                .IsUnique();

            modelBuilder.Entity<Evento>()
                .ToTable(t => t.HasCheckConstraint("CH_Evento_DataFim", "[DataHoraFim] >= [DataHoraInicio]"));

            base.OnModelCreating(modelBuilder);
        }
    }
    public class ApplicationDbContextFactory : IDesignTimeDbContextFactory<ApplicationDbContext>
    {
        public ApplicationDbContext CreateDbContext(string[] args)
        {
            var optionsBuilder = new DbContextOptionsBuilder<ApplicationDbContext>();

            string connectionStrings = "Server=tcp:uniflowserver.database.windows.net,1433;Initial Catalog=uniflowdb;Persist Security Info=False;User ID=UniFlow;Password=Sylvandry$84;MultipleActiveResultSets=False;Encrypt=True;TrustServerCertificate=False;Connection Timeout=30;";

            optionsBuilder.UseSqlServer(connectionStrings);

            return new ApplicationDbContext(optionsBuilder.Options);
        }
    }
}
