const loginForm =
    document.getElementById("loginForm");


if (loginForm) {

    loginForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();


            const message =
                document.getElementById(
                    "loginMessage"
                );


            const email =
                document.getElementById(
                    "email"
                ).value.trim();


            const password =
                document.getElementById(
                    "password"
                ).value;


            try {

                const data =
                    await apiRequest(
                        "/auth/login",
                        {
                            method: "POST",

                            body: JSON.stringify({
                                email,
                                password
                            })
                        }
                    );


                /*
                 * Save login information
                 * in browser storage.
                 */

                localStorage.setItem(
                    "credoraToken",
                    data.token
                );


                localStorage.setItem(
                    "credoraUser",
                    JSON.stringify({
                        userId: data.userId,
                        name: data.name,
                        email: data.email,
                        role: data.role,
                        businessId: data.businessId
                    })
                );


                message.textContent =
                    "Login successful!";

                message.className =
                    "message success";


                setTimeout(
                    function () {

                        window.location.href =
                            "dashboard.html";

                    },
                    500
                );


            } catch (error) {

                message.textContent =
                    "Invalid email or password.";

                message.className =
                    "message error";

            }

        }
    );

}