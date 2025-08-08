using HospitalApp.Models;

namespace HospitalApp.Interfaces
{
    public interface IRolesRepository
    {
        public UserAccess GetUserRole(string email);
    }
}
