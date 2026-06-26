package com.warehouse.warehouse_backend.repository;

import com.warehouse.warehouse_backend.model.Notifikasi; 
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface NotifikasiRepository extends JpaRepository<Notifikasi, Long> {
    
    List<Notifikasi> findTop20ByOrderByWaktuDesc();
}