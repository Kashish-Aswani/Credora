let allPayments = [];
let allSales = [];
let allCustomers = [];

document.addEventListener("DOMContentLoaded", () => {

    checkLogin();

    setToday();

    loadPaymentsPage();

    setupEvents();

});


/* =========================================
   LOGIN
========================================= */

function checkLogin() {

    const user =
        localStorage.getItem("credoraUser");

    if (!user) {
        window.location.href = "login.html";
    }

}


/* =========================================
   LOAD PAGE
========================================= */

async function loadPaymentsPage() {

    try {

        const [
            payments,
            sales,
            customers
        ] = await Promise.all([

            apiRequest("/payments"),

            apiRequest("/sales"),

            apiRequest("/customers")

        ]);


        allPayments = payments;

        allSales = sales;

        allCustomers = customers;


        renderPayments(payments);

        populateSales(sales);

        updateSummary(payments);


    } catch (error) {

        console.error(
            "Payments page error:",
            error
        );

        showTableError();

    }

}


/* =========================================
   SUMMARY
========================================= */

function updateSummary(payments) {

    const total =
        payments.reduce(
            (sum, payment) =>
                sum + Number(
                    payment.amount || 0
                ),
            0
        );


    document.getElementById(
        "totalPayments"
    ).textContent =
        `₹${formatMoney(total)}`;


    document.getElementById(
        "paymentCount"
    ).textContent =
        payments.length;

}


/* =========================================
   PAYMENT TABLE
========================================= */

function renderPayments(payments) {

    const tbody =
        document.getElementById(
            "paymentsTableBody"
        );


    if (!payments.length) {

        tbody.innerHTML = `

            <tr>

                <td colspan="6"
                    class="empty-table">

                    No payments recorded yet.

                </td>

            </tr>

        `;

        return;

    }


    tbody.innerHTML =
        payments.map(payment => {

            const sale =
                payment.sale;


            const customer =
                sale?.customer;


            return `

                <tr>

                    <td>
                        #${payment.id}
                    </td>


                    <td>

                        <div class="customer-cell">

                            <strong>
                                ${
                                    customer?.name ||
                                    "Unknown"
                                }
                            </strong>

                            <small>
                                ${
                                    customer?.phone ||
                                    ""
                                }
                            </small>

                        </div>

                    </td>


                    <td>
                        Sale #${sale?.id || "—"}
                    </td>


                    <td>
                        ${formatDate(
                            payment.paymentDate
                        )}
                    </td>


                    <td>

                        <span class="payment-method-badge">

                            ${
                                formatPaymentMethod(
                                    payment.paymentMethod
                                )
                            }

                        </span>

                    </td>


                    <td>

                        <strong class="payment-amount">

                            ₹${formatMoney(
                                payment.amount
                            )}

                        </strong>

                    </td>

                </tr>

            `;

        }).join("");

}


/* =========================================
   POPULATE SALES
========================================= */

function populateSales(sales) {

    const select =
        document.getElementById(
            "saleSelect"
        );


    /*
     * Only show sales which still
     * have outstanding balance.
     */

    const outstandingSales =
        sales.filter(sale => {

            const total =
                Number(
                    sale.totalAmount || 0
                );


            const paid =
                Number(
                    sale.paidAmount || 0
                );


            return total - paid > 0;

        });


    outstandingSales.forEach(sale => {

        const customer =
            sale.customer?.name ||
            "Unknown";


        const outstanding =
            Number(
                sale.totalAmount || 0
            ) -
            Number(
                sale.paidAmount || 0
            );


        const option =
            document.createElement("option");


        option.value = sale.id;


        option.textContent =
            `Sale #${sale.id} — ${customer} — ₹${formatMoney(outstanding)} due`;


        select.appendChild(option);

    });


    if (!outstandingSales.length) {

        select.innerHTML = `

            <option value="">
                No outstanding sales
            </option>

        `;

    }

}


/* =========================================
   SALE SELECTION
========================================= */

function showSaleOutstanding() {

    const saleId =
        Number(
            document.getElementById(
                "saleSelect"
            ).value
        );


    const display =
        document.getElementById(
            "saleOutstanding"
        );


    const amountInput =
        document.getElementById(
            "paymentAmount"
        );


    if (!saleId) {

        display.textContent =
            "Select a sale to see outstanding amount.";

        amountInput.removeAttribute(
            "max"
        );

        return;

    }


    const sale =
        allSales.find(
            item => item.id === saleId
        );


    if (!sale) return;


    const total =
        Number(
            sale.totalAmount || 0
        );


    const paid =
        Number(
            sale.paidAmount || 0
        );


    const outstanding =
        Math.max(
            0,
            total - paid
        );


    display.innerHTML = `

        <span>
            Outstanding
        </span>

        <strong>
            ₹${formatMoney(outstanding)}
        </strong>

    `;


    amountInput.max =
        outstanding;


    amountInput.placeholder =
        `Maximum ₹${formatMoney(outstanding)}`;

}


/* =========================================
   CREATE PAYMENT
========================================= */

async function createPayment(event) {

    event.preventDefault();


    const saleId =
        Number(
            document.getElementById(
                "saleSelect"
            ).value
        );


    const amount =
        Number(
            document.getElementById(
                "paymentAmount"
            ).value
        );


    const paymentDate =
        document.getElementById(
            "paymentDate"
        ).value;


    const paymentMethod =
        document.getElementById(
            "paymentMethod"
        ).value;


    if (!saleId) {

        alert(
            "Please select a credit sale."
        );

        return;

    }


    if (amount <= 0) {

        alert(
            "Payment amount must be greater than zero."
        );

        return;

    }


    const sale =
        allSales.find(
            item => item.id === saleId
        );


    const outstanding =
        Number(
            sale.totalAmount || 0
        ) -
        Number(
            sale.paidAmount || 0
        );


    if (amount > outstanding) {

        alert(
            `Payment cannot exceed outstanding amount of ₹${formatMoney(outstanding)}.`
        );

        return;

    }


    try {

        await apiRequest(
            `/payments/sale/${saleId}`,
            {

                method: "POST",

                body: JSON.stringify({

                    amount:
                        amount,

                    paymentDate:
                        paymentDate,

                    paymentMethod:
                        paymentMethod

                })

            }
        );


        alert(
            "Payment recorded successfully! 🎉"
        );


        closeModal();


        await loadPaymentsPage();


    } catch (error) {

        console.error(
            "Payment creation error:",
            error
        );


        alert(
            error.message ||
            "Could not record payment."
        );

    }

}


/* =========================================
   SEARCH
========================================= */

function searchPayments() {

    const query =
        document.getElementById(
            "paymentSearch"
        ).value
        .toLowerCase()
        .trim();


    if (!query) {

        renderPayments(allPayments);

        return;

    }


    const filtered =
        allPayments.filter(payment => {

            const customer =
                payment.sale?.customer;


            const name =
                customer?.name
                    ?.toLowerCase() || "";


            const phone =
                customer?.phone
                    ?.toLowerCase() || "";


            const method =
                payment.paymentMethod
                    ?.toLowerCase() || "";


            return (
                name.includes(query) ||
                phone.includes(query) ||
                method.includes(query)
            );

        });


    renderPayments(filtered);

}


/* =========================================
   MODAL
========================================= */

function openModal() {

    document.getElementById(
        "paymentModal"
    ).classList.add("show");


    setToday();

}


function closeModal() {

    document.getElementById(
        "paymentModal"
    ).classList.remove("show");


    document.getElementById(
        "paymentForm"
    ).reset();


    document.getElementById(
        "saleOutstanding"
    ).textContent =
        "Select a sale to see outstanding amount.";

}


/* =========================================
   EVENTS
========================================= */

function setupEvents() {

    document.getElementById(
        "addPaymentBtn"
    ).addEventListener(
        "click",
        openModal
    );


    document.getElementById(
        "closePaymentModal"
    ).addEventListener(
        "click",
        closeModal
    );


    document.getElementById(
        "cancelPaymentBtn"
    ).addEventListener(
        "click",
        closeModal
    );


    document.getElementById(
        "saleSelect"
    ).addEventListener(
        "change",
        showSaleOutstanding
    );


    document.getElementById(
        "paymentForm"
    ).addEventListener(
        "submit",
        createPayment
    );


    document.getElementById(
        "paymentSearch"
    ).addEventListener(
        "input",
        searchPayments
    );


    document.getElementById(
        "paymentModal"
    ).addEventListener(
        "click",
        event => {

            if (
                event.target.id ===
                "paymentModal"
            ) {

                closeModal();

            }

        }
    );

}


/* =========================================
   TODAY
========================================= */

function setToday() {

    const input =
        document.getElementById(
            "paymentDate"
        );


    if (!input) return;


    const today =
        new Date();


    const year =
        today.getFullYear();


    const month =
        String(
            today.getMonth() + 1
        ).padStart(2, "0");


    const day =
        String(
            today.getDate()
        ).padStart(2, "0");


    input.value =
        `${year}-${month}-${day}`;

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


function formatPaymentMethod(method) {

    if (!method) return "—";


    return method
        .replaceAll("_", " ")
        .replace(
            /\b\w/g,
            letter =>
                letter.toUpperCase()
        );

}


function showTableError() {

    document.getElementById(
        "paymentsTableBody"
    ).innerHTML = `

        <tr>

            <td colspan="6"
                class="empty-table">

                Unable to load payments.

            </td>

        </tr>

    `;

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