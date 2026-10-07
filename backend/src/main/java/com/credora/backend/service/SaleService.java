package com.credora.backend.service;

import com.credora.backend.entity.Customer;
import com.credora.backend.entity.Sale;
import com.credora.backend.entity.Transaction;
import com.credora.backend.entity.TransactionType;
import com.credora.backend.repository.CustomerRepository;
import com.credora.backend.repository.SaleRepository;
import com.credora.backend.repository.TransactionRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
public class SaleService {

    private final SaleRepository saleRepository;
    private final CustomerRepository customerRepository;
    private final TransactionRepository transactionRepository;

    public SaleService(
            SaleRepository saleRepository,
            CustomerRepository customerRepository,
            TransactionRepository transactionRepository) {

        this.saleRepository = saleRepository;
        this.customerRepository = customerRepository;
        this.transactionRepository = transactionRepository;
    }

    public Sale createSale(Long customerId, Sale sale) {

        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        if (sale.getTotalAmount() == null ||
                sale.getTotalAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Sale amount must be greater than zero");
        }

        sale.setCustomer(customer);
        sale.setPaidAmount(BigDecimal.ZERO);

        if (sale.getSaleDate() == null) {
            sale.setSaleDate(LocalDate.now());
        }

        Sale savedSale = saleRepository.save(sale);

        // Create ledger transaction
        Transaction transaction = new Transaction();
        transaction.setCustomer(customer);
        transaction.setType(TransactionType.SALE);
        transaction.setAmount(savedSale.getTotalAmount());
        transaction.setTransactionDate(savedSale.getSaleDate());
        transaction.setDescription("Credit Sale");

        transactionRepository.save(transaction);

        return savedSale;
    }

    public List<Sale> getAllSales() {
        return saleRepository.findAll();
    }

    public Sale getSaleById(Long id) {
        return saleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Sale not found"));
    }

    public BigDecimal getOutstandingAmount(Long saleId) {

        Sale sale = getSaleById(saleId);

        return sale.getTotalAmount()
                .subtract(sale.getPaidAmount());
    }
}