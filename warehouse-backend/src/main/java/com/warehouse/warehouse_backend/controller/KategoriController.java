package com.warehouse.warehouse_backend.controller;

import com.warehouse.warehouse_backend.model.Kategori; 
import com.warehouse.warehouse_backend.repository.KategoriRepository; 
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/kategori")
@CrossOrigin(origins = "*") 
public class KategoriController {

    @Autowired
    private KategoriRepository kategoriRepository;

    
    @PostMapping
    public ResponseEntity<Kategori> tambahKategori(@RequestBody Kategori kategori) {
        
        Kategori savedKategori = kategoriRepository.save(kategori);
        return ResponseEntity.ok(savedKategori);
    }

    
    @GetMapping
    public ResponseEntity<List<Kategori>> getAllKategori() {
        return ResponseEntity.ok(kategoriRepository.findAll());
    }
}
