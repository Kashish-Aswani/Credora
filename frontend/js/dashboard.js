document.addEventListener("DOMContentLoaded", () => {
    checkLogin();
    loadDashboard();
});


/* =========================================
   LOGIN CHECK
========================================= */

function checkLogin() {

    const user = localStorage.getItem("credoraUser");

    if (!user) {
        window.location.href = "login.html";
    }

}


/* =========================================
   LOAD DASHBOARD
========================================= */

async function loadDashboard() {

    try {

        loadUserInfo();


        const [
            customers,
            sales,
            payments
        ] = await Promise.all([

            apiRequest("/customers"),

            apiRequest("/sales"),

            apiRequest("/payments")

        ]);


        /* ================================
           CUSTOMER COUNT
        ================================ */

        document.getElementById(
            "customerCount"
        ).textContent = customers.length;


        /* ================================
           CREDIT / PAID / OUTSTANDING
        ================================ */

        let totalCredit = 0;

        let totalPaid = 0;


        sales.forEach(sale => {

            totalCredit += Number(
                sale.totalAmount || 0
            );

            totalPaid += Number(
                sale.paidAmount || 0
            );

        });


        const outstanding =
            totalCredit - totalPaid;


        document.getElementById(
            "totalCredit"
        ).textContent =
            `₹${formatMoney(totalCredit)}`;


        document.getElementById(
            "totalPaid"
        ).textContent =
            `₹${formatMoney(totalPaid)}`;


        document.getElementById(
            "outstanding"
        ).textContent =
            `₹${formatMoney(outstanding)}`;


        /* ================================
           RECENT TRANSACTIONS
        ================================ */

        renderRecentTransactions(
            sales,
            payments
        );


        /* ================================
           OVERDUE
        ================================ */

        await loadOverdue(customers);


    } catch (error) {

        console.error(
            "Dashboard loading error:",
            error
        );

    }

}


/* =========================================
   USER INFORMATION
========================================= */

function loadUserInfo() {

    const userString =
        localStorage.getItem("credoraUser");


    if (!userString) return;


    try {

        const user =
            JSON.parse(userString);


        const name =
            user.name || "User";


        const role =
            user.role || "Admin";


        document.getElementById(
            "userName"
        ).textContent = name;


        document.getElementById(
            "welcomeName"
        ).textContent = name;


        document.getElementById(
            "userRole"
        ).textContent =
            role.toUpperCase();


        document.getElementById(
            "userAvatar"
        ).textContent =
            name.charAt(0).toUpperCase();


    } catch (error) {

        console.error(
            "User information error:",
            error
        );

    }

}


/* =========================================
   RECENT TRANSACTIONS
========================================= */

function renderRecentTransactions(
    sales,
    payments
) {

    const container =
        document.getElementById(
            "transactionsList"
        );


    if (!container) {

        console.error(
            "transactionsList not found"
        );

        return;

    }


    const transactions = [];


    /* --------------------------------
       SALES
    -------------------------------- */

    sales.forEach(sale => {

        transactions.push({

            date:
                sale.saleDate,

            type:
                "Credit Sale",

            customer:
                sale.customer?.name ||
                "Unknown",

            amount:
                Number(
                    sale.totalAmount || 0
                ),

            positive:
                true

        });

    });


    /* --------------------------------
       PAYMENTS
    -------------------------------- */

    payments.forEach(payment => {

        transactions.push({

            date:
                payment.paymentDate,

            type:
                "Payment",

            customer:
                payment.sale?.customer?.name ||
                "Unknown",

            amount:
                Number(
                    payment.amount || 0
                ),

            positive:
                false

        });

    });


    /* --------------------------------
       SORT NEWEST FIRST
    -------------------------------- */

    transactions.sort(
        (a, b) =>
            new Date(b.date) -
            new Date(a.date)
    );


    const recent =
        transactions.slice(0, 5);


    /* --------------------------------
       EMPTY
    -------------------------------- */

    if (!recent.length) {

        container.innerHTML = `
            <div class="empty-state">
                No transactions yet.
            </div>
        `;

        return;

    }


    /* --------------------------------
       DISPLAY
    -------------------------------- */

    container.innerHTML =
        recent.map(transaction => {

            return `

                <div class="recent-transaction">

                    <div class="transaction-info">

                        <div class="transaction-icon">

                            ${
                                transaction.positive
                                    ? "🧾"
                                    : "💰"
                            }

                        </div>


                        <div>

                            <strong>
                                ${transaction.type}
                            </strong>

                            <span>
                                ${transaction.customer}
                            </span>

                        </div>

                    </div>


                    <div class="transaction-amount">

                        <strong class="${
                            transaction.positive
                                ? "credit-amount"
                                : "payment-amount"
                        }">

                            ${
                                transaction.positive
                                    ? "+"
                                    : "-"
                            }

                            ₹${formatMoney(
                                transaction.amount
                            )}

                        </strong>


                        <span>

                            ${formatDate(
                                transaction.date
                            )}

                        </span>

                    </div>

                </div>

            `;

        }).join("");

}


/* =========================================
   OVERDUE
========================================= */

async function loadOverdue(customers) {

    const container =
        document.getElementById(
            "overdueList"
        );


    if (!container) {

        console.error(
            "overdueList not found"
        );

        return;

    }


    let overdueSales = [];


    /* --------------------------------
       GET OVERDUE SALES
    -------------------------------- */

    for (const customer of customers) {

        try {

            const sales =
                await apiRequest(
                    `/ledger/customer/${customer.id}/overdue`
                );


            if (Array.isArray(sales)) {

                sales.forEach(sale => {

                    overdueSales.push({

                        ...sale,

                        customer:
                            customer

                    });

                });

            }


        } catch (error) {

            console.error(
                `Overdue error for customer ${customer.id}:`,
                error
            );

        }

    }


    /* --------------------------------
       NO OVERDUE
    -------------------------------- */

    if (!overdueSales.length) {

        container.innerHTML = `

            <div class="empty-state">

                🎉 No overdue payments!

            </div>

        `;

        return;

    }


    /* --------------------------------
       DISPLAY OVERDUE
    -------------------------------- */

    container.innerHTML =
        overdueSales
            .slice(0, 5)
            .map(sale => {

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


                return `

                    <div class="overdue-item">

                        <div>

                            <strong>
                                ${
                                    sale.customer?.name ||
                                    "Unknown"
                                }
                            </strong>


                            <span>

                                Due
                                ${formatDate(
                                    sale.dueDate
                                )}

                            </span>

                        </div>


                        <strong class="overdue-money">

                            ₹${formatMoney(
                                outstanding
                            )}

                        </strong>

                    </div>

                `;

            })
            .join("");

}


/* =========================================
   MONEY FORMAT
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


/* =========================================
   DATE FORMAT
========================================= */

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