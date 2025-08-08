using HospitalApp.Models;

namespace HospitalApp.Interfaces
{
    public interface IUserRepository
    {
        Task<UserAccess> GetUserByEmailAsync(string email);
    }
}
