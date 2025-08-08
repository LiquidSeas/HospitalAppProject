using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using System.Net.Http;
using System.Net.Http.Headers;

namespace HospitalApp.Pages
{
    public class PatientModel : PageModel
    {
        //private readonly IHttpClientFactory _httpClientFactory;
        public PatientModel()
        {
           // _httpClientFactory = httpClientFactory;
        }
        public void OnGet()
        {
        //    var accessToken = await HttpContext.GetTokenAsync("access_token");
        //    // var email = User.Claims.FirstOrDefault(c => c.Type == "userEmail")?.Value;
        //    var client = _httpClientFactory.CreateClient("ApiClient");
        //    client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);
        //
        }
    }
}
