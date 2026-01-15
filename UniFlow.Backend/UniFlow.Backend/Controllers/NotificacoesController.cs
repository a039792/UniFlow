using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using UniFlow.Backend.Data;
using UniFlow.Backend.Models;
using UniFlow.Backend.Services;

namespace UniFlow.Backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    //[Authorize]

    public class NotificacoesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly INotificationService _notificationService;
        private readonly ILogger<NotificacoesController> _logger;

        public NotificacoesController(
            ApplicationDbContext context,
            INotificationService notificationService,
            ILogger<NotificacoesController> logger)
        {
            _context = context;
            _notificationService = notificationService;
            _logger = logger;
        }

        private async Task<Estudante?> ObterEstudanteAtualAsync()
        {
            var emailClaim =
                User.FindFirst(ClaimTypes.Email)?.Value ??
                User.FindFirst("email")?.Value;

            if (string.IsNullOrWhiteSpace(emailClaim))
            {
                _logger.LogWarning("Não foi possível encontrar claim de email no utilizador autenticado.");
                return null;
            }

            var estudante = await _context.Estudantes
                .FirstOrDefaultAsync(e => e.Email == emailClaim);

            if (estudante == null)
            {
                _logger.LogWarning("Não foi encontrado Estudante na BD para o email {Email}", emailClaim);
            }

            return estudante;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<NotificacaoDto>>> GetMinhasNotificacoes()
        {
            var estudante = await ObterEstudanteAtualAsync();
            if (estudante == null)
            {
                return Unauthorized(new { message = "Estudante não encontrado para o utilizador autenticado." });
            }

            var notificacoes = await _context.Notificacoes
                .AsNoTracking()
                .Include(n => n.Evento)
                    .ThenInclude(e => e.Disciplina)
                .Include(n => n.Evento)
                    .ThenInclude(e => e.Categoria)
                .Where(n => n.Evento.EstudanteId == estudante.EstudanteId)
                .OrderByDescending(n => n.DataHoraEnvio)
                .ToListAsync();

            var dtos = notificacoes.Select(n => new NotificacaoDto
            {
                NotificacaoId = n.NotificacaoId,
                TipoNotificacao = n.TipoNotificacao,
                StatusNotificacao = n.StatusNotificacao,
                DataHoraEnvio = n.DataHoraEnvio,
                EventoId = n.EventoId,
                TituloEvento = n.Evento?.Titulo ?? string.Empty,
                DataHoraInicioEvento = n.Evento?.DataHoraInicio ?? DateTime.MinValue,
                NomeDisciplina = n.Evento?.Disciplina?.NomeDisciplina ?? string.Empty,
                NomeCategoria = n.Evento?.Categoria?.NomeCategoria ?? string.Empty
            });

            return Ok(dtos);
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<NotificacaoDto>> GetNotificacao(int id)
        {
            var estudante = await ObterEstudanteAtualAsync();
            if (estudante == null)
            {
                return Unauthorized(new { message = "Estudante não encontrado para o utilizador autenticado." });
            }

            var n = await _context.Notificacoes
                .AsNoTracking()
                .Include(x => x.Evento)
                    .ThenInclude(e => e.Disciplina)
                .Include(x => x.Evento)
                    .ThenInclude(e => e.Categoria)
                .FirstOrDefaultAsync(x =>
                    x.NotificacaoId == id &&
                    x.Evento.EstudanteId == estudante.EstudanteId);

            if (n == null)
            {
                return NotFound(new { message = "Notificação não encontrada." });
            }

            var dto = new NotificacaoDto
            {
                NotificacaoId = n.NotificacaoId,
                TipoNotificacao = n.TipoNotificacao,
                StatusNotificacao = n.StatusNotificacao,
                DataHoraEnvio = n.DataHoraEnvio,
                EventoId = n.EventoId,
                TituloEvento = n.Evento?.Titulo ?? string.Empty,
                DataHoraInicioEvento = n.Evento?.DataHoraInicio ?? DateTime.MinValue,
                NomeDisciplina = n.Evento?.Disciplina?.NomeDisciplina ?? string.Empty,
                NomeCategoria = n.Evento?.Categoria?.NomeCategoria ?? string.Empty
            };

            return Ok(dto);
        }

     
        [HttpPatch("{id:int}/status")]
        public async Task<IActionResult> AtualizarStatus(
            int id,
            [FromBody] AtualizarStatusNotificacaoRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var estudante = await ObterEstudanteAtualAsync();
            if (estudante == null)
            {
                return Unauthorized(new { message = "Estudante não encontrado para o utilizador autenticado." });
            }

            var notificacao = await _context.Notificacoes
                .Include(n => n.Evento)
                .FirstOrDefaultAsync(n =>
                    n.NotificacaoId == id &&
                    n.Evento.EstudanteId == estudante.EstudanteId);

            if (notificacao == null)
            {
                return NotFound(new { message = "Notificação não encontrada." });
            }

            notificacao.StatusNotificacao = request.Status.Trim();
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpPost("gerar")]
    
        public async Task<IActionResult> GerarNotificacoes()
        {
            await _notificationService.GerarNotificacoesPendentesAsync();
            return Ok(new { message = "Processamento de geração de notificações concluído." });
        }

        [HttpPost("enviar")]
        public async Task<IActionResult> EnviarNotificacoes()
        {
            await _notificationService.EnviarNotificacoesPendentesAsync();
            return Ok(new { message = "Processamento de envio de notificações concluído." });
        }
    }

    public class NotificacaoDto
    {
        public int NotificacaoId { get; set; }
        public string TipoNotificacao { get; set; } = string.Empty;
        public string StatusNotificacao { get; set; } = string.Empty;
        public DateTime DataHoraEnvio { get; set; }

        public int EventoId { get; set; }
        public string TituloEvento { get; set; } = string.Empty;
        public DateTime DataHoraInicioEvento { get; set; }

        public string NomeDisciplina { get; set; } = string.Empty;
        public string NomeCategoria { get; set; } = string.Empty;
    }

    public class AtualizarStatusNotificacaoRequest
    {
        [Required]
        [StringLength(50)]
        public string Status { get; set; } = "lida";
    }
}
