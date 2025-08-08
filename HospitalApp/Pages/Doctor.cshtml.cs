using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using System.Security.Claims;
namespace HospitalApp.Pages
{
    public class DoctorModel : PageModel
    {
        public List<Claim> UserClaims { get; set; }

        public void OnGet()
        {
            UserClaims = User?.Claims?.ToList() ?? new List<Claim>();
        }
    }
}
