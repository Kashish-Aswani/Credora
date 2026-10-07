let customers = [];

let editingCustomerId = null;


document.addEventListener(
    "DOMContentLoaded",
    function () {

        const user =
            localStorage.getItem("credoraUser");

        if (!user) {

            window.location.href =
                "login.html";

            return;
        }


        loadCustomers();


        document.getElementById(
            "addCustomerBtn"
        ).addEventListener(
            "click",
            openAddModal
        );


        document.getElementById(
            "closeModal"
        ).addEventListener(
            "click",
            closeModal
        );


        document.getElementById(
            "customerForm"
        ).addEventListener(
            "submit",
            saveCustomer
        );


        document.getElementById(
            "searchCustomer"
        ).addEventListener(
            "input",
            filterCustomers
        );


        document.getElementById(
            "logoutBtn"
        ).addEventListener(
            "click",
            logout
        );

    }
);


async function loadCustomers() {

    try {

        customers =
            await apiRequest(
                "/customers"
            );

        displayCustomers(customers);

    } catch (error) {

        console.error(error);

        document.getElementById(
            "customerTableBody"
        ).innerHTML = `
            <tr>
                <td colspan="6"
                    class="table-loading">
                    Unable to load customers.
                </td>
            </tr>
        `;

    }

}


async function displayCustomers(
    customerList
) {

    const tableBody =
        document.getElementById(
            "customerTableBody"
        );


    if (!customerList.length) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="6"
                    class="table-loading">
                    No customers found.
                </td>
            </tr>
        `;

        return;
    }


    tableBody.innerHTML = "";


    for (const customer of customerList) {

        let outstanding = 0;


        try {

            outstanding =
                await apiRequest(
                    `/ledger/customer/${customer.id}/outstanding`
                );

        } catch (error) {

            console.error(error);

        }


        const status =
            outstanding > 0
                ? "Due"
                : "Clear";


        const statusClass =
            outstanding > 0
                ? "status-due"
                : "status-clear";


        const row =
            document.createElement("tr");


        row.innerHTML = `

            <td>

                <div class="customer-name">
                    ${escapeHtml(customer.name)}
                </div>

                <span class="customer-email">
                    ${escapeHtml(customer.email || "No email")}
                </span>

            </td>


            <td>
                ${escapeHtml(customer.phone || "-")}
            </td>


            <td class="credit-amount">
                ${formatCurrency(customer.creditLimit)}
            </td>


            <td class="outstanding-amount">
                ${formatCurrency(outstanding)}
            </td>


            <td>

                <span class="status-badge ${statusClass}">
                    ${status}
                </span>

            </td>


            <td>

                <div class="action-buttons">

                    <button
                        class="table-action"
                        onclick="openEditModal(${customer.id})">

                        Edit

                    </button>


                    <button
                        class="table-action delete"
                        onclick="deleteCustomer(${customer.id})">

                        Delete

                    </button>

                </div>

            </td>

        `;


        tableBody.appendChild(row);

    }

}


function filterCustomers() {

    const search =
        document.getElementById(
            "searchCustomer"
        ).value
        .toLowerCase()
        .trim();


    const filtered =
        customers.filter(customer =>

            customer.name
                .toLowerCase()
                .includes(search)

            ||

            (customer.phone || "")
                .toLowerCase()
                .includes(search)

            ||

            (customer.email || "")
                .toLowerCase()
                .includes(search)

        );


    displayCustomers(filtered);

}


function openAddModal() {

    editingCustomerId = null;


    document.getElementById(
        "modalTitle"
    ).textContent =
        "Add Customer";


    document.getElementById(
        "customerForm"
    ).reset();


    document.getElementById(
        "customerMessage"
    ).className =
        "message";


    document.getElementById(
        "customerModal"
    ).classList.add("show");

}


function openEditModal(id) {

    const customer =
        customers.find(
            customer => customer.id === id
        );


    if (!customer) {
        return;
    }


    editingCustomerId = id;


    document.getElementById(
        "modalTitle"
    ).textContent =
        "Edit Customer";


    document.getElementById(
        "customerName"
    ).value =
        customer.name || "";


    document.getElementById(
        "customerPhone"
    ).value =
        customer.phone || "";


    document.getElementById(
        "customerEmail"
    ).value =
        customer.email || "";


    document.getElementById(
        "customerAddress"
    ).value =
        customer.address || "";


    document.getElementById(
        "creditLimit"
    ).value =
        customer.creditLimit || 0;


    document.getElementById(
        "customerModal"
    ).classList.add("show");

}


function closeModal() {

    document.getElementById(
        "customerModal"
    ).classList.remove("show");

}


async function saveCustomer(event) {

    event.preventDefault();


    const message =
        document.getElementById(
            "customerMessage"
        );


    const customerData = {

        name:
            document.getElementById(
                "customerName"
            ).value.trim(),

        phone:
            document.getElementById(
                "customerPhone"
            ).value.trim(),

        email:
            document.getElementById(
                "customerEmail"
            ).value.trim(),

        address:
            document.getElementById(
                "customerAddress"
            ).value.trim(),

        creditLimit:
            Number(
                document.getElementById(
                    "creditLimit"
                ).value
            )

    };


    try {

        if (editingCustomerId) {

            await apiRequest(
                `/customers/${editingCustomerId}`,
                {
                    method: "PUT",

                    body:
                        JSON.stringify(
                            customerData
                        )
                }
            );

        } else {

            /*
             * For now we use Business ID 1,
             * which is our demo business.
             */

            await apiRequest(
                "/customers/business/1",
                {
                    method: "POST",

                    body:
                        JSON.stringify(
                            customerData
                        )
                }
            );

        }


        closeModal();

        await loadCustomers();


    } catch (error) {

        console.error(error);

        message.textContent =
            "Unable to save customer.";

        message.className =
            "message error";

    }

}


async function deleteCustomer(id) {

    const customer =
        customers.find(
            customer => customer.id === id
        );


    if (!customer) {
        return;
    }


    const confirmed =
        confirm(
            `Are you sure you want to delete ${customer.name}?`
        );


    if (!confirmed) {
        return;
    }


    try {

        await apiRequest(
            `/customers/${id}`,
            {
                method: "DELETE"
            }
        );


        await loadCustomers();


    } catch (error) {

        console.error(error);

        alert(
            "Unable to delete customer."
        );

    }

}


function logout() {

    localStorage.removeItem(
        "credoraToken"
    );

    localStorage.removeItem(
        "credoraUser"
    );

    window.location.href =
        "login.html";

}


function formatCurrency(amount) {

    return new Intl.NumberFormat(
        "en-IN",
        {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        }
    ).format(amount || 0);

}


function escapeHtml(value) {

    const div =
        document.createElement("div");

    div.textContent = value;

    return div.innerHTML;

}