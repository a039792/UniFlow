using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;
using UniFlow.Backend.Data;
using UniFlow.Backend.Models;

namespace UniFlow.Backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    //[Authorize]
    public class DisciplinasController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogger<DisciplinasController> _logger;

        public DisciplinasController(ApplicationDbContext context, ILogger<DisciplinasController> logger)
        {
            _context = context;
            _logger = logger;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<DisciplinaDto>>> GetTodas()
        {
            var disciplinas = await _context.Disciplinas
                .AsNoTracking()
                .OrderBy(d => d.NomeDisciplina)
                .Select(d => new DisciplinaDto
                {
                    DisciplinaId = d.DisciplinaId,
                    NomeDisciplina = d.NomeDisciplina,
                    TotalEventos = _context.Eventos.Count(e => e.DisciplinaId == d.DisciplinaId)
                })
                .ToListAsync();

            return Ok(disciplinas);
        }

        // ------------------------------------------------------------
        [HttpGet("{id:int}")]
        public async Task<ActionResult<DisciplinaDto>> GetPorId(int id)
        {
            var disciplina = await _context.Disciplinas
                .AsNoTracking()
                .FirstOrDefaultAsync(d => d.DisciplinaId == id);

            if (disciplina == null)
            {
                return NotFound(new { message = "Disciplina não encontrada." });
            }

            var totalEventos = await _context.Eventos
                .AsNoTracking()
                .CountAsync(e => e.DisciplinaId == id);

            var dto = new DisciplinaDto
            {
                DisciplinaId = disciplina.DisciplinaId,
                NomeDisciplina = disciplina.NomeDisciplina,
                TotalEventos = totalEventos
            };

            return Ok(dto);
        }

        [HttpPost]
        public async Task<ActionResult<DisciplinaDto>> Criar([FromBody] CriarDisciplinaRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var nomeNormalizado = request.NomeDisciplina.Trim();

            var existe = await _context.Disciplinas
                .AnyAsync(d => d.NomeDisciplina.ToLower() == nomeNormalizado.ToLower());

            if (existe)
            {
                return Conflict(new { message = "Já existe uma disciplina com esse nome." });
            }

            var novaDisciplina = new Disciplina
            {
                NomeDisciplina = nomeNormalizado
            };

            _context.Disciplinas.Add(novaDisciplina);
            await _context.SaveChangesAsync();

            var dto = new DisciplinaDto
            {
                DisciplinaId = novaDisciplina.DisciplinaId,
                NomeDisciplina = novaDisciplina.NomeDisciplina,
                TotalEventos = 0
            };

            return CreatedAtAction(nameof(GetPorId), new { id = novaDisciplina.DisciplinaId }, dto);
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> Atualizar(int id, [FromBody] AtualizarDisciplinaRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var disciplina = await _context.Disciplinas
                .FirstOrDefaultAsync(d => d.DisciplinaId == id);

            if (disciplina == null)
            {
                return NotFound(new { message = "Disciplina não encontrada." });
            }

            var nomeNormalizado = request.NomeDisciplina.Trim();

            var existeOutra = await _context.Disciplinas
                .AnyAsync(d =>
                    d.DisciplinaId != id &&
                    d.NomeDisciplina.ToLower() == nomeNormalizado.ToLower());

            if (existeOutra)
            {
                return Conflict(new { message = "Já existe outra disciplina com esse nome." });
            }

            disciplina.NomeDisciplina = nomeNormalizado;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Apagar(int id)
        {
            var disciplina = await _context.Disciplinas
                .FirstOrDefaultAsync(d => d.DisciplinaId == id);

            if (disciplina == null)
            {
                return NotFound(new { message = "Disciplina não encontrada." });
            }

            var temEventos = await _context.Eventos
                .AnyAsync(e => e.DisciplinaId == id);

            if (temEventos)
            {
                return BadRequest(new
                {
                    message = "Não é possível apagar esta disciplina porque existem eventos associados."
                });
            }

            _context.Disciplinas.Remove(disciplina);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }


    public class DisciplinaDto
    {
        public int DisciplinaId { get; set; }
        public string NomeDisciplina { get; set; } = string.Empty;
        public int TotalEventos { get; set; }
    }

    public class CriarDisciplinaRequest
    {
        [Required]
        [StringLength(150, ErrorMessage = "O nome da disciplina é demasiado longo (máx. 150 caracteres).")]
        public string NomeDisciplina { get; set; } = string.Empty;
    }

    public class AtualizarDisciplinaRequest
    {
        [Required]
        [StringLength(150, ErrorMessage = "O nome da disciplina é demasiado longo (máx. 150 caracteres).")]
        public string NomeDisciplina { get; set; } = string.Empty;
    }
}
