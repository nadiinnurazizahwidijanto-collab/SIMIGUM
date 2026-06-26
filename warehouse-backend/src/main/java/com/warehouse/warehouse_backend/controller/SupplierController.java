package com.warehouse.warehouse_backend.controller;

import com.warehouse.warehouse_backend.model.Supplier;
import com.warehouse.warehouse_backend.repository.SupplierRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/supplier")
@CrossOrigin(origins = "*") 
public class SupplierController {

    @Autowired
    private SupplierRepository supplierRepository;
    
    @GetMapping
    public ResponseEntity<List<Supplier>> getAllSuppliers() {
        List<Supplier> suppliers = supplierRepository.findAll();
        return ResponseEntity.ok(suppliers);
    }
    
    @PostMapping
    public ResponseEntity<?> createSupplier(@RequestBody Supplier supplier) {
        try {
            
            if (supplier.getNama() == null || supplier.getNama().trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Nama supplier tidak boleh kosong");
            }

            
            if (supplierRepository.existsByNama(supplier.getNama().trim())) {
                return ResponseEntity.status(HttpStatus.CONFLICT).body("Supplier sudah ada");
            }

            Supplier newSupplier = new Supplier();
            newSupplier.setNama(supplier.getNama().trim());
            Supplier savedSupplier = supplierRepository.save(newSupplier);

            return ResponseEntity.status(HttpStatus.CREATED).body(savedSupplier);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Gagal menyimpan supplier: " + e.getMessage());
        }
    }
}