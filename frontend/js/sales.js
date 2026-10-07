let allSales = [];
let allCustomers = [];
let allInvoices = [];

document.addEventListener("DOMContentLoaded", () => {
    checkLogin();
    loadSales();
    loadCustomers();

    document
        .getElementById("saleForm")
        .addEventListener("submit", createSale);
});


function checkLogin() {
    const user = localStorage.getItem("credoraUser");

    if (!user) {
        window.location.href = "login.html";
    }
}


async function loadCustomers() {
    try {
        allCustomers = await apiRequest("/customers");

        const select = document.getElementById("customerId");

        select.innerHTML = '<option value="">Select customer</option>';

        allCustomers.forEach(customer => {
            const option = document.createElement("option");

            option.value = customer.id;
            option.textContent = `${customer.name} - ${customer.phone || ""}`;

            select.appendChild(option);
        });

    } catch (error) {
        console.error(error);
    }
}


async function loadSales() {
    try {

        const [sales, invoices] = await Promise.all([
            apiRequest("/sales"),
            apiRequest("/invoices")
        ]);

        allSales = sales;
        allInvoices = invoices;

        renderSales(allSales);

    } catch (error) {

        console.error(error);

        document.getElementById("salesTableBody").innerHTML = `
            <tr>
                <td colspan="8" class="empty-state">
                    Unable to load sales.
                </td>
            </tr>
        `;
    }
}


function renderSales(sales) {

    const tbody = document.getElementById("salesTableBody");

    if (!sales || sales.length === 0) {

        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-state">
                    No sales found.
                </td>
            </tr>
        `;

        return;
    }


    tbody.innerHTML = sales.map(sale => {

        const invoice = allInvoices.find(
            inv => inv.sale && inv.sale.id === sale.id
        );

        const total = Number(sale.totalAmount || 0);
        const paid = Number(sale.paidAmount || 0);
        const outstanding = total - paid;

        let status = "Paid";
        let statusClass = "status-paid";

        if (outstanding > 0) {
            status = "Pending";
            statusClass = "status-pending";
        }

        if (
            outstanding > 0 &&
            sale.dueDate &&
            new Date(sale.dueDate) < new Date()
        ) {
            status = "Overdue";
            statusClass = "status-overdue";
        }


        return `
            <tr>

                <td>
                    ${invoice ? invoice.invoiceNumber : "—"}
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
                    <span class="status-badge ${statusClass}">
                        ${status}
                    </span>
                </td>

            </tr>
        `;

    }).join("");
}


function filterSales() {

    const search = document
        .getElementById("saleSearch")
        .value
        .toLowerCase();

    const filtered = allSales.filter(sale => {

        const name = sale.customer?.name?.toLowerCase() || "";

        return name.includes(search);
    });

    renderSales(filtered);
}


function openSaleModal() {

    document.getElementById("saleModal").classList.add("show");

    document.getElementById("saleMessage").textContent = "";

    document.getElementById("saleForm").reset();
}


function closeSaleModal() {

    document.getElementById("saleModal").classList.remove("show");
}


async function createSale(event) {

    event.preventDefault();

    const customerId =
        document.getElementById("customerId").value;

    const totalAmount =
        document.getElementById("totalAmount").value;

    const dueDate =
        document.getElementById("dueDate").value;

    const invoiceNumber =
        document.getElementById("invoiceNumber").value.trim();


    const message =
        document.getElementById("saleMessage");


    if (!customerId || !totalAmount || !dueDate) {

        message.textContent = "Please fill all required fields.";
        message.className = "form-message error";

        return;
    }


    try {

        message.textContent = "Creating sale...";
        message.className = "form-message";


        const sale = await apiRequest(
            `/sales/customer/${customerId}`,
            {
                method: "POST",
                body: JSON.stringify({
                    totalAmount: Number(totalAmount),
                    dueDate: dueDate
                })
            }
        );


        // Create invoice if invoice number was entered
        if (invoiceNumber) {

            await apiRequest(
                `/invoices/sale/${sale.id}`,
                {
                    method: "POST",
                    body: JSON.stringify({
                        invoiceNumber: invoiceNumber,
                        invoiceDate: new Date()
                            .toISOString()
                            .split("T")[0]
                    })
                }
            );
        }


        message.textContent = "Sale created successfully!";
        message.className = "form-message success";


        setTimeout(() => {

            closeSaleModal();
            loadSales();

        }, 700);


    } catch (error) {

        console.error(error);

        message.textContent =
            error.message || "Unable to create sale.";

        message.className = "form-message error";
    }
}


function formatMoney(amount) {
    return Number(amount).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}


function formatDate(date) {

    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}


function logout() {

    localStorage.removeItem("credoraToken");
    localStorage.removeItem("credoraUser");

    window.location.href = "login.html";
}