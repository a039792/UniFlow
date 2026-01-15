using System.ComponentModel.DataAnnotations;
namespace UniFlow.Backend.Models
{
    public class Categoria
    {
        [Key]
        public int CategoriaId { get; set; }

        // 2. nome_categoria: NVARCHAR, NOT NULL
        [Required]
        public required string NomeCategoria { get; set; }

        public ICollection<Evento> Eventos { get; set; } = new List<Evento>();

    }
}
