using System.Threading.Tasks;
using System.Threading.Tasks;

namespace UniFlow.Backend.Services
{
    public interface INotificationService
    {
        Task GerarNotificacoesPendentesAsync();
        Task EnviarNotificacoesPendentesAsync();
    }
}
