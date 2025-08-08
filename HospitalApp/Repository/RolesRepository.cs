using Dapper;
using HospitalApp.Interfaces;
using HospitalApp.Models;
using System.Data;
using System.Data.SqlClient;

namespace HospitalApp.Repository
{
    public class RolesRepository : IRolesRepository
    {
        private readonly string _connectionString;
        
        public RolesRepository(IConfiguration configuration)
        {
            
            _connectionString = configuration.GetConnectionString("DefaultConnection");
            

        }
        public UserAccess GetUserRole(string email)
        {
            if (string.IsNullOrWhiteSpace(email))
            {
                throw new ArgumentNullException($"An email should be entered");   
            }
            string sqlQuery = "select * from dbo.Roles where Email=@Email";
            using (IDbConnection connection =new SqlConnection(_connectionString))
            {
                return connection.Query<UserAccess>(sqlQuery, new { Email = email }).FirstOrDefault(); ;

            }
           
        }
    }
}
