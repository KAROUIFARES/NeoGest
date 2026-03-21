using System;
using NeGest.UserOrchestration.Dto.Response;
using NeGesto.UserOrchestration.Entites;

namespace NeoGest.UserOrchestration.Helpers
{
    public static class UserExtensions
    {
        public static UserViewDto ToUserViewDto(this UserEntity user)
        {
            return new UserViewDto(
                Id:          user.Id,
                FirstName:   user.FirstName ?? "",
                LastName:    user.LastName ?? "",
                CanLogin:    user.CanLogin,
                IsClockedIn: user.IsClockedIn,
                Email:       user.Email ?? "",
                Phone:       user.Phone ?? "",
                Role:        user.Role ?? "Employee",
                UserName:    user.UserName ?? ""
            );
        }
    }
}