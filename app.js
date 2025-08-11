const patientForm = document.getElementById('patientForm');
const patientList = document.getElementById('patientList');
const submitBtn = document.getElementById('submitBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const searchInput = document.getElementById('searchInput');
const sortSelect = document.getElementById('sortSelect');
const exportBtn = document.getElementById('exportBtn');
const pagination = document.getElementById('pagination');

const modal = document.getElementById('modal');
const closeModalBtn = document.getElementById('closeModal');
const modalName = document.getElementById('modalName');
const modalAge = document.getElementById('modalAge');
const modalCondition = document.getElementById('modalCondition');
const modalAppointment = document.getElementById('modalAppointment');

let patients = [];
let editPatientId = null;

let currentPage = 1;
const itemsPerPage = 5;

// Load patients from localStorage
window.onload = () => {
  const savedPatients = localStorage.getItem('patients');
  if (savedPatients) {
    patients = JSON.parse(savedPatients);
  }
  renderPatientList();
};

function savePatients() {
  localStorage.setItem('patients', JSON.stringify(patients));
}

patientForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const name = document.getElementById('name').value.trim();
  const age = parseInt(document.getElementById('age').value);
  const condition = document.getElementById('condition').value.trim();
  const appointment = document.getElementById('appointment').value;

  if (!name || isNaN(age) || !condition || !appointment) {
    alert('Please fill in all fields correctly.');
    return;
  }

  if (editPatientId !== null) {
    // Update existing patient
    patients = patients.map((p) => 
      p.id === editPatientId ? { id: p.id, name, age, condition, appointment } : p
    );
    editPatientId = null;
    submitBtn.textContent = 'Add Patient';
    cancelEditBtn.classList.add('hidden');
  } else {
    // Add new patient
    const newPatient = {
      id: Date.now(),
      name,
      age,
      condition,
      appointment
    };
    patients.push(newPatient);
  }

  savePatients();
  renderPatientList();
  patientForm.reset();
});

function editPatient(id) {
  const patient = patients.find(p => p.id === id);
  if (!patient) return;

  document.getElementById('name').value = patient.name;
  document.getElementById('age').value = patient.age;
  document.getElementById('condition').value = patient.condition;
  document.getElementById('appointment').value = patient.appointment;

  editPatientId = id;
  submitBtn.textContent = 'Update Patient';
  cancelEditBtn.classList.remove('hidden');
}

cancelEditBtn.addEventListener('click', () => {
  editPatientId = null;
  patientForm.reset();
  submitBtn.textContent = 'Add Patient';
  cancelEditBtn.classList.add('hidden');
});

function deletePatient(id) {
  if (!confirm('Are you sure you want to delete this patient?')) return;

  patients = patients.filter(p => p.id !== id);
  savePatients();

  // Adjust currentPage if needed
  const maxPage = Math.ceil(patients.length / itemsPerPage) || 1;
  if (currentPage > maxPage) currentPage = maxPage;

  renderPatientList();
}

function filterPatients() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  return patients.filter(p => 
    p.name.toLowerCase().includes(searchTerm) ||
    p.condition.toLowerCase().includes(searchTerm)
  );
}

function sortPatients(patientsArray) {
  const sortValue = sortSelect.value;
  let sorted = [...patientsArray];

  switch (sortValue) {
    case 'name-asc':
      sorted.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case 'name-desc':
      sorted.sort((a, b) => b.name.localeCompare(a.name));
      break;
    case 'age-asc':
      sorted.sort((a, b) => a.age - b.age);
      break;
    case 'age-desc':
      sorted.sort((a, b) => b.age - a.age);
      break;
    case 'appointment-asc':
      sorted.sort((a, b) => new Date(a.appointment) - new Date(b.appointment));
      break;
    case 'appointment-desc':
      sorted.sort((a, b) => new Date(b.appointment) - new Date(a.appointment));
      break;
  }

  return sorted;
}

function renderPatientList() {
  let filtered = filterPatients();
  filtered = sortPatients(filtered);

  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;
  if (currentPage > totalPages) currentPage = totalPages;

  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedPatients = filtered.slice(startIndex, startIndex + itemsPerPage);

  patientList.innerHTML = '';

  if (paginatedPatients.length === 0) {
    patientList.innerHTML = `<tr><td colspan="5" class="text-center p-4">No patients found.</td></tr>`;
    pagination.innerHTML = '';
    return;
  }

  paginatedPatients.forEach((patient) => {
    const tr = document.createElement('tr');

    // Name (clickable to show modal)
    const nameTd = document.createElement('td');
    nameTd.className = 'border border-gray-300 px-3 py-2 cursor-pointer text-blue-600 hover:underline';
    nameTd.textContent = patient.name;
    nameTd.addEventListener('click', () => showPatientDetails(patient));
    tr.appendChild(nameTd);

    // Age
    const ageTd = document.createElement('td');
    ageTd.className = 'border border-gray-300 px-3 py-2';
    ageTd.textContent = patient.age;
    tr.appendChild(ageTd);

    // Condition
    const conditionTd = document.createElement('td');
    conditionTd.className = 'border border-gray-300 px-3 py-2';
    conditionTd.textContent = patient.condition;
    tr.appendChild(conditionTd);

    // Appointment
    const appointmentTd = document.createElement('td');
    appointmentTd.className = 'border border-gray-300 px-3 py-2';
    appointmentTd.textContent = formatDateTime(patient.appointment);
    tr.appendChild(appointmentTd);

    // Actions (Edit / Delete)
    const actionsTd = document.createElement('td');
    actionsTd.className = 'border border-gray-300 px-3 py-2 space-x-2';

    const editBtn = document.createElement('button');
    editBtn.textContent = 'Edit';
    editBtn.className = 'text-sm bg-yellow-400 hover:bg-yellow-500 text-white px-2 py-1 rounded';
    editBtn.addEventListener('click', () => editPatient(patient.id));
    actionsTd.appendChild(editBtn);

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Delete';
    deleteBtn.className = 'text-sm bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded';
    deleteBtn.addEventListener('click', () => deletePatient(patient.id));
    actionsTd.appendChild(deleteBtn);

    tr.appendChild(actionsTd);

    patientList.appendChild(tr);
  });

  renderPagination(totalPages);
}

function renderPagination(totalPages) {
  pagination.innerHTML = '';

  for (let i = 1; i <= totalPages; i++) {
    const btn = document.createElement('button');
    btn.textContent = i;
    btn.className = `px-3 py-1 rounded border ${
      i === currentPage
        ? 'bg-blue-600 text-white border-blue-600'
        : 'bg-white text-blue-600 border-blue-600 hover:bg-blue-100'
    }`;

    btn.addEventListener('click', () => {
      currentPage = i;
      renderPatientList();
    });

    pagination.appendChild(btn);
  }
}

function showPatientDetails(patient) {
  modalName.textContent = patient.name;
  modalAge.textContent = patient.age;
  modalCondition.textContent = patient.condition;
  modalAppointment.textContent = formatDateTime(patient.appointment);

  modal.classList.remove('hidden');
}

closeModalBtn.addEventListener('click', () => {
  modal.classList.add('hidden');
});

window.addEventListener('click', (e) => {
  if (e.target === modal) {
    modal.classList.add('hidden');
  }
});

searchInput.addEventListener('input', () => {
  currentPage = 1;
  renderPatientList();
});

sortSelect.addEventListener('change', () => {
  currentPage = 1;
  renderPatientList();
});

function formatDateTime(dateTimeStr) {
  if (!dateTimeStr) return '';
  const options = { 
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit' 
  };
  return new Date(dateTimeStr).toLocaleString(undefined, options);
}

exportBtn.addEventListener('click', () => {
  if (patients.length === 0) {
    alert('No patient data to export.');
    return;
  }

  const headers = ['Name', 'Age', 'Condition', 'Appointment'];
  const csvRows = [
    headers.join(','),
    ...patients.map(p => 
      `"${p.name.replace(/"/g, '""')}",${p.age},"${p.condition.replace(/"/g, '""')}","${formatDateTime(p.appointment)}"`
    )
  ];

  const csvString = csvRows.join('\n');
  const blob = new Blob([csvString], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = 'patients.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
});
