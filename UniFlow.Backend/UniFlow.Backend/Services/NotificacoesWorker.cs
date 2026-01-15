using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;


namespace UniFlow.Backend.Services
{
    public class NotificacoesWorker : BackgroundService
    {
        private readonly ILogger<NotificacoesWorker> _logger;
        private readonly IServiceScopeFactory _scopeFactory;

        private static readonly TimeSpan Intervalo = TimeSpan.FromSeconds(30);

        public NotificacoesWorker(
            ILogger<NotificacoesWorker> logger,
            IServiceScopeFactory scopeFactory)
        {
            _logger = logger;
            _scopeFactory = scopeFactory;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            _logger.LogInformation("NotificacoesWorker iniciado. Intervalo: {Intervalo}s", Intervalo.TotalSeconds);

            using var timer = new PeriodicTimer(Intervalo);

            while (!stoppingToken.IsCancellationRequested &&
                   await timer.WaitForNextTickAsync(stoppingToken))
            {
                try
                {
                    using var scope = _scopeFactory.CreateScope();
                    var notificationService = scope.ServiceProvider.GetRequiredService<INotificationService>();

                    // 1) gera pendentes para eventos que já “bateram” na hora (DataHoraEnvio <= agora)
                    await notificationService.GerarNotificacoesPendentesAsync();

                    // 2) envia todas as pendentes
                    await notificationService.EnviarNotificacoesPendentesAsync();

                    _logger.LogInformation("Ciclo de notificações concluído.");
                }
                catch (OperationCanceledException)
                {
                    // shutdown normal
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Erro no ciclo do NotificacoesWorker.");
                }
            }

            _logger.LogInformation("NotificacoesWorker terminou.");
        }
    }
}
