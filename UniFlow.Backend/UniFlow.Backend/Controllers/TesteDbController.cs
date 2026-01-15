using Microsoft.AspNetCore.Mvc;
using UniFlow.Backend.Data;
using Microsoft.EntityFrameworkCore;


namespace UniFlow.Backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]

    public class TesteDbController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public TesteDbController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("status")]
        public async Task<IActionResult> GetDbStatus()
        {
            try
            {
                await _context.Estudantes.CountAsync();
                return Ok("backend rodando! Conexão com Azure SQL (uniflowdb) OK.");
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"Erro de conexão: {ex.Message}");
            }
        }
    }
}
