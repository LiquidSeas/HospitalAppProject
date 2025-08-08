using HospitalApp.Interfaces;
using HospitalApp.Models;
using HospitalApp.Repository;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace HospitalApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AnnouncementsController : ControllerBase
    {
        private readonly IPatientsRepository _patientsRepository;
        public AnnouncementsController(IPatientsRepository patientsRepository)
        {
            _patientsRepository = patientsRepository;
        }
        [Authorize(Policy = "StaffOnly")]
        [HttpGet("staff")]
        public ActionResult<List<Announcement>> GetForStaff()
        {
            var announcements = _patientsRepository.GetAnnouncements();
            return Ok(announcements);
        }
       [Authorize(Policy = "GuestOnly")]
        [HttpGet("guest")]
        public ActionResult<List<Announcement>> GetForGuest()
        {
            var announcements = _patientsRepository.GetAnnouncements();
            return Ok(announcements);
        }

        
        // POST api/<Announcements>
       // [Authorize(Policy = "AdminOnly")]
        [HttpPost]
        public void Post([FromBody] Announcement announcement)
        {
            _patientsRepository.UpdateAnnouncement(announcement);
        }
    }
}