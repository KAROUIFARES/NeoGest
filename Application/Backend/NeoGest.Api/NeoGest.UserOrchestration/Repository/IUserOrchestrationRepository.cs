using NeGest.UserOrchestration.Dto.Response;

namespace NeoGest.User.UserOrchestration.Repository
{
    public interface IUserOrchestrationRepository
    {
        Task<UserLoginResponse> UserLoginAsync();
        
    }
}