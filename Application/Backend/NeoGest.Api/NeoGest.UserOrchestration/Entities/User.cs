using AspNetCore.Identity.MongoDbCore.Models;

namespace NeGesto.UserOrchestration.Entites
{
    public class User:MongoIdentityUser<Guid>
    {
        public bool CanLogin{get;set;}
    }
}