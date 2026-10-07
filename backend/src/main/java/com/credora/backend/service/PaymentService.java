package com.credora.backend.service;

import com.credora.backend.entity.Payment;
import com.credora.backend.entity.Sale;
import com.credora.backend.entity.Transaction;
import com.credora.backend.entity.TransactionType;
import com.credora.backend.repository.PaymentRepository;
import com.credora.backend.repository.SaleRepository;
import com.credora.backend.repository.TransactionRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final SaleRepository saleRepository;
    private final TransactionRepository transactionRepository;

    public PaymentService(
            PaymentRepository paymentRepository,
            SaleRepository saleRepository,
            TransactionRepository transactionRepository) {

        this.paymentRepository = paymentRepository;
        this.saleRepository = saleRepository;
        this.transactionRepository = transactionRepository;
    }

    public Payment createPayment(Long saleId, Payment payment) {

        Sale sale = saleRepository.findById(saleId)
                .orElseThrow(() -> new RuntimeException("Sale not found"));

        if (payment.getAmount() == null ||
                payment.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Payment amount must be greater than zero");
        }

        BigDecimal outstanding = sale.getTotalAmount()
                .subtract(sale.getPaidAmount());

        if (payment.getAmount().compareTo(outstanding) > 0) {
            throw new RuntimeException(
                    "Payment cannot be greater than outstanding amount: "
                            + outstanding
            );
        }

        payment.setSale(sale);

        if (payment.getPaymentDate() == null) {
            payment.setPaymentDate(LocalDate.now());
        }

        Payment savedPayment = paymentRepository.save(payment);

        // Update paid amount
        sale.setPaidAmount(
                sale.getPaidAmount().add(payment.getAmount())
        );

        saleRepository.save(sale);

        // Create ledger transaction
        Transaction transaction = new Transaction();
        transaction.setCustomer(sale.getCustomer());
        transaction.setType(TransactionType.PAYMENT);
        transaction.setAmount(payment.getAmount());
        transaction.setTransactionDate(payment.getPaymentDate());
        transaction.setDescription("Payment Received");

        transactionRepository.save(transaction);

        return savedPayment;
    }

    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }

    public Payment getPaymentById(Long id) {
        return paymentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Payment not found"));
    }
}