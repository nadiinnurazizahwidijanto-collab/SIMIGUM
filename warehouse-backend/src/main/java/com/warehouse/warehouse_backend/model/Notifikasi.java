package com.warehouse.warehouse_backend.model;

import jakarta.persistence.*;
import lombok.Data; 
import java.time.LocalDateTime;

@Entity
@Table(name = "notifikasi")
@Data 
public class Notifikasi {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String pesan;
    
    private LocalDateTime waktu;

    @Column(name = "is_read")
    private Boolean isRead = false;
}