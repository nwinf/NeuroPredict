// Toggle Sidebar for Mobile
function toggleSidebar() {
    let sidebar = document.querySelector(".sidebar");
    // removed on wednesday and replaced with
    sidebar.classList.toggle("hidden");
    
    
    /*if (sidebar.style.width === "250px") {
        sidebar.style.width = "0";
    } else {
        sidebar.style.width = "250px";
    }*/
}

document.getElementById("uploadButton").addEventListener("click", function() {
    const fileInput = document.getElementById("fileInput");
    const file = fileInput.files[0];

    if (!file) {
        alert("Please select an image file.");
        return;
    }

    //on wednesday 
    // Check file type using MIME type
    if (!file.type.startsWith("image/")) {
        alert("Invalid file type. Please upload an image.");
        return;
    }

    // Display Image Preview
    const reader = new FileReader();
    reader.onload = function(e) {
        document.getElementById("imagePreview").innerHTML = `<img src="${e.target.result}" alt="Preview" width="300">`;
    };
    reader.readAsDataURL(file);

    // Show loading indicator
    document.getElementById("loading").classList.remove("hidden");

    // Send the image to FastAPI
    classifyImage(file);
});

function classifyImage(file) {
    const formData = new FormData();
    formData.append("file", file);

    // Delay API call slightly so the loading effect is visible
    setTimeout(() => {
        fetch("http://localhost:8000/prediction/", {  
            method: "POST",
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            if (data.error) {
                alert("Error: " + data.error);
                document.getElementById("loading").classList.add("hidden");
                return;
            }

            document.getElementById("classLabel").innerText = data.predicted_class;
            document.getElementById("confidence").innerText = data.confidence;

            document.getElementById("loading").classList.add("hidden");
            document.getElementById("resultContainer").classList.remove("hidden");
        })
        .catch(error => {
            console.error("Error:", error);
            alert("Failed to process the image.");
            document.getElementById("loading").classList.add("hidden");
        });
    }, 500); // Small delay for smoother UX

}

// Clear results
document.getElementById("clearButton").addEventListener("click", function() {
    document.getElementById("imagePreview").innerHTML = "";
    document.getElementById("resultContainer").classList.add("hidden");
    document.getElementById("fileInput").value = "";
});

// on wednesday 
function navigate(event, page) {
    event.preventDefault();
    window.location.href = page; // Ensure absolute navigation
}



// added onw ednesday fro determinning if there is session of not it logiout
document.addEventListener("DOMContentLoaded", function() {
    const user = localStorage.getItem("user"); // Assume user details are stored here
    if (!user) {
        window.location.href = "login.html"; // Redirect to login
    } else {
        const userData = JSON.parse(user);
        document.getElementById("userName").innerText = userData.username; // Set username in sidebar
    }
});



function logout() {
    localStorage.removeItem('user');
    window.location.href = '/index.html';  // Redirect to login page
}


