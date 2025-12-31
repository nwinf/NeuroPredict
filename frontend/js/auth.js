document.getElementById("login-form").addEventListener("submit", async function (event) {
    event.preventDefault(); // Prevent form from submitting normally

    let username = document.getElementById("username").value;
    let password = document.getElementById("password").value;
    let errorMessage = document.getElementById("error-message");
    errorMessage.innerHTML = ""; // Clear previous errors

    try {
        let response = await fetch("http://localhost:8000/auth/login", { // Update API URL if needed
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username: username,
                password: password
            })
        });

        let data = await response.json();

        if (data.success) {
           // Store the entire user object in localStorage
        
           const user = {
            userid: data.userid,
            username: data.username,
            email: data.email,
            role: data.role
            };
            localStorage.setItem("user", JSON.stringify(user));  // Store the user object


            // Redirect to dashboard or different page based on role
            window.location.href = "/pages/dashboard.html"; // Change if needed
        } else {
            errorMessage.innerHTML = "Invalid username or password.";
        }
    } catch (error) {
        console.error("Error:", error);
        errorMessage.innerHTML = "Server error. Please try again later.";
    }
});