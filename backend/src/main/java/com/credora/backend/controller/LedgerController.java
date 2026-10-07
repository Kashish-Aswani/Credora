package com.credora.backend.controller;

import com.credora.backend.entity.Sale;
import com.credora.backend.entity.Transaction;
import com.credora.backend.service.LedgerService;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/ledger")
@CrossOrigin(origins = "*")
public class LedgerController {

    private final LedgerService ledgerService;

    public LedgerController(LedgerService ledgerService) {
        this.ledgerService = ledgerService;
    }

    @GetMapping("/customer/{customerId}")
    public List<Transaction> getCustomerTransactions(
            @PathVariable Long customerId) {

        return ledgerService.getCustomerTransactions(customerId);
    }

    @GetMapping("/customer/{customerId}/total-credit")
    public BigDecimal getTotalCredit(
            @PathVariable Long customerId) {

        return ledgerService.getCustomerTotalCredit(customerId);
    }

    @GetMapping("/customer/{customerId}/total-paid")
    public BigDecimal getTotalPaid(
            @PathVariable Long customerId) {

        return ledgerService.getCustomerTotalPaid(customerId);
    }

    @GetMapping("/customer/{customerId}/outstanding")
    public BigDecimal getOutstanding(
            @PathVariable Long customerId) {

        return ledgerService.getCustomerOutstanding(customerId);
    }

    @GetMapping("/customer/{customerId}/overdue")
    public List<Sale> getOverdueSales(
            @PathVariable Long customerId) {

        return ledgerService.getOverdueSales(customerId);
    }
}