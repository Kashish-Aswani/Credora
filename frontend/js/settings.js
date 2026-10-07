document.addEventListener("DOMContentLoaded", () => {

    checkLogin();
    loadUser();

});


function checkLogin() {

    if (!localStorage.getItem("credoraUser")) {
        window.location.href = "login.html";
    }

}


function loadUser() {

    const userString =
        localStorage.getItem("credoraUser");


    if (!userString) return;


    try {

        const user =
            JSON.parse(userString);


        const name =
            user.name || "User";

        const email =
            user.email || "—";

        const role =
            user.role || "—";

        const businessId =
            user.businessId || "—";


        document.getElementById(
            "profileName"
        ).textContent = name;


        document.getElementById(
            "profileEmail"
        ).textContent = email;


        document.getElementById(
            "settingName"
        ).textContent = name;


        document.getElementById(
            "settingEmail"
        ).textContent = email;


        document.getElementById(
            "settingRole"
        ).textContent = role;


        document.getElementById(
            "settingBusiness"
        ).textContent = businessId;


        document.getElementById(
            "profileAvatar"
        ).textContent =
            name.charAt(0).toUpperCase();


    } catch (error) {

        console.error(error);

    }

}


function logout() {

    localStorage.removeItem("credoraToken");
    localStorage.removeItem("credoraUser");

    window.location.href = "login.html";

}