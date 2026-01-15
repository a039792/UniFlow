using System.ComponentModel.DataAnnotations;

namespace UniFlow.Backend.Models
{
    public class Disciplina
    {
        [Key]
        public int DisciplinaId { get; set; }

        [Required]
        public required string NomeDisciplina { get; set; }

        
        public ICollection<Evento> Eventos { get; set; } = new List<Evento>();

    }
}

