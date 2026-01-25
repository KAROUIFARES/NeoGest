using NeGest.UserOrchestration.Dto.Response;

namespace NeoGest.User.UserOrchestration.Repository
{
    public class UserOrchestrationRepository : IUserOrchestrationRepository
    {
        /*
        <summary>
            This function generates an authentication token.
        </summary>
        */
        public Task<UserLoginResponse> UserLoginAsync()
        {
            throw new NotImplementedException();
        }
    }
}