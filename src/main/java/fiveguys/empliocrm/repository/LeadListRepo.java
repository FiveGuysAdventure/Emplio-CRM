package fiveguys.empliocrm.repository;

import fiveguys.empliocrm.model.lists.LeadList;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface LeadListRepo extends JpaRepository<LeadList, Integer> {
}
