document.addEventListener("DOMContentLoaded", () => {

    checkLogin();

    loadCustomers();

    document
        .getElementById("customerSelect")
        .addEventListener(
            "change",
            loadLedger
        );

});


/* =========================================
   LOGIN
========================================= */

function checkLogin() {

    if (!localStorage.getItem("credoraUser")) {

        window.location.href =
            "login.html";

    }

}


/* =========================================
   LOAD CUSTOMERS
========================================= */

async function loadCustomers() {

    try {

        const customers =
            await apiRequest("/customers");


        const select =
            document.getElementById(
                "customerSelect"
            );


        customers.forEach(customer => {

            const option =
                document.createElement("option");


            option.value =
                customer.id;


            option.textContent =
                `${customer.name} — ${customer.phone || "No phone"}`;


            select.appendChild(option);

        });


    } catch (error) {

        console.error(
            "Customer loading error:",
            error
        );

    }

}


/* =========================================
   LOAD LEDGER
========================================= */

async function loadLedger() {

    const customerId =
        document.getElementById(
            "customerSelect"
        ).value;


    if (!customerId) {

        document.getElementById(
            "ledgerContent"
        ).style.display = "none";


        document.getElementById(
            "ledgerEmpty"
        ).style.display = "block";


        return;

    }


    try {

        const [
            customer,
            transactions,
            credit,
            paid,
            outstanding
        ] = await Promise.all([

            apiRequest(
                `/customers/${customerId}`
            ),

            apiRequest(
                `/ledger/customer/${customerId}`
            ),

            apiRequest(
                `/ledger/customer/${customerId}/total-credit`
            ),

            apiRequest(
                `/ledger/customer/${customerId}/total-paid`
            ),

            apiRequest(
                `/ledger/customer/${customerId}/outstanding`
            )

        ]);


        /* ===============================
           SUMMARY
        =============================== */

        document.getElementById(
            "ledgerCredit"
        ).textContent =
            `₹${formatMoney(credit)}`;


        document.getElementById(
            "ledgerPaid"
        ).textContent =
            `₹${formatMoney(paid)}`;


        document.getElementById(
            "ledgerOutstanding"
        ).textContent =
            `₹${formatMoney(outstanding)}`;


        document.getElementById(
            "ledgerCustomerName"
        ).textContent =
            `${customer.name}'s Ledger`;


        /* ===============================
           TABLE
        =============================== */

        renderLedger(
            transactions
        );


        document.getElementById(
            "ledgerContent"
        ).style.display = "block";


        document.getElementById(
            "ledgerEmpty"
        ).style.display = "none";


    } catch (error) {

        console.error(
            "Ledger loading error:",
            error
        );

        alert(
            "Unable to load customer ledger."
        );

    }

}


/* =========================================
   RENDER LEDGER
========================================= */

function renderLedger(transactions) {

    const tbody =
        document.getElementById(
            "ledgerTableBody"
        );


    if (!transactions.length) {

        tbody.innerHTML = `

            <tr>

                <td colspan="5"
                    class="empty-table">

                    No transactions found.

                </td>

            </tr>

        `;

        return;

    }


    /*
     * Backend returns transactions
     * oldest → newest.
     *
     * We calculate a running balance.
     */

    let balance = 0;


    tbody.innerHTML =
        transactions.map(transaction => {

            const amount =
                Number(
                    transaction.amount || 0
                );


            const isSale =
                transaction.type === "SALE";


            if (isSale) {

                balance += amount;

            } else {

                balance -= amount;

            }


            return `

                <tr>

                    <td>
                        ${formatDate(
                            transaction.transactionDate
                        )}
                    </td>


                    <td>

                        <span class="${
                            isSale
                                ? "ledger-sale-badge"
                                : "ledger-payment-badge"
                        }">

                            ${
                                isSale
                                    ? "SALE"
                                    : "PAYMENT"
                            }

                        </span>

                    </td>


                    <td>

                        ${
                            transaction.description ||
                            (
                                isSale
                                    ? "Credit Sale"
                                    : "Payment"
                            )
                        }

                    </td>


                    <td>

                        <strong class="${
                            isSale
                                ? "ledger-credit"
                                : "ledger-payment"
                        }">

                            ${
                                isSale
                                    ? "+"
                                    : "-"
                            }

                            ₹${formatMoney(amount)}

                        </strong>

                    </td>


                    <td>

                        <strong>

                            ₹${formatMoney(
                                balance
                            )}

                        </strong>

                    </td>

                </tr>

            `;

        }).join("");

}


/* =========================================
   HELPERS
========================================= */

function formatMoney(amount) {

    return Number(amount).toLocaleString(
        "en-IN",
        {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }
    );

}


function formatDate(date) {

    if (!date) return "—";


    return new Date(date).toLocaleDateString(
        "en-IN",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );

}


/* =========================================
   LOGOUT
========================================= */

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