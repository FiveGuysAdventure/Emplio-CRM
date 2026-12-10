package fiveguys.empliocrm.repository;

import fiveguys.empliocrm.model.Company;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CompanyRepo extends JpaRepository<Company, Integer> {

}
