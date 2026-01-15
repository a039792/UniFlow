using Microsoft.EntityFrameworkCore;
using UniFlow.Backend.Data;
using UniFlow.Backend.Models;
using SendGrid;
using SendGrid.Helpers.Mail;


namespace UniFlow.Backend.Services
{
    public class NotificationService : INotificationService
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogger<NotificationService> _logger;
        private readonly IConfiguration _configuration;

        public NotificationService(
            ApplicationDbContext context,
            ILogger<NotificationService> logger,
            IConfiguration configuration)
        {
            _context = context;
            _logger = logger;
            _configuration = configuration;
        }

        public async Task GerarNotificacoesPendentesAsync()
        {
            var agora = DateTime.Now;

            var eventosParaNotificar = await _context.Eventos
                .Include(e => e.Estudante)
                .Include(e => e.Notificacoes)
                .Where(e =>
                    e.DataHoraEnvio <= agora &&
                    // evitar duplicar: se já existe alguma pendente/enviado para esse evento, não cria outra
                    !e.Notificacoes.Any(n => n.StatusNotificacao == "pendente" || n.StatusNotificacao == "enviado"))
                .ToListAsync();

            if (!eventosParaNotificar.Any())
            {
                _logger.LogInformation("Nenhum evento encontrado para gerar notificações.");
                return;
            }

            foreach (var evento in eventosParaNotificar)
            {
                var notificacao = new Notificacao
                {
                    TipoNotificacao = "email",
                    StatusNotificacao = "pendente",
                    DataHoraEnvio = evento.DataHoraEnvio,
                    EventoId = evento.EventoId
                };

                _context.Notificacoes.Add(notificacao);
            }

            await _context.SaveChangesAsync();
            _logger.LogInformation("Foram geradas {Count} notificações pendentes.", eventosParaNotificar.Count);
        }

        public async Task EnviarNotificacoesPendentesAsync()
        {
            var notificacoesPendentes = await _context.Notificacoes
                .Include(n => n.Evento)
                    .ThenInclude(e => e.Estudante)
                .Where(n => n.StatusNotificacao == "pendente" && n.TipoNotificacao == "email")
                .ToListAsync();

            if (!notificacoesPendentes.Any())
            {
                _logger.LogInformation("Nenhuma notificação pendente para envio.");
                return;
            }

            var sendGridApiKey = _configuration["Notification:SendGridApiKey"];
            var fromEmail = _configuration["Notification:FromEmail"];

            if (string.IsNullOrWhiteSpace(sendGridApiKey))
            {
                _logger.LogError("SendGridApiKey não configurada.");
                return;
            }
            //throw new InvalidOperationException("SendGridApiKey não está configurada em appsettings.json (Notification:SendGridApiKey).");

            if (string.IsNullOrWhiteSpace(fromEmail))
            {
                _logger.LogError("FromEmail não configurado.");
                return;
            }
            //throw new InvalidOperationException("FromEmail não está configurado em appsettings.json (Notification:FromEmail).");

            foreach (var notificacao in notificacoesPendentes)
            {
                try
                {
                    var evento = notificacao.Evento!;
                    var estudante = evento.Estudante!;
                    var toEmail = estudante.Email;

                    if (string.IsNullOrWhiteSpace(toEmail))
                        throw new InvalidOperationException("O estudante não tem email preenchido na base de dados.");

                    var assunto = $"Lembrete: {evento.Titulo}";
                    var corpoTexto = $@"
Olá {estudante.NomeCompleto},

Este é um lembrete para o evento '{evento.Titulo}'.

Data/hora: {evento.DataHoraInicio:dd/MM/yyyy HH:mm}
Local: {evento.Local ?? "não definido"}

UniFlow – Agenda Académica
".Trim();

                    await EnviarEmailComSendGridAsync(sendGridApiKey, fromEmail, toEmail, assunto, corpoTexto);
                    notificacao.StatusNotificacao = "enviado";
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Erro ao enviar notificação {NotificacaoId}", notificacao.NotificacaoId);
                    notificacao.StatusNotificacao = "falhou";
                }
            }

            await _context.SaveChangesAsync();
        }

        private async Task EnviarEmailComSendGridAsync(
            string apiKey,
            string fromEmail,
            string toEmail,
            string subject,
            string plainTextContent)
        {
            var client = new SendGridClient(apiKey);

            var from = new EmailAddress(fromEmail, "UniFlow - Notificações");
            var to = new EmailAddress(toEmail);

            var msg = MailHelper.CreateSingleEmail(
                from,
                to,
                subject,
                plainTextContent,
                htmlContent: null
            );

            var response = await client.SendEmailAsync(msg);

            var statusCode = (int)response.StatusCode;

            if (statusCode >= 200 && statusCode < 300)
            {
                _logger.LogInformation("Email SendGrid enviado para {ToEmail}. Status: {StatusCode}", toEmail, response.StatusCode);
                return;
            }

            var responseBody = await response.Body.ReadAsStringAsync();
            _logger.LogError("Falha SendGrid. Status: {StatusCode}. Body: {Body}", response.StatusCode, responseBody);

            throw new Exception($"SendGrid falhou: {response.StatusCode}");
        }
    }
}
