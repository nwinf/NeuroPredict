// Toggle Sidebar for Mobile
function toggleSidebar() {
    let sidebar = document.querySelector(".sidebar");
    sidebar.classList.toggle("hidden");
    /*if (sidebar.style.width === "250px") {
        sidebar.style.width = "0";
    } else {
        sidebar.style.width = "250px";
    }*/
}


document.addEventListener('DOMContentLoaded', function() {
    // Fetch user info from localStorage (you might want to fetch this earlier on login)
    const user = JSON.parse(localStorage.getItem('user'));
    
    if (user) {
        document.getElementById('userName').textContent = user.username;
    } else {
        window.location.href = '/index.html'; // Redirect to login page if not logged in
    }

    // Fetching patient statistics and prediction data from the backend
    async function fetchDashboardData() {
        try {
            const response = await fetch('http://localhost:8000/api/dashboard');  // Your API endpoint
            const data = await response.json();

            // Populate stats
            document.getElementById('totalPredictions').textContent = data.totalPredictions;
            document.getElementById('totalPatients').textContent = data.totalPatients;
            document.getElementById('totalCancerPredictions').textContent = data.totalCancerPredictions;

            // Populate patients table
            const patientsTable = document.getElementById('patientsTable').getElementsByTagName('tbody')[0];
            // added on wednesday if ther is no data
            if (data.patients.length === 0) {
                patientsTable.innerHTML = "<tr><td colspan='6'>No patient data available.</td></tr>";
            }
            
            data.patients.forEach(patient => {
                const row = patientsTable.insertRow();
                row.innerHTML = `
                    <td>${patient.patientId}</td>
                    <td>${patient.name}</td>
                    <td>${patient.email}</td>
                    <td>${patient.age}</td>
                    <td>${patient.prediction}</td>
                    <td>${patient.confidence}</td>
                `;
            });
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        }
    }

    fetchDashboardData();

    // Logout function
    document.querySelector('a[onclick="logout()"]').addEventListener('click', function() {
        localStorage.removeItem('user');
        window.location.href = '/index.html';  // Redirect to login page
    });
});


// Logout function
function logout() {
    localStorage.removeItem('user');
    window.location.href = '/index.html';  // Redirect to login page
}

// changed n wednesday replaced the functions
/*function navigate(event, page) {
    event.preventDefault(); // Prevent the default link behavior

    fetch(page)
        .then(response => response.text())
        .then(html => {
            document.querySelector(".main-content").innerHTML = html;
            history.pushState(null, "", page); // Update URL without reloading
        })
        .catch(error => console.error("Error loading page:", error));
}*/
function navigate(event, page) {
    event.preventDefault();
    window.location.href = page; // Load the full page
}


// Handle browser back/forward buttons
window.onpopstate = () => {
    const page = location.pathname.split("/").pop();
    if (page) {
        fetch(page)
            .then(response => response.text())
            .then(html => {
                document.querySelector(".main-content").innerHTML = html;
            });
    }
};

