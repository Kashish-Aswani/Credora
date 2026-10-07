const registerForm =
    document.getElementById("registerForm");


if (registerForm) {

    registerForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            const message =
                document.getElementById(
                    "registerMessage"
                );


            const name =
                document.getElementById(
                    "name"
                ).value.trim();


            const email =
                document.getElementById(
                    "email"
                ).value.trim();


            const password =
                document.getElementById(
                    "password"
                ).value;


            const role =
                document.getElementById(
                    "role"
                ).value;


            const businessId =
                Number(
                    document.getElementById(
                        "businessId"
                    ).value
                );


            try {

                await apiRequest(
                    "/auth/register",
                    {
                        method: "POST",

                        body: JSON.stringify({
                            name,
                            email,
                            password,
                            role,
                            businessId
                        })
                    }
                );


                message.textContent =
                    "Account created successfully! Redirecting to login...";

                message.className =
                    "message success";


                setTimeout(
                    function () {

                        window.location.href =
                            "login.html";

                    },
                    1200
                );


            } catch (error) {

                message.textContent =
                    error.message ||
                    "Registration failed.";

                message.className =
                    "message error";

            }

        }
    );

}