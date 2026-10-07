document.addEventListener("DOMContentLoaded", () => {

    checkLogin();

    loadReports();

});


function checkLogin() {

    if (!localStorage.getItem("credoraUser")) {
        window.location.href = "login.html";
    }

}


async function loadReports() {

    try {

        const [
            customers,
            sales,
            payments
        ] = await Promise.all([

            apiRequest("/customers"),
            apiRequest("/sales"),
            apiRequest("/payments")

        ]);


        const totalCredit =
            sales.reduce(
                (sum, sale) =>
                    sum + Number(sale.totalAmount || 0),
                0
            );


        const totalPaid =
            payments.reduce(
                (sum, payment) =>
                    sum + Number(payment.amount || 0),
                0
            );


        const outstanding =
            totalCredit - totalPaid;


        const paymentCount =
            payments.length;


        const salesCount =
            sales.length;


        /* ===============================
           OVERDUE
        =============================== */

        let overdueAmount = 0;
        let overdueCount = 0;

        const today = new Date();
        today.setHours(0, 0, 0, 0);


        sales.forEach(sale => {

            const total =
                Number(sale.totalAmount || 0);

            const paid =
                Number(sale.paidAmount || 0);

            const due =
                total - paid;


            if (
                due > 0 &&
                sale.dueDate
            ) {

                const dueDate =
                    new Date(sale.dueDate);

                dueDate.setHours(0, 0, 0, 0);


                if (dueDate < today) {

                    overdueAmount += due;
                    overdueCount++;

                }

            }

        });


        /* ===============================
           CARDS
        =============================== */

        document.getElementById(
            "reportCredit"
        ).textContent =
            `₹${money(totalCredit)}`;


        document.getElementById(
            "reportPaid"
        ).textContent =
            `₹${money(totalPaid)}`;


        document.getElementById(
            "reportOutstanding"
        ).textContent =
            `₹${money(outstanding)}`;


        document.getElementById(
            "reportOverdue"
        ).textContent =
            `₹${money(overdueAmount)}`;


        document.getElementById(
            "reportCustomers"
        ).textContent =
            customers.length;


        document.getElementById(
            "reportSalesCount"
        ).textContent =
            salesCount;


        document.getElementById(
            "reportPaymentCount"
        ).textContent =
            paymentCount;


        document.getElementById(
            "reportOverdueCount"
        ).textContent =
            overdueCount;


        /* ===============================
           COLLECTION RATE
        =============================== */

        const rate =
            totalCredit > 0
                ? Math.round(
                    (totalPaid / totalCredit) * 100
                )
                : 0;


        document.getElementById(
            "collectionRate"
        ).textContent =
            `${rate}%`;


        document.getElementById(
            "collectionBar"
        ).style.width =
            `${Math.min(rate, 100)}%`;


        /* ===============================
           SALES TABLE
        =============================== */

        renderSales(sales);


    } catch (error) {

        console.error(
            "Reports error:",
            error
        );

    }

}


function renderSales(sales) {

    const tbody =
        document.getElementById(
            "reportSalesTable"
        );


    if (!sales.length) {

        tbody.innerHTML = `
            <tr>
                <td colspan="6"
                    class="empty-table">
                    No sales recorded yet.
                </td>
            </tr>
        `;

        return;

    }


    tbody.innerHTML =
        sales.map(sale => {

            const total =
                Number(sale.totalAmount || 0);

            const paid =
                Number(sale.paidAmount || 0);

            const due =
                total - paid;


            return `

                <tr>

                    <td>
                        #${sale.id}
                    </td>

                    <td>
                        <strong>
                            ${sale.customer?.name || "Unknown"}
                        </strong>
                    </td>

                    <td>
                        ${formatDate(sale.saleDate)}
                    </td>

                    <td>
                        ₹${money(total)}
                    </td>

                    <td>
                        ₹${money(paid)}
                    </td>

                    <td>
                        <strong>
                            ₹${money(due)}
                        </strong>
                    </td>

                </tr>

            `;

        }).join("");

}


function money(value) {

    return Number(value).toLocaleString(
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


function logout() {

    localStorage.removeItem("credoraToken");
    localStorage.removeItem("credoraUser");

    window.location.href = "login.html";

}