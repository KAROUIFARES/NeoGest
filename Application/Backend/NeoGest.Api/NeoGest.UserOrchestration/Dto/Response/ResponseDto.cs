using System.ComponentModel.DataAnnotations;

namespace NeGest.UserOrchestration.Dto.Response
{
    public record UserLoginResponse
    (
        [Required] string token,
        [Required] bool state
    );

    public record UserUpdatePasswordResponse
    (
        
    );

    public record UserForgetPasswordResponse
    (

    );
}