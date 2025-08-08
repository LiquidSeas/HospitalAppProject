using System.ComponentModel.DataAnnotations;

namespace HospitalApp.Dto
{
    public class StatusUpdateDto
    {
        [Required]
        public string Status { get; set; }
    }
}
