package com.credora.backend.service;

import com.credora.backend.entity.Invoice;
import com.credora.backend.entity.Sale;
import com.credora.backend.repository.InvoiceRepository;
import com.credora.backend.repository.SaleRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final SaleRepository saleRepository;

    public InvoiceService(
            InvoiceRepository invoiceRepository,
            SaleRepository saleRepository) {

        this.invoiceRepository = invoiceRepository;
        this.saleRepository = saleRepository;
    }

    public Invoice createInvoice(Long saleId, Invoice invoice) {

        Sale sale = saleRepository.findById(saleId)
                .orElseThrow(() -> new RuntimeException("Sale not found"));

        invoice.setSale(sale);

        if (invoice.getInvoiceDate() == null) {
            invoice.setInvoiceDate(LocalDate.now());
        }

        return invoiceRepository.save(invoice);
    }

    public List<Invoice> getAllInvoices() {
        return invoiceRepository.findAll();
    }

    public Invoice getInvoiceById(Long id) {
        return invoiceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Invoice not found"));
    }
}