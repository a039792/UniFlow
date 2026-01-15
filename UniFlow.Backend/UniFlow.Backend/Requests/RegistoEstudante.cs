using System.ComponentModel.DataAnnotations;

namespace UniFlow.Backend.Requests
{
    public class RegistoEstudante
    {
        [Required]
        public required string NomeCompleto { get; set; }

        [Required]
        public required string Email { get; set; }

        [Required]
        public required string NumeroEstudante { get; set; }
    }
}
