using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
namespace UniFlow.Backend.Models
{
    public class Evento
    {
        [Key]
        public int EventoId { get; set; }

        // 2. titulo: NVARCHAR, NOT NULL
        [Required]
        public required string Titulo { get; set; }

        // 3. tipo_evento: NVARCHAR, NOT NULL ('aula', 'prova', 'entrega de trabalho')
        [Required]
        public required string TipoEvento { get; set; }

        // 4. data_hora_inicio: DATETIME, NOT NULL
        [Required]
        public DateTime DataHoraInicio { get; set; }

        // 5. data_hora_fim: DATETIME, NOT NULL
        [Required]
        public DateTime DataHoraFim { get; set; }

        // 6. local: NVARCHAR, NULL
        public string? Local { get; set; }

        // 7. descricao: TEXT, NULL
        public string? Descricao { get; set; }

        // 8. estado: NVARCHAR, NOT NULL ('pendente', 'concluido')
        [Required]
        public required string Estado { get; set; }

        // 9. data_hora_envio: DATETIME, NOT NULL (Data/hora prevista para envio de lembrete)
        [Required]
        public DateTime DataHoraEnvio { get; set; }


        // ===============================================
        // Chaves Estrangeiras (Relações N para 1)
        // ===============================================

        // Estudante (Referência ao estudante) 
        public int EstudanteId { get; set; } // FK
        public Estudante Estudante { get; set; } = null!; // Propriedade de navegação (Não pode ser nula)

        // Disciplina (Referência à disciplina associada) 
        public int DisciplinaId { get; set; } // FK
        public Disciplina Disciplina { get; set; } = null!;

        // Categoria (Referência à categoria) 
        public int CategoriaId { get; set; } // FK
        public Categoria Categoria { get; set; } = null!;

        // ===============================================
        // Propriedades de Navegação (Relação 1 para N com Notificacao)
        // Um Evento pode gerar várias Notificações (1..*) 
        // ===============================================
        public ICollection<Notificacao> Notificacoes { get; set; } = new List<Notificacao>();
    }
}
