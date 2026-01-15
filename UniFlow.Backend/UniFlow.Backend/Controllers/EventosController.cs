using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using UniFlow.Backend.Data;
using UniFlow.Backend.Models;

namespace UniFlow.Backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    //[Authorize]
    public class EventosController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogger<EventosController> _logger;

        public EventosController(ApplicationDbContext context, ILogger<EventosController> logger)
        {
            _context = context;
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

        private async Task<Estudante?> ObterEstudantePorAuthOuQueryAsync(int? estudanteId)
        {
            // 1) por autenticação
            var estudanteAuth = await ObterEstudanteAtualAsync();
            if (estudanteAuth != null) return estudanteAuth;

            // 2) fallback: query (para consumo externo sem autenticação)
            if (estudanteId.HasValue)
            {
                return await _context.Estudantes
                    .AsNoTracking()
                    .FirstOrDefaultAsync(e => e.EstudanteId == estudanteId.Value);
            }

            return null;
        }

        private static EventoDto MapToDto(Evento e)
        {
            return new EventoDto
            {
                EventoId = e.EventoId,
                Titulo = e.Titulo,
                TipoEvento = e.TipoEvento,
                DataHoraInicio = e.DataHoraInicio,
                DataHoraFim = e.DataHoraFim,
                Local = e.Local,
                Descricao = e.Descricao,
                Estado = e.Estado,
                DataHoraEnvio = e.DataHoraEnvio,
                EstudanteId = e.EstudanteId,
                DisciplinaId = e.DisciplinaId,
                CategoriaId = e.CategoriaId,
                NomeDisciplina = e.Disciplina?.NomeDisciplina ?? string.Empty,
                NomeCategoria = e.Categoria?.NomeCategoria ?? string.Empty
            };
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<EventoDto>>> GetEventos(
            [FromQuery] DateTime? inicio,
            [FromQuery] DateTime? fim,
            [FromQuery] int? estudanteId)
        {
            var estudante = await ObterEstudantePorAuthOuQueryAsync(estudanteId);
            if (estudante == null)
            {
                return BadRequest(new
                {
                    message = "Acesso sem autenticação: envie estudanteId na query. Ex.: GET /api/Eventos?estudanteId=1"
                });
            }

            var query = _context.Eventos
                .AsNoTracking()
                .Include(e => e.Disciplina)
                .Include(e => e.Categoria)
                .Where(e => e.EstudanteId == estudante.EstudanteId);

            if (inicio.HasValue)
                query = query.Where(e => e.DataHoraInicio >= inicio.Value);

            if (fim.HasValue)
                query = query.Where(e => e.DataHoraInicio < fim.Value);

            var eventos = await query
                .OrderBy(e => e.DataHoraInicio)
                .ToListAsync();

            return Ok(eventos.Select(MapToDto));
        }

        [HttpGet("dia")]
        public async Task<ActionResult<IEnumerable<EventoDto>>> GetEventosDia(
            [FromQuery] DateTime? data,
            [FromQuery] int? estudanteId)
        {
            var estudante = await ObterEstudantePorAuthOuQueryAsync(estudanteId);
            if (estudante == null)
            {
                return BadRequest(new
                {
                    message = "Acesso sem autenticação: envie estudanteId. Ex.: GET /api/Eventos/dia?data=2026-01-10&estudanteId=1"
                });
            }

            var dia = (data?.Date) ?? DateTime.Today;
            var diaSeguinte = dia.AddDays(1);

            var eventos = await _context.Eventos
                .AsNoTracking()
                .Include(e => e.Disciplina)
                .Include(e => e.Categoria)
                .Where(e => e.EstudanteId == estudante.EstudanteId
                            && e.DataHoraInicio >= dia
                            && e.DataHoraInicio < diaSeguinte)
                .OrderBy(e => e.DataHoraInicio)
                .ToListAsync();

            return Ok(eventos.Select(MapToDto));
        }

        [HttpGet("semana")]
        public async Task<ActionResult<IEnumerable<EventoDto>>> GetEventosSemana(
            [FromQuery] DateTime? inicioSemana,
            [FromQuery] int? estudanteId)
        {
            var estudante = await ObterEstudantePorAuthOuQueryAsync(estudanteId);
            if (estudante == null)
            {
                return BadRequest(new
                {
                    message = "Acesso sem autenticação: envie estudanteId. Ex.: GET /api/Eventos/semana?inicioSemana=2026-01-06&estudanteId=1"
                });
            }

            DateTime inicio;
            if (inicioSemana.HasValue)
            {
                inicio = inicioSemana.Value.Date;
            }
            else
            {
                var hoje = DateTime.Today;
                int diff = (7 + (hoje.DayOfWeek - DayOfWeek.Monday)) % 7;
                inicio = hoje.AddDays(-diff).Date;
            }

            var fim = inicio.AddDays(7);

            var eventos = await _context.Eventos
                .AsNoTracking()
                .Include(e => e.Disciplina)
                .Include(e => e.Categoria)
                .Where(e => e.EstudanteId == estudante.EstudanteId
                            && e.DataHoraInicio >= inicio
                            && e.DataHoraInicio < fim)
                .OrderBy(e => e.DataHoraInicio)
                .ToListAsync();

            return Ok(eventos.Select(MapToDto));
        }

        [HttpGet("mes")]
        public async Task<ActionResult<IEnumerable<EventoDto>>> GetEventosMes(
            [FromQuery] int? ano,
            [FromQuery] int? mes,
            [FromQuery] int? estudanteId)
        {
            var estudante = await ObterEstudantePorAuthOuQueryAsync(estudanteId);
            if (estudante == null)
            {
                return BadRequest(new
                {
                    message = "Acesso sem autenticação: envie estudanteId. Ex.: GET /api/Eventos/mes?ano=2026&mes=1&estudanteId=1"
                });
            }

            var hoje = DateTime.Today;
            int anoFinal = ano ?? hoje.Year;
            int mesFinal = mes ?? hoje.Month;

            if (mesFinal < 1 || mesFinal > 12)
            {
                return BadRequest(new { message = "O parâmetro 'mes' deve estar entre 1 e 12." });
            }

            var inicio = new DateTime(anoFinal, mesFinal, 1);
            var fim = inicio.AddMonths(1);

            var eventos = await _context.Eventos
                .AsNoTracking()
                .Include(e => e.Disciplina)
                .Include(e => e.Categoria)
                .Where(e => e.EstudanteId == estudante.EstudanteId
                            && e.DataHoraInicio >= inicio
                            && e.DataHoraInicio < fim)
                .OrderBy(e => e.DataHoraInicio)
                .ToListAsync();

            return Ok(eventos.Select(MapToDto));
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<EventoDto>> GetEvento(
            int id,
            [FromQuery] int? estudanteId)
        {
            var estudante = await ObterEstudantePorAuthOuQueryAsync(estudanteId);
            if (estudante == null)
            {
                return BadRequest(new
                {
                    message = "Acesso sem autenticação: envie estudanteId. Ex.: GET /api/Eventos/5?estudanteId=1"
                });
            }

            var evento = await _context.Eventos
                .AsNoTracking()
                .Include(e => e.Disciplina)
                .Include(e => e.Categoria)
                .FirstOrDefaultAsync(e => e.EventoId == id && e.EstudanteId == estudante.EstudanteId);

            if (evento == null)
            {
                return NotFound(new { message = "Evento não encontrado." });
            }

            return Ok(MapToDto(evento));
        }

        [HttpPost]
        public async Task<ActionResult<EventoDto>> CriarEvento([FromBody] CriarEventoRequest request)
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

            if (request.DataHoraFim < request.DataHoraInicio)
            {
                return BadRequest(new { message = "A data/hora de fim não pode ser anterior à de início." });
            }

            // valida existência das FKs
            var disciplinaExiste = await _context.Disciplinas
                .AnyAsync(d => d.DisciplinaId == request.DisciplinaId);
            var categoriaExiste = await _context.Categorias
                .AnyAsync(c => c.CategoriaId == request.CategoriaId);

            if (!disciplinaExiste || !categoriaExiste)
            {
                return BadRequest(new { message = "Disciplina ou categoria inválida." });
            }

            var evento = new Evento
            {
                Titulo = request.Titulo.Trim(),
                TipoEvento = request.TipoEvento.Trim(),
                DataHoraInicio = request.DataHoraInicio,
                DataHoraFim = request.DataHoraFim,
                Local = string.IsNullOrWhiteSpace(request.Local) ? null : request.Local.Trim(),
                Descricao = string.IsNullOrWhiteSpace(request.Descricao) ? null : request.Descricao.Trim(),
                Estado = request.Estado?.Trim() ?? "pendente",
                DataHoraEnvio = request.DataHoraEnvio,
                EstudanteId = estudante.EstudanteId,
                DisciplinaId = request.DisciplinaId,
                CategoriaId = request.CategoriaId
            };

            _context.Eventos.Add(evento);
            await _context.SaveChangesAsync();

            // recarregar com includes para devolver DTO completo
            await _context.Entry(evento).Reference(e => e.Disciplina).LoadAsync();
            await _context.Entry(evento).Reference(e => e.Categoria).LoadAsync();

            var dto = MapToDto(evento);

            return CreatedAtAction(nameof(GetEvento), new { id = evento.EventoId }, dto);
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> AtualizarEvento(int id, [FromBody] AtualizarEventoRequest request)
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

            var evento = await _context.Eventos
                .FirstOrDefaultAsync(e => e.EventoId == id && e.EstudanteId == estudante.EstudanteId);

            if (evento == null)
            {
                return NotFound(new { message = "Evento não encontrado." });
            }

            if (request.DataHoraFim < request.DataHoraInicio)
            {
                return BadRequest(new { message = "A data/hora de fim não pode ser anterior à de início." });
            }

            // valida FKs
            var disciplinaExiste = await _context.Disciplinas
                .AnyAsync(d => d.DisciplinaId == request.DisciplinaId);
            var categoriaExiste = await _context.Categorias
                .AnyAsync(c => c.CategoriaId == request.CategoriaId);

            if (!disciplinaExiste || !categoriaExiste)
            {
                return BadRequest(new { message = "Disciplina ou categoria inválida." });
            }

            evento.Titulo = request.Titulo.Trim();
            evento.TipoEvento = request.TipoEvento.Trim();
            evento.DataHoraInicio = request.DataHoraInicio;
            evento.DataHoraFim = request.DataHoraFim;
            evento.Local = string.IsNullOrWhiteSpace(request.Local) ? null : request.Local.Trim();
            evento.Descricao = string.IsNullOrWhiteSpace(request.Descricao) ? null : request.Descricao.Trim();
            evento.Estado = request.Estado?.Trim() ?? evento.Estado;
            evento.DataHoraEnvio = request.DataHoraEnvio;
            evento.DisciplinaId = request.DisciplinaId;
            evento.CategoriaId = request.CategoriaId;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpPatch("{id:int}/estado")]
        public async Task<IActionResult> AtualizarEstado(int id, [FromBody] AtualizarEstadoEventoRequest request)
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

            var evento = await _context.Eventos
                .FirstOrDefaultAsync(e => e.EventoId == id && e.EstudanteId == estudante.EstudanteId);

            if (evento == null)
            {
                return NotFound(new { message = "Evento não encontrado." });
            }

            evento.Estado = request.Estado.Trim();
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> ApagarEvento(int id)
        {
            var estudante = await ObterEstudanteAtualAsync();
            if (estudante == null)
            {
                return Unauthorized(new { message = "Estudante não encontrado para o utilizador autenticado." });
            }

            var evento = await _context.Eventos
                .Include(e => e.Notificacoes)
                .FirstOrDefaultAsync(e => e.EventoId == id && e.EstudanteId == estudante.EstudanteId);

            if (evento == null)
            {
                return NotFound(new { message = "Evento não encontrado." });
            }

            _context.Notificacoes.RemoveRange(evento.Notificacoes);
            _context.Eventos.Remove(evento);

            await _context.SaveChangesAsync();

            return NoContent();
        }
    }

    // DTOs e Requests auxiliares

    public class EventoDto
    {
        public int EventoId { get; set; }
        public string Titulo { get; set; } = string.Empty;
        public string TipoEvento { get; set; } = string.Empty;
        public DateTime DataHoraInicio { get; set; }
        public DateTime DataHoraFim { get; set; }
        public string? Local { get; set; }
        public string? Descricao { get; set; }
        public string Estado { get; set; } = "pendente";
        public DateTime DataHoraEnvio { get; set; }

        public int EstudanteId { get; set; }
        public int DisciplinaId { get; set; }
        public int CategoriaId { get; set; }

        public string NomeDisciplina { get; set; } = string.Empty;
        public string NomeCategoria { get; set; } = string.Empty;
    }

    public class CriarEventoRequest
    {
        [Required]
        [StringLength(200)]
        public string Titulo { get; set; } = string.Empty;

        [Required]
        [StringLength(100)]
        public string TipoEvento { get; set; } = string.Empty;

        [Required]
        public DateTime DataHoraInicio { get; set; }

        [Required]
        public DateTime DataHoraFim { get; set; }

        public string? Local { get; set; }
        public string? Descricao { get; set; }

        public string? Estado { get; set; }

        [Required]
        public DateTime DataHoraEnvio { get; set; }

        [Required]
        public int DisciplinaId { get; set; }

        [Required]
        public int CategoriaId { get; set; }
    }

    public class AtualizarEventoRequest
    {
        [Required]
        [StringLength(200)]
        public string Titulo { get; set; } = string.Empty;

        [Required]
        [StringLength(100)]
        public string TipoEvento { get; set; } = string.Empty;

        [Required]
        public DateTime DataHoraInicio { get; set; }

        [Required]
        public DateTime DataHoraFim { get; set; }

        public string? Local { get; set; }
        public string? Descricao { get; set; }

        public string? Estado { get; set; }

        [Required]
        public DateTime DataHoraEnvio { get; set; }

        [Required]
        public int DisciplinaId { get; set; }

        [Required]
        public int CategoriaId { get; set; }
    }

    public class AtualizarEstadoEventoRequest
    {
        [Required]
        [StringLength(50)]
        public string Estado { get; set; } = "pendente";
    }
}

