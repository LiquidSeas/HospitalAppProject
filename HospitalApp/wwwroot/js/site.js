// Please see documentation at https://learn.microsoft.com/aspnet/core/client-side/bundling-and-minification

(function (app) {
    let cachedToken = null;
    let tokenExpiry = null;
    app.appointments = async function () {
       await initAuth0();
        //loadAppointments();
        loadAnnouncements();
        refreshAppointments();
        loadAppointmentsForReception();
        toggleAppointmentForm();
        clearAppointment();
    };
    app.doctors = function () {
        loadPatientsNotes();
        refreshMedicalNotes();
        loadAssignedPatients();
        refreshAssignedPatients();
    };
    app.editAppointmentByReception = function ()
    {
        

    }
    app.appointment = function () {

        bookAppointment();
    };
    app.registerPatient = function () {
        registerPatient();
    };

    app.reception = function () {

        preparePatientsTable();
        searchPatientByEmail();
    };
    async function initAuth0() {
    auth0Client = await window.auth0.createAuth0Client({
        domain: "dev-3pmg3aso3jy5ufa5.us.auth0.com",
        client_id: "yCusukqrzsBevebELr5KtTyhBSKhhS9p",
        audience: "https://localhost:7117",
        cacheLocation: "localstorage"
    });
}
    async function getAccessToken() {
        try {
            // Check if we have a cached token that's still valid
            if (cachedToken && tokenExpiry && Date.now() < tokenExpiry) {
                return cachedToken;
            }

            const response = await fetch('/api/token', {
                method: 'GET',
                credentials: 'include', // Include authentication cookies
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                if (response.status === 401) {
                    console.log('User not authenticated, redirecting to login...');
                    window.location.href = '/Account/Login?returnUrl=' + encodeURIComponent(window.location.pathname);
                    return null;
                }
                throw new Error(`Failed to get access token: ${response.statusText}`);
            }

            const data = await response.json();
            cachedToken = data.accessToken;

            // Cache token for 45 minutes (tokens usually expire in 1 hour)
            tokenExpiry = Date.now() + (45 * 60 * 1000);

            console.log('Access token retrieved successfully');
            return data.accessToken;
        } catch (error) {
            console.error('Error getting access token:', error);
            cachedToken = null;
            tokenExpiry = null;
            return null;
        }
    }
    async function getUserInfo() {
        try {
            const response = await fetch('/api/user', {
                method: 'GET',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error(`Failed to get user info: ${response.statusText}`);
            }

            const userInfo = await response.json();
            console.log('User info retrieved:', userInfo);
            return userInfo;
        } catch (error) {
            console.error('Error getting user info:', error);
            return null;
        }
    }
    async function makeAuthenticatedRequest(url, options = {}) {
        try {
            const token = await getAccessToken();
            if (!token) {
                throw new Error('No access token available');
            }

            const response = await fetch(url, {
                ...options,
                headers: {
                    ...options.headers,
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                if (response.status === 401) {
                    console.log('API authentication failed, clearing cached token and redirecting...');
                    cachedToken = null;
                    tokenExpiry = null;
                    window.location.href = '/Account/Login?returnUrl=' + encodeURIComponent(window.location.pathname);
                    return null;
                }
                throw new Error(`API call failed: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();
            return data;

        } catch (error) {
            console.error('Authenticated request failed:', error);
            throw error;
        }
    }
    //async function loadAppointments() {
    //    try {
    //        const token = await getAccessToken();
    //        const response = await fetch('https://localhost:7117/api/Appointments', {
    //            method: 'GET',
    //            headers: {
    //                'Content-Type': 'application/json'
    //                //Authorization: `Bearer ${token}`


    //            }
    //        });

    //        if (!response.ok) {
    //            throw new Error('Failed to connect to API ');
    //        }

    //        const data = await response.json();

    //        const tableBody = document.querySelector('#appointment-table tbody');
    //        tableBody.innerHTML = '';

    //        data.forEach(appointment => {
    //            const row = document.createElement('tr');
    //            row.innerHTML = `
    //                <td>${appointment.id}</td>
    //                <td>${appointment.patientName}</td>
    //                <td>${appointment.phone ?? 'N/A'}</td>
    //                <td>${appointment.department}</td>
    //                <td>${new Date(appointment.appointmentDate).toLocaleDateString()}</td>
    //                <td>${appointment.status}</td>    
    //            `;
    //            tableBody.appendChild(row);
    //        });

    //    } catch (error) {

    //    }
    //};
    async function refreshAppointments()
    { 
        const refreshAppointmentBtn = document.getElementById('refresh-appointment-table');
        refreshAppointmentBtn.addEventListener('click', loadAppointmentsForReception);
    }
    async function loadAnnouncements() {
        try {
            
            const userInfo = await getUserInfo();
            if (!userInfo) {
                throw new Error('Unable to get user information');
            }

            
            const titleClaim = userInfo.title;

            if (!titleClaim) {
                throw new Error('User role not found in claims');
            }

            
            let endpoint;
            if (titleClaim === 'staff') {
                endpoint = 'https://localhost:7117/api/Announcements/staff';
            } else if (titleClaim === 'guest') {
                endpoint = 'https://localhost:7117/api/Announcements/guest';
            } else {
                throw new Error('Invalid user role');
            }

            
            const announcementData = await makeAuthenticatedRequest(endpoint, {
                method: 'GET'
            });

            if (!announcementData) {
                throw new Error('Failed to fetch announcements');
            }

           
            const announcementSection = document.querySelector('.announcements ul');
            announcementSection.innerHTML = '';

            announcementData.forEach(announcement => {
                const listElement = document.createElement('li');
                listElement.innerHTML = `${announcement.id}: <strong>${announcement.title}</strong> ${announcement.content ?? 'No content'} (${new Date(announcement.createdAt).toLocaleDateString()})`;
                announcementSection.appendChild(listElement);
            });

            console.log(`Loaded ${announcementData.length} announcements for ${titleClaim}`);

        } catch (error) {
            console.error('Error loading announcements:', error);

            const announcementSection = document.querySelector('.announcements ul');
            if (announcementSection) {
                announcementSection.innerHTML = '<li>Unable to load announcements. Please try again later.</li>';
            }
        }
    }
    //complete appointment
    function clearAppointment() {
        const tableBody = document.querySelector('#patients-table tbody');
        if (!tableBody) return;

        
        tableBody.removeEventListener('click', handleEditClick);
        tableBody.addEventListener('click', handleEditClick);
    }

    function handleEditClick(e) {
        if (e.target && e.target.classList.contains('editBtn')) {
            const row = e.target.closest('tr');

            // Get email from the row (make sure you have email in your table)
            const emailCell = row.querySelector('.email-cell');
            if (!emailCell) {
                alert('Email not found in table row');
                return;
            }

            const email = emailCell.textContent.trim();
            const data = { status: 'Done' };

            // Disable button to prevent multiple clicks
            e.target.disabled = true;
            e.target.textContent = 'Processing...';

            // Use the complete endpoint
            fetch(`https://localhost:7117/api/Appointments/${encodeURIComponent(email)}/complete`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            })
                .then(response => {
                    if (!response.ok) {
                        return response.text().then(text => {
                            throw new Error(`API error ${response.status}: ${text}`);
                        });
                    }
                    return response.json();
                })
                .then(result => {
                    alert("Appointment completed: " + result.message);

                    // Update the UI
                    const statusCell = row.querySelector('.status-cell');
                    if (statusCell) {
                        statusCell.textContent = 'Done';
                    }

                    // Update button
                    e.target.textContent = 'Completed';
                    e.target.classList.remove('btn-primary');
                    e.target.classList.add('btn-success');

                    // Optionally remove or disable the button
                    // e.target.style.display = 'none';
                })
                .catch(error => {
                    console.error("Error completing appointment:", error);
                    alert("Error completing appointment: " + error.message);

                    // Re-enable button on error
                    e.target.disabled = false;
                    e.target.textContent = 'Done';
                });
        }
    }
    
    //Refresh medical notes
     function refreshMedicalNotes()
    {
        const refreshNotesBtn = document.getElementById('refresh-notes');
        refreshNotesBtn.addEventListener('click', loadPatientsNotes);
    }
    async function loadPatientsNotes() {
        try {
            const patientResponse = await fetch('https://localhost:7117/api/MedicalNotes',
                {
                    method: 'GET',
                    headers: {
                        'content-type': 'application/json'
                    }
                })
            if (!patientResponse.ok) {
                throw new Error('Failed to fetch Patient Notes');
            }
            const patientNotes = await patientResponse.json();
            // console.log('API response:', patientNotes);
            const notesTable = document.querySelector('#medical-notes-table tbody');

            notesTable.innerHTML = '';
            patientNotes.forEach(note => {
                const row = document.createElement('tr');
                row.innerHTML = `
                <td>${note.patientId}</td> 
                 <td>${note.ailment}</td>
                 <td>${note.temperature}°C</td>
                <td>${note.bmi}</td>`
                notesTable.appendChild(row);
            });

        }
        catch (error) {
            console.error('Fetch error:', error);
            console.log(error);

        }
    };
    async function refreshAssignedPatients() {
        const refreshPatientsBtn = document.getElementById('refresh-assigned-patients-table');
        refreshPatientsBtn.addEventListener('click', loadAssignedPatients);
    }
    async function loadAssignedPatients() {
        try {
            const response = await fetch('https://localhost:7117/api/Patients', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'

                }
            });

            if (!response.ok) {
                throw new Error('Failed to connect to API ');
            }

            const data = await response.json();

            const tableBody = document.querySelector('#assigned-patient-table tbody');
            tableBody.innerHTML = '';

            data.forEach(patient => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${patient.id}</td>
                    <td>${patient.name}</td>
                    <td>${patient.room}</td>
                    <td>${patient.gender}</td>
                    <td>${patient.status}</td>
                    
                `;
                tableBody.appendChild(row);
            });

        } catch (error) {

        }

    };
    async function loadAppointmentsForReception() {
        try {
            console.log('Loading appointments for reception...');
            const data = await makeAuthenticatedRequest('https://localhost:7117/api/Appointments');

            if (!data) {
                // Display "Access denied" message in both tables
                const accessDeniedRow = `
        <tr>
            <td colspan="7" style="text-align: center; color: #dc3545; font-weight: bold; padding: 20px;">
                Access Denied
            </td>
        </tr>
    `;
                if (tableBodyReception) {
                    tableBodyReception.insertAdjacentHTML('beforeend', accessDeniedRow);
                }
                if (tableBodyDoctor) {
                    tableBodyDoctor.insertAdjacentHTML('beforeend', accessDeniedRow);
                }
                return;
            }

            const tableBodyReception = document.querySelector('#patients-table tbody');
            const tableBodyDoctor = document.querySelector('#appointment-table tbody');

            data.forEach(appointment => {
                const rowHTML = `
                    <tr>
                        <td class="id-cell">${appointment.id}</td>
                        <td>${appointment.patientName}</td>
                        <td>${appointment.phone ?? 'N/A'}</td>
                         <td class="email-cell" style="display:none;">${appointment.email}</td>
                        <td>${appointment.department}</td>
                        <td>${new Date(appointment.appointmentDate).toLocaleDateString()}</td>
                        <td>${appointment.status}</td>  
                        <td><button class="btn btn-sm btn-primary editBtn">Done</button></td>
                    </tr>
                `;

                if (tableBodyReception) {
                    tableBodyReception.insertAdjacentHTML('beforeend', rowHTML);
                }
                if (tableBodyDoctor) {
                    tableBodyDoctor.insertAdjacentHTML('beforeend', rowHTML);
                }
            });

            console.log('Appointments for reception loaded successfully');
        } catch (error) {
            console.error('Error loading appointments for reception:', error);
        }
    }

 
    //patient page
    let lastClickedButton = null;
    function bookAppointment() {
        const appointmentForm = document.getElementById('patient-form');
        const submitButton = document.getElementById('patient-submit-button');
        const editButton = document.getElementById('patient-edit-button');
        submitButton.addEventListener('click', function () {
            lastClickedButton = 'book';
        });

        editButton.addEventListener('click', function () {
            lastClickedButton = 'edit';
        });
        appointmentForm.onsubmit = submitAppointmentData;

    }
    
    function submitAppointmentData(e) {
        e.preventDefault();

        const form = document.getElementById('patient-form');
       
        let clickedAction = lastClickedButton || 'book'
        
        const name = form.querySelector('#name').value;
        const date = form.querySelector('#date').value;
        const speciality = form.querySelector('#speciality').value;
        const booktype = form.querySelector('#booking').value;
        const email = form.querySelector('#email').value;

        const data = {
            patientName: name,
            appointmentDate: date,
            department: speciality,
            status: booktype,
            email: email
        };

        if (clickedAction === 'book') {
            
            fetch('https://localhost:7117/api/Appointments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            })
                .then(response => {
                    if (!response.ok) {
                        return response.text().then(text => {
                            throw new Error(`API error ${response.status}: ${text}`);
                        });
                    }
                    return response.text();
                })
                .then(result => alert(result))
                .catch(error => {
                    console.error("Error submitting appointment:", error);
                    alert("Error submitting appointment: " + error.message);
                });
        } else if (clickedAction === 'edit') {
            
            fetch('https://localhost:7117/api/Appointments', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            })
            fetch(`https://localhost:7117/api/Appointments/${encodeURIComponent(email)}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(putData)
            })
                .then(response => {
                    if (!response.ok) {
                        throw new Error(`No appointment with email ${email} found.`);
                    }
                    return response.text();
                })
                .then(() => {
                    return fetch('https://localhost:7117/api/Appointments', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(data)
                    });
                })
                .then(response => {
                    if (!response.ok) {
                        return response.text().then(text => {
                            throw new Error(`API error ${response.status}: ${text}`);
                        });
                    }
                    return response.text();
                })
                .then(result => alert(result))
                .catch(error => {
                    console.error("Error editing appointment:", error);
                    alert("Error editing appointment: " + error.message);
                });
        }
    }

    function registerPatient() {
        const patientForm = document.getElementById('register-patient-form');
        patientForm.onsubmit = submitPatientData;
    };
    function submitPatientData(e) {

        e.preventDefault();
        const registerPatientForm = document.getElementById('register-patient-form');

        const patientName = registerPatientForm.querySelector('#name');
        const patientPhone = registerPatientForm.querySelector('#phone');
        const patientEmail = registerPatientForm.querySelector('#email');
        const patientRoom = registerPatientForm.querySelector('#room');
        const patientGender = registerPatientForm.querySelector('#gender');
        const doctorId = registerPatientForm.querySelector('#doctorId');
        const admissionStatus = registerPatientForm.querySelector('#admissionstatus');


        const data = {
            name: patientName.value,
            phone: patientPhone.value,
            email: patientEmail.value,
            room: patientRoom.value,
            gender: patientGender.value,
            assignedDoctorId: doctorId.value,
            status: admissionStatus.value

        };

        try {
            fetch('https://localhost:7117/api/Patients', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            })
                .then(response => {
                    if (!response.ok) {
                        return response.text().then(text => {
                            throw new Error(`API error ${response.status}: ${text}`);
                        });
                    }
                    return response.text();
                })
                .then(result => {
                    alert(result);
                })
                .catch(error => {
                    console.error("Error submitting paient:", error);
                    alert("Error submitting paient: " + error.message);
                });
        } catch (error) {
            console.error("Unexpected error:", error);
            alert("Unexpected error: " + error.message);
        }
    };
    function preparePatientsTable() {
        const requestPatientsButton = document.getElementById('reception-View-patients');
        requestPatientsButton.onclick = populatePatientsTable;
    };
    async function populatePatientsTable(e) {
        const table = document.getElementById("all-patient-table");
        const tbody = document.getElementById("all-patient-table-body");

        try {

            const response = await fetch("https://localhost:7117/api/Patients");

            if (!response.ok) {
                throw new Error("Failed to fetch patients.");
            }

            const patients = await response.json();


            tbody.innerHTML = "";

            patients.forEach(patient => {
                const row = document.createElement("tr");
                row.innerHTML = `
                        <td>${patient.id}</td>
                        <td>${patient.name}</td>
                        <td>${patient.room}</td>
                        <td>${patient.gender}</td>
                        <td>${patient.assignedDoctorId}</td>
                        <td>${patient.status}</td>
                    `;
                tbody.appendChild(row);
            });

            table.style.display = "table";

        } catch (error) {
            alert("Error loading patients: " + error.message);
            console.error(error);
        }
    };
    function searchPatientByEmail() {
        const searchBarInput = document.querySelector('#emailInput'); 
        searchBarInput.addEventListener('keydown', async function (e) {
            if (e.key === 'Enter') {
                const email = e.target.value.trim(); 

                if (!email) {
                    alert('Please enter an email to search');
                    return;
                }

                try {
                    // Updated API endpoint to use email
                    const response = await fetch(`https://localhost:7117/api/Patients/by-email/${email}`, {
                        method: 'GET',
                        headers: { 'Content-Type': 'application/json' }
                    });

                    if (!response.ok) {
                        throw new Error(`HTTP error! Status: ${response.status}`);
                    }

                    const data = await response.json();

                    
                    document.getElementById('patients-table').classList.add('hidden');

                    
                    const patientTableBody = document.getElementById('all-patient-table-body');
                    patientTableBody.innerHTML = ''; 

                   
                    const patientTable = document.getElementById('all-patient-table');
                    patientTable.style.display = 'table';

                    if (data && data.length > 0) {
                        data.forEach(patient => {
                            const row = document.createElement("tr");
                            row.innerHTML = `
                            <td>${patient.id}</td>
                            <td>${patient.name}</td>
                            <td>${patient.room}</td>
                            <td>${patient.gender}</td>
                            <td>${patient.assignedDoctorId}</td>
                            <td>${patient.status}</td>
                        `;
                            patientTableBody.appendChild(row);
                        });
                    } else {
                        // Show no results message
                        const noResultsRow = document.createElement("tr");
                        noResultsRow.innerHTML = `
                        <td colspan="6" class="text-center">No patients found with email: ${email}</td>
                    `;
                        patientTableBody.appendChild(noResultsRow);
                    }

                } catch (error) {
                    console.error('Fetch error:', error);
                    alert('Error searching for patient. Please try again.');

                    // Clear the table on error
                    const patientTableBody = document.getElementById('all-patient-table-body');
                    patientTableBody.innerHTML = '';
                }
            }
        });
    }
    

    //EDIT APPOINMENT BY RECEPTIONIST
    // Updated function to handle edit form submission
    async function handleEditSubmission(event) {
        event.preventDefault();

        const form = document.getElementById('patient-form');
        const formData = new FormData(form);
       
       
        const emailForUpdate =  formData.get('email');

       
        const appointmentData = {
            PatientName: formData.get('Name'),
            AppointmentDate: formData.get('AppointmentDate'),
            Department: formData.get('Speciality'),
            Status: formData.get('booking') === 'Delete' ? 'Cancelled' : 'Scheduled', 
            Email: emailForUpdate 
        };

        try {
           
            const response = await fetch(`https://localhost:7117/api/Appointments/${emailForUpdate}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(appointmentData)
            });

            if (response.ok) {
                const result = await response.json();
                alert('Appointment updated successfully!');
                toggleAppointmentForm(false); 
                if (typeof refreshAppointmentsList === 'function') {
                    refreshAppointmentsList();
                }
            } else {
                
                const errorText = await response.text();
                if (response.status === 404) {
                    alert('Appointment not found. Please check the email address.');
                } else if (response.status === 400) {
                    alert('Invalid appointment data. Please check all fields.');
                } else {
                    alert(`Failed to update appointment: ${errorText}`);
                }
            }
        } catch (error) {
            console.error('Error updating appointment:', error);
            alert('Error updating appointment. Please check your connection and try again.');
        }
    }

    // Updated function to load appointment data for editing
    async function loadAppointmentForEdit(email) {
        try {
            // Use the correct API endpoint format
            const response = await fetch(`https://localhost:7117/api/Appointments/${email}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                }
            });

            if (response.ok) {
                const appointment = await response.json();
                populateFormWithAppointmentData(appointment);
                return true;
            } else {
                if (response.status === 404) {
                    alert('No appointment found with that email address.');
                } else {
                    const errorText = await response.text();
                    alert(`Failed to load appointment: ${errorText}`);
                }
                return false;
            }
        } catch (error) {
            console.error('Error loading appointment:', error);
            alert('Error loading appointment data. Please check your connection.');
            return false;
        }
    }

    
    function populateFormWithAppointmentData(appointment) {
        const form = document.getElementById('patient-form');
        if (!form) return;
        form.style.display = 'block';


        // Get form fields
        const nameField = document.getElementById('name');
        const dateField = document.getElementById('date');
        const specialityField = document.getElementById('speciality');
        const emailField = document.getElementById('email');
        const bookingField = document.getElementById('booking');

        // Set field values safely
        if (nameField) nameField.value = appointment?.patientName ?? '';
        if (dateField) {
            const date = Date.parse(appointment?.appointmentDate);
            dateField.value = !isNaN(date) ? new Date(date).toISOString().split('T')[0] : '';
        }
        if (specialityField) specialityField.value = appointment?.department ?? '';
        if (emailField) {
            emailField.value = appointment?.email ?? '';
            emailField.readOnly = true;
        }
        if (bookingField) {
            bookingField.value = appointment?.status === 'Cancelled' ? 'Delete' : 'Schedule';
        }

        // Store original email for reference
        form.setAttribute('data-original-email', appointment?.email ?? '');

        // Update form title
        const formTitle = document.querySelector('#appointment-form-container h4');
        if (formTitle) {
            formTitle.textContent = `Edit Appointment for ${appointment?.patientName ?? 'Patient'}`;
        }
    }

    // Enhanced main edit appointment function
    async function editAppointment() {
        toggleAppointmentForm(true); // Show the form
        // Prompt user for email to edit
        const selectedEmail = getSelectedAppointmentEmail(); 

        if (selectedEmail) {
            const success = await loadAppointmentForEdit(selectedEmail);
            if (!success) {
                toggleAppointmentForm(false);
            }
        } else {
            // No email entered or user cancelled
            toggleAppointmentForm(false);
        }
    }

    // Enhanced helper function to get selected appointment email
    function getSelectedAppointmentEmail() {
        const email = prompt('Enter the email address of the appointment to edit:');
        return email ? email.trim() : null;
    }


    // Function to show/hide the appointment form with enhanced styling
    function toggleAppointmentForm(show = false) {
        const formContainer = document.getElementById('appointment-form-container');
        const submitButton = document.getElementById('patient-submit-button');
        const editButton = document.getElementById('patient-edit-button');

        if (formContainer) {
            formContainer.style.display = show ? 'block' : 'none';
        }

        if (show) {
            // Reset form for new entry or prepare for edit
            const form = document.getElementById('patient-form');
            if (form && !form.getAttribute('data-original-email')) {
                form.reset();
            }

            // Show edit button, hide submit button for edit mode
            if (submitButton) submitButton.style.display = 'none';
            if (editButton) editButton.style.display = 'inline-block';

            // Make email field read-only in edit mode
            const emailField = document.getElementById('email');
            if (emailField) {
                emailField.readOnly = true;
                emailField.style.backgroundColor = '#f8f9fa';
            }
        } else {
            // Reset form when hiding
            const form = document.getElementById('patient-form');
            if (form) {
                form.reset();
                form.removeAttribute('data-original-email');
            }

            // Reset email field
            const emailField = document.getElementById('email');
            if (emailField) {
                emailField.readOnly = false;
                emailField.style.backgroundColor = '';
            }

            // Reset form title
            const formTitle = document.querySelector('#appointment-form-container h4');
            if (formTitle) {
                formTitle.textContent = 'Edit Appointment';
            }
        }
    }

    //Refresh appointments list after edit
    async function refreshAppointmentsList() {
        try {
            const response = await fetch('https://localhost:7117/api/Appointments');
            if (response.ok) {
                const appointments = await response.json();
                displayAppointments(appointments);
            }
        } catch (error) {
            console.error('Error refreshing appointments list:', error);
        }
    }

   
    document.addEventListener('DOMContentLoaded', function () {
        // Add event listener to the edit appointments button
        const editAppointmentsBtn = document.getElementById('reception-edit-appointments');
        if (editAppointmentsBtn) {
            editAppointmentsBtn.addEventListener('click', editAppointment);
        }

        // Add event listener to the edit button in the form
        const editButton = document.getElementById('patient-edit-button');
        if (editButton) {
            editButton.addEventListener('click', handleEditSubmission);
        }

        // Add cancel button functionality
        const cancelButton = document.getElementById('cancel-button');
        if (cancelButton) {
            cancelButton.addEventListener('click', () => toggleAppointmentForm(false));
        }
    });
}(window.app = window.app || {}));