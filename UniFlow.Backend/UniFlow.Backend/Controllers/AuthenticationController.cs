using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication.Google;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using UniFlow.Backend.Data;

namespace UniFlow.Backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthenticationController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogger<AuthenticationController> _logger;

        public AuthenticationController(ApplicationDbContext context, ILogger<AuthenticationController> logger)
        {
            _context = context;
            _logger = logger;
        }

        // 1. ENDPOINT PARA INICIAR O LOGIN COM GOOGLE
        [HttpGet("login")]
        [AllowAnonymous]
        public IActionResult GoogleLogin()
        {
            // Depois do login com Google, o middleware redireciona para este endpoint:
            var redirectUrl = Url.Action(nameof(GoogleCallback), "Authentication", null, Request.Scheme);

            var properties = new AuthenticationProperties
            {
                RedirectUri = redirectUrl
            };

            return Challenge(properties, GoogleDefaults.AuthenticationScheme);
        }

        // 2. ENDPOINT DE CALLBACK (depois do Google + cookie criado)
        [HttpGet("callback")]
        [AllowAnonymous]
        public async Task<IActionResult> GoogleCallback()
        {
            // Aqui o utilizador já passou pelo Google e tem cookie de autenticação
            var user = HttpContext.User;

            if (user?.Identity?.IsAuthenticated != true)
            {
                return Unauthorized("Falha na autenticação com o Google.");
            }

            // Ler as claims do Google
            var email = user.FindFirst(ClaimTypes.Email)?.Value;
            var nomeCompleto = user.FindFirst(ClaimTypes.Name)?.Value;

            if (string.IsNullOrEmpty(email))
            {
                _logger.LogWarning("Google não retornou email.");
                return BadRequest("Não foi possível obter o email a partir do Google.");
            }

            // Verificar na BD se o estudante já existe
            var estudanteExistente = await _context.Estudantes
                .AsNoTracking()
                .FirstOrDefaultAsync(e => e.Email == email);

            if (estudanteExistente == null)
            {
                var encodedNome = Uri.EscapeDataString(nomeCompleto ?? string.Empty);
                var encodedEmail = Uri.EscapeDataString(email);

                //  porta e rota corretas do Ionic
                var redirectUrl = $"http://localhost:8100/registo?email={encodedEmail}&nome={encodedNome}";
                return Redirect(redirectUrl);
            }
            else
            {
                var dashboardUrl = "http://localhost:8100/dashboard";
                return Redirect(dashboardUrl);
            }
        }

        // 3. ENDPOINT PROTEGIDO PARA TESTE
        //[Authorize]
        [HttpGet("status")]
        public IActionResult StatusAutenticacao()
        {
            return Ok($"Você está autenticado como: {User.Identity?.Name}");
        }

        // 4. ENDPOINT LOGOUT
        [HttpGet("logout")]
        public async Task<IActionResult> Logout()
        {
            await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationScheme);

            return Redirect("http://localhost:8100");
        }
    }
}
