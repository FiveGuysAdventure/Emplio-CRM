package fiveguys.empliocrm.repository;

import fiveguys.empliocrm.model.Company;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CompanyRepo extends JpaRepository<Company, Long> {

    Optional<Company> findByCvr(String cvr);

}
