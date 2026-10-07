package com.credora.backend.controller;

import com.credora.backend.entity.Sale;
import com.credora.backend.service.SaleService;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/sales")
@CrossOrigin(origins = "*")
public class SaleController {

    private final SaleService saleService;

    public SaleController(SaleService saleService) {
        this.saleService = saleService;
    }

    @PostMapping("/customer/{customerId}")
    public Sale createSale(
            @PathVariable Long customerId,
            @RequestBody Sale sale) {

        return saleService.createSale(customerId, sale);
    }

    @GetMapping
    public List<Sale> getAllSales() {
        return saleService.getAllSales();
    }

    @GetMapping("/{id}")
    public Sale getSaleById(@PathVariable Long id) {
        return saleService.getSaleById(id);
    }

    @GetMapping("/{id}/outstanding")
    public BigDecimal getOutstanding(@PathVariable Long id) {
        return saleService.getOutstandingAmount(id);
    }
}