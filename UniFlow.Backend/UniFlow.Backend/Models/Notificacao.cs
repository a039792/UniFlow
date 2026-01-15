using System.ComponentModel.DataAnnotations;
namespace UniFlow.Backend.Models
{
    public class Notificacao
    {
        [Key]
        public int NotificacaoId { get; set; }

        // 2. tipo_notificacao: NVARCHAR, NOT NULL (push/email)
        [Required]
        public required string TipoNotificacao { get; set; }

        // 3. status_notificacao: NVARCHAR, NOT NULL (pendente, enviado, falhou)
        [Required]
        public required string StatusNotificacao { get; set; }

        // 4. data_hora_envio: DATETIME, NOT NULL
        [Required]
        public DateTime DataHoraEnvio { get; set; }

        // ===============================================
        // Chave Estrangeira (Relação N para 1)
        // ===============================================

        // Evento (Referência ao evento associado) 
        public int EventoId { get; set; } // FK
        public Evento Evento { get; set; } = null!;
    }
}
