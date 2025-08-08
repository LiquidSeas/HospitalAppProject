using Dapper;
using HospitalApp.Models;
using Microsoft.Extensions.Configuration;
using System.Data;
using System.Data.SqlClient;
using HospitalApp.Interfaces;
namespace HospitalApp.Repository
{
    public class UserRepository: IUserRepository
    {
        private readonly string _connectionString;

        public UserRepository(IConfiguration config)
        {
            _connectionString = config.GetConnectionString("DefaultConnection");
        }

        public async Task<UserAccess> GetUserByEmailAsync(string email)
        {
            

            try
            {
                string sqlQuery = "SELECT Id, Email, Role, Department FROM dbo.WhiteListedStaff WHERE Email = @Email";
                using (IDbConnection dbConnection = new SqlConnection(_connectionString))
                {

                    var roles= await dbConnection.QueryFirstOrDefaultAsync<UserAccess>(sqlQuery, new { Email = email });
                    return roles;
                }

            }
            catch (Exception ex)
            {
                throw new Exception("Failed to get roles");

            }
        }
    }
}
