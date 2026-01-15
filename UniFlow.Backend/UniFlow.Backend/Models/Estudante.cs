using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace UniFlow.Backend.Models
{
    public class Estudante
    {
        [Key]
        public int EstudanteId { get; set; }

        [Required]
        public required string NomeCompleto { get; set; }

        [Required]
        public required string NumeroEstudante { get; set;}

        [Required]
        public required string Email { get; set; } 
        
        [Required]
        public DateTime DataRegisto { get; set; }


        // linha que cria o lado "Muitos" da relação no modelo Estudante
        public ICollection<Evento> Eventos { get; set; } = new List<Evento>();
    }
}
