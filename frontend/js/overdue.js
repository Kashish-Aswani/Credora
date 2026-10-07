let overdueSales = [];


document.addEventListener("DOMContentLoaded", () => {

    checkLogin();
    loadOverdue();

});


function checkLogin() {

    if (!localStorage.getItem("credoraUser")) {
        window.location.href = "login.html";
    }

}


async function loadOverdue() {

    try {

        const customers =
            await apiRequest("/customers");

        overdueSales = [];


        for (const customer of customers) {

            try {

                const sales =
                    await apiRequest(
                        `/ledger/customer/${customer.id}/overdue`
                    );


                sales.forEach(sale => {

                    overdueSales.push({
                        ...sale,
                        customer
                    });

                });

            } catch (error) {
                console.error(
                    `Could not load overdue sales for customer ${customer.id}`,
                    error
                );
            }

        }


        renderOverdue(overdueSales);

    } catch (error) {

        console.error(error);

        document.getElementById(
            "overdueTableBody"
        ).innerHTML = `
            <tr>
                <td colspan="8" class="empty-state">
                    Unable to load overdue sales.
                </td>
            </tr>
        `;

    }

}


function renderOverdue(sales) {

    const tbody =
        document.getElementById(
            "overdueTableBody"
        );


    let totalOverdue = 0;


    sales.forEach(sale => {

        const total =
            Number(sale.totalAmount || 0);

        const paid =
            Number(sale.paidAmount || 0);

        totalOverdue +=
            Math.max(0, total - paid);

    });


    document.getElementById(
        "overdueCount"
    ).textContent = sales.length;


    document.getElementById(
        "overdueAmount"
    ).textContent =
        `₹${formatMoney(totalOverdue)}`;


    if (!sales.length) {

        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-state">
                    🎉 No overdue payments!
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

            const outstanding =
                total - paid;


            const due =
                new Date(sale.dueDate);

            const today =
                new Date();

            due.setHours(0, 0, 0, 0);
            today.setHours(0, 0, 0, 0);


            const daysOverdue =
                Math.max(
                    1,
                    Math.floor(
                        (today - due) /
                        (1000 * 60 * 60 * 24)
                    )
                );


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
                        ${formatDate(sale.dueDate)}
                    </td>

                    <td>
                        ₹${formatMoney(total)}
                    </td>

                    <td>
                        ₹${formatMoney(paid)}
                    </td>

                    <td>
                        <strong>
                            ₹${formatMoney(outstanding)}
                        </strong>
                    </td>

                    <td>
                        <span class="status-badge status-overdue">
                            ${daysOverdue} day${daysOverdue !== 1 ? "s" : ""}
                        </span>
                    </td>

                </tr>
            `;

        }).join("");

}


function filterOverdue() {

    const search =
        document.getElementById(
            "overdueSearch"
        ).value.toLowerCase();


    const filtered =
        overdueSales.filter(sale => {

            const name =
                sale.customer?.name?.toLowerCase() || "";

            const phone =
                sale.customer?.phone?.toLowerCase() || "";

            return (
                name.includes(search) ||
                phone.includes(search)
            );

        });


    renderOverdue(filtered);

}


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


function logout() {

    localStorage.removeItem("credoraToken");
    localStorage.removeItem("credoraUser");

    window.location.href = "login.html";

}