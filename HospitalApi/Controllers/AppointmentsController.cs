using HospitalApp.Dto;
using HospitalApp.Interfaces;
using HospitalApp.Models;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace HospitalApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AppointmentsController : ControllerBase
    {
        private readonly IPatientsRepository _patientsRepository;
        private readonly ILogger<AppointmentsController> _logger;
        
        public AppointmentsController(IPatientsRepository patientsRepository, ILogger<AppointmentsController> logger)
        {
            _patientsRepository = patientsRepository;
            _logger = logger;
        }
       //[Authorize(Policy = "AdminReceptionDoctor")]
        [HttpGet]
        public  ActionResult<List<Appointment>> Get()
        {
            var appointments =  _patientsRepository.GetTodaysAppointment().ToList();

            return Ok(appointments);
        }
        

        //[Authorize(Policy = "GuestOnly")]
        [HttpPost]
        public IActionResult Post([FromBody] Appointment appointment)
        {

            _patientsRepository.AddAppointment(appointment);
            return Ok("Appointment created");
        }


        
       
        [HttpGet("{email}")]
        public async Task<IActionResult> GetAppointmentByEmail(string email)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(email))
                {
                    return BadRequest("Email is required");
                }

                // Use your actual database method
                var appointment = _patientsRepository.GetAppointmentByEmail(email);

                return Ok(appointment);
            }
            catch (Exception ex)
            {
                // Handle the specific exception from your method
                if (ex.Message.Contains("Could not find the Appointment"))
                {
                    return NotFound($"No appointment found for email: {email}");
                }
                return StatusCode(500, $"Error retrieving appointment: {ex.Message}");
            }
        }

        // Updated PUT method to handle appointment updates
        [HttpPut("{email}")]
        public async Task<IActionResult> UpdateAppointment(string email, [FromBody] Appointment appointmentDetail)
        {
            try
            {
                if (appointmentDetail == null)
                {
                    return BadRequest("Appointment details are required");
                }

                if (string.IsNullOrWhiteSpace(email))
                {
                    return BadRequest("Email is required");
                }

               
                if (!ModelState.IsValid)
                {
                    return BadRequest(ModelState);
                }

                // First check if appointment exists
                try
                {
                    var existingAppointment = _patientsRepository.GetAppointmentByEmail(email);
                }
                catch (Exception)
                {
                    return NotFound($"No appointment found for email: {email}");
                }

                // Use your actual database method to update
                _patientsRepository.UpdateAppointment(email, appointmentDetail);

                return Ok(new
                {
                    message = "Appointment updated successfully",
                    appointment = appointmentDetail
                });
            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("No appointment found"))
                {
                    return NotFound($"No appointment found for email: {email}");
                }
                return StatusCode(500, $"Error updatingggg appointment: {ex.Message}");
            }
        }
        [HttpPut("{email}/complete")]
        public async Task<IActionResult> CompleteAppointment(string email, [FromBody] StatusUpdateDto statusUpdate)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(email))
                {
                    return BadRequest("Email is required");
                }

                if (statusUpdate == null || string.IsNullOrWhiteSpace(statusUpdate.Status))
                {
                    return BadRequest("Status is required");
                }

                // First check if appointment exists
                try
                {
                    var existingAppointment = _patientsRepository.GetAppointmentByEmail(email);
                }
                catch (Exception)
                {
                    return NotFound($"No appointment found for email: {email}");
                }

                // Update only the status
                _patientsRepository.CompleteAppointment(email, statusUpdate.Status);

                return Ok(new
                {
                    message = "Appointment status updated successfully",
                    email = email,
                    status = statusUpdate.Status
                });
            }
            catch (Exception ex)
            {
                if (ex.Message.Contains("No appointment found"))
                {
                    return NotFound($"No appointment found for email: {email}");
                }
                return StatusCode(500, $"Error updating appointment status: {ex.Message}");
            }
        }
    }
}