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
    public class CategoriasController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogger<CategoriasController> _logger;

        public CategoriasController(ApplicationDbContext context, ILogger<CategoriasController> logger)
        {
            _context = context;
            _logger = logger;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<CategoriaDto>>> GetTodas()
        {
            var categorias = await _context.Categorias
                .AsNoTracking()
                .OrderBy(c => c.NomeCategoria)
                .Select(c => new CategoriaDto
                {
                    CategoriaId = c.CategoriaId,
                    NomeCategoria = c.NomeCategoria,
                    TotalEventos = _context.Eventos.Count(e => e.CategoriaId == c.CategoriaId)
                })
                .ToListAsync();

            return Ok(categorias);
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<CategoriaDto>> GetPorId(int id)
        {
            var categoria = await _context.Categorias
                .AsNoTracking()
                .FirstOrDefaultAsync(c => c.CategoriaId == id);

            if (categoria == null)
            {
                return NotFound(new { message = "Categoria não encontrada." });
            }

            var totalEventos = await _context.Eventos
                .AsNoTracking()
                .CountAsync(e => e.CategoriaId == id);

            var dto = new CategoriaDto
            {
                CategoriaId = categoria.CategoriaId,
                NomeCategoria = categoria.NomeCategoria,
                TotalEventos = totalEventos
            };

            return Ok(dto);
        }

        [HttpPost]
        public async Task<ActionResult<CategoriaDto>> Criar([FromBody] CriarCategoriaRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var nomeNormalizado = request.NomeCategoria.Trim();

            var existe = await _context.Categorias
                .AnyAsync(c => c.NomeCategoria.ToLower() == nomeNormalizado.ToLower());

            if (existe)
            {
                return Conflict(new { message = "Já existe uma categoria com esse nome." });
            }

            var novaCategoria = new Categoria
            {
                NomeCategoria = nomeNormalizado
            };

            _context.Categorias.Add(novaCategoria);
            await _context.SaveChangesAsync();

            var dto = new CategoriaDto
            {
                CategoriaId = novaCategoria.CategoriaId,
                NomeCategoria = novaCategoria.NomeCategoria,
                TotalEventos = 0
            };

            return CreatedAtAction(nameof(GetPorId), new { id = novaCategoria.CategoriaId }, dto);
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> Atualizar(int id, [FromBody] AtualizarCategoriaRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var categoria = await _context.Categorias
                .FirstOrDefaultAsync(c => c.CategoriaId == id);

            if (categoria == null)
            {
                return NotFound(new { message = "Categoria não encontrada." });
            }

            var nomeNormalizado = request.NomeCategoria.Trim();

            var existeOutra = await _context.Categorias
                .AnyAsync(c =>
                    c.CategoriaId != id &&
                    c.NomeCategoria.ToLower() == nomeNormalizado.ToLower());

            if (existeOutra)
            {
                return Conflict(new { message = "Já existe outra categoria com esse nome." });
            }

            categoria.NomeCategoria = nomeNormalizado;
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Apagar(int id)
        {
            var categoria = await _context.Categorias
                .FirstOrDefaultAsync(c => c.CategoriaId == id);

            if (categoria == null)
            {
                return NotFound(new { message = "Categoria não encontrada." });
            }

            var temEventos = await _context.Eventos
                .AnyAsync(e => e.CategoriaId == id);

            if (temEventos)
            {
                return BadRequest(new
                {
                    message = "Não é possível apagar esta categoria porque existem eventos associados."
                });
            }

            _context.Categorias.Remove(categoria);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }


    public class CategoriaDto
    {
        public int CategoriaId { get; set; }
        public string NomeCategoria { get; set; } = string.Empty;
        public int TotalEventos { get; set; }
    }

    public class CriarCategoriaRequest
    {
        [Required]
        [StringLength(100, ErrorMessage = "O nome da categoria é demasiado longo (máx. 100 caracteres).")]
        public string NomeCategoria { get; set; } = string.Empty;
    }

    public class AtualizarCategoriaRequest
    {
        [Required]
        [StringLength(100, ErrorMessage = "O nome da categoria é demasiado longo (máx. 100 caracteres).")]
        public string NomeCategoria { get; set; } = string.Empty;
    }
}
