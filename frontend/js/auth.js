
const registerForm = document.getElementById("registerForm");

if (registerForm) {

    const role = document.getElementById("role");
    const businessNameGroup = document.getElementById("businessNameGroup");
    const businessIdGroup = document.getElementById("businessIdGroup");

    const businessName = document.getElementById("businessName");
    const businessId = document.getElementById("businessId");

    // Show fields according to selected role
    function updateBusinessFields() {

        if (role.value === "ADMIN") {

            businessNameGroup.style.display = "block";
            businessIdGroup.style.display = "none";

            businessName.required = true;
            businessId.required = false;

        } else {

            businessNameGroup.style.display = "none";
            businessIdGroup.style.display = "block";

            businessName.required = false;
            businessId.required = true;
        }
    }

    // Run when role changes
    role.addEventListener("change", updateBusinessFields);

    // Set initial visibility
    updateBusinessFields();


    registerForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const message = document.getElementById("registerMessage");

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        const selectedRole = role.value;

        const selectedBusinessName = businessName.value.trim();

        const selectedBusinessId = selectedRole === "USER"
            ? Number(businessId.value)
            : null;

        try {

            await apiRequest("/auth/register", {
                method: "POST",

                body: JSON.stringify({
                    name,
                    email,
                    password,
                    role: selectedRole,
                    businessName: selectedBusinessName,
                    businessId: selectedBusinessId
                })
            });

            message.textContent =
                "Account created successfully! Redirecting to login...";

            message.className = "message success";

            setTimeout(function () {
                window.location.href = "login.html";
            }, 1200);

        } catch (error) {

            message.textContent =
                error.message || "Registration failed.";

            message.className = "message error";
        }

    });

}
