package com.credora.backend.service;

import com.credora.backend.entity.Customer;
import com.credora.backend.entity.Sale;
import com.credora.backend.entity.Transaction;
import com.credora.backend.repository.CustomerRepository;
import com.credora.backend.repository.SaleRepository;
import com.credora.backend.repository.TransactionRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
public class LedgerService {

    private final TransactionRepository transactionRepository;
    private final CustomerRepository customerRepository;
    private final SaleRepository saleRepository;

    public LedgerService(
            TransactionRepository transactionRepository,
            CustomerRepository customerRepository,
            SaleRepository saleRepository) {

        this.transactionRepository = transactionRepository;
        this.customerRepository = customerRepository;
        this.saleRepository = saleRepository;
    }

    public List<Transaction> getCustomerTransactions(Long customerId) {

        if (!customerRepository.existsById(customerId)) {
            throw new RuntimeException("Customer not found");
        }

        return transactionRepository
                .findByCustomerIdOrderByTransactionDateAsc(customerId);
    }

    public BigDecimal getCustomerTotalCredit(Long customerId) {

        List<Sale> sales = saleRepository.findAll()
                .stream()
                .filter(sale -> sale.getCustomer().getId().equals(customerId))
                .toList();

        return sales.stream()
                .map(Sale::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    public BigDecimal getCustomerTotalPaid(Long customerId) {

        List<Sale> sales = saleRepository.findAll()
                .stream()
                .filter(sale -> sale.getCustomer().getId().equals(customerId))
                .toList();

        return sales.stream()
                .map(Sale::getPaidAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    public BigDecimal getCustomerOutstanding(Long customerId) {

        BigDecimal totalCredit = getCustomerTotalCredit(customerId);
        BigDecimal totalPaid = getCustomerTotalPaid(customerId);

        return totalCredit.subtract(totalPaid);
    }

    public List<Sale> getOverdueSales(Long customerId) {

        LocalDate today = LocalDate.now();

        return saleRepository.findAll()
                .stream()
                .filter(sale ->
                        sale.getCustomer().getId().equals(customerId)
                                && sale.getDueDate() != null
                                && sale.getDueDate().isBefore(today)
                                && sale.getPaidAmount()
                                .compareTo(sale.getTotalAmount()) < 0
                )
                .toList();
    }
}