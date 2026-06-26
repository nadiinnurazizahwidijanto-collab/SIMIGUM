package com.warehouse.warehouse_backend.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data 
@Table(name = "supplier")
public class Supplier {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String nama;   
    
}
