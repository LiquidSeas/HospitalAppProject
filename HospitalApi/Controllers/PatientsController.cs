using AutoMapper;
using HospitalApp.Dto;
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
    public class PatientsController : ControllerBase
    {
        IPatientsRepository _patientsRepository;
        IMapper _mapper;
        public PatientsController(IPatientsRepository patientsRepository, IMapper imapper)
        {
            _patientsRepository = patientsRepository;
            _mapper = imapper;
        }
        // GET: api/<PatientsController>

       // [Authorize(Policy = "AdminReceptionDoctor")]
        [HttpGet]
        public ActionResult<List<PatientDto>> Get()
        {
            var patients = _mapper.Map<List<PatientDto>>(_patientsRepository.GetPatients().ToList());
            return Ok(patients);
        }
        // [Authorize(Policy = "AdminReceptionDoctor")]
        [HttpGet("by-email/{email}")]
        public ActionResult<Patient> GetByEmail(string email)
        {
            var patient = _patientsRepository.SearchPatientByEmail(email);
            return Ok(patient);
        }
        //[Authorize(Policy = "AdminReceptionDoctor")]
        // GET api/<PatientsController>/5
        [HttpGet("{id:int}")]
        public ActionResult<Patient> Get(int id)
        {
            var patient = _patientsRepository.SearchPatient(id);
            return Ok(patient);
        }

       // [Authorize(Policy = "AdminReceptionDoctor")]
        // POST api/<PatientsController>
        [HttpPost]
        public void Post([FromBody] Patient patient)
        {
            _patientsRepository.RegisterPatient(patient);
            Ok(patient);
        }
        //[Authorize(Policy = "Doctor")]
        // PUT api/<PatientsController>/5
        [HttpPut("{id}")]
        public void Put(int id, [FromBody] int room)
        {
            _patientsRepository.UpdatePatientsRoom(id, room);
            Ok();
        }

        // DELETE api/<PatientsController>/5
        [HttpDelete("{id}")]
        public void Delete(int id)
        {
        }
    }
}
