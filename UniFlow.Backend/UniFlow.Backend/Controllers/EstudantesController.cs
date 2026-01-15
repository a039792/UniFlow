using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using UniFlow.Backend.Data;
using UniFlow.Backend.Models;
using UniFlow.Backend.Requests;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;

namespace UniFlow.Backend.Controllers

{
    [Route("api/[controller]")] 
    [ApiController]

    public class EstudantesController : ControllerBase
    {
        // Injeção de dependência do contexto do BD
        private readonly ApplicationDbContext _context;

        public EstudantesController(ApplicationDbContext context)
        {
            _context = context;
        }

        // Endpoint para finalizar o registro (URL: /api/Estudantes/finalizar-registro)
        [AllowAnonymous]
        [HttpPost("finalizar-registro")]
        public async Task<IActionResult> FinalizarRegistro([FromBody] RegistoEstudante dados)
        {
            if (await _context.Estudantes.AnyAsync(e => e.NumeroEstudante == dados.NumeroEstudante))
            {
                return BadRequest(new { message = "Número de estudante já registrado. Por favor, verifique." });
            }

            var novoEstudante = new Estudante
            {
                NomeCompleto = dados.NomeCompleto,
                Email = dados.Email,
                NumeroEstudante = dados.NumeroEstudante,
                DataRegisto = DateTime.UtcNow // Data e hora do registro
            };

            _context.Estudantes.Add(novoEstudante);
            await _context.SaveChangesAsync();

            return StatusCode(201, new 
            { message = "Registo finalizado com sucesso.",
              estudanteId = novoEstudante.EstudanteId 
            });
        }

        // Get /api/Estudantes/me
        //[Authorize]
        [HttpGet("atual")]
        public async Task<IActionResult> GetPerfil()
        {
            var email = User.FindFirst(ClaimTypes.Email)?.Value
                        ?? User.Identity?.Name;

            if (string.IsNullOrEmpty(email))
            {
                return Unauthorized("Não foi possível identificar o utilizador autenticado.");
            }

            var estudante = await _context.Estudantes
                .AsNoTracking()
                .FirstOrDefaultAsync(e => e.Email == email);

            if (estudante == null)
            {
                return NotFound("Estudante não encontrado na base de dados.");
            }

            return Ok(new
            {
                estudante.EstudanteId,
                estudante.NomeCompleto,
                estudante.Email,
                estudante.NumeroEstudante,
                estudante.DataRegisto
            });
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var estudante = await _context.Estudantes.FindAsync(id);
            if (estudante == null) return NotFound();

            return Ok(estudante);
        }
    }
}
