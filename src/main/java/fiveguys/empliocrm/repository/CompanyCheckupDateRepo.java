package fiveguys.empliocrm.repository;

import fiveguys.empliocrm.model.CompanyCheckupDate;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CompanyCheckupDateRepo extends JpaRepository<CompanyCheckupDate, Long> {

    List<CompanyCheckupDate> findByStatusOrderByCheckupDateAscCheckupTimeAscIdAsc(String status);

    List<CompanyCheckupDate> findByCompany_CvrAndStatusOrderByCheckupDateAscCheckupTimeAscIdAsc(
            String cvr, String status
    );
}