package com.credora.backend.repository;

import com.credora.backend.entity.Transaction;
import com.credora.backend.entity.TransactionType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    List<Transaction> findByCustomerIdOrderByTransactionDateAsc(Long customerId);

    List<Transaction> findByCustomerIdOrderByTransactionDateDesc(Long customerId);

    List<Transaction> findByType(TransactionType type);
}