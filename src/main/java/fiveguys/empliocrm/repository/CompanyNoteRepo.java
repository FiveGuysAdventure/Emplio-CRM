package fiveguys.empliocrm.repository;

import fiveguys.empliocrm.model.CompanyNote;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CompanyNoteRepo extends JpaRepository<CompanyNote, Long> {

    List<CompanyNote> findByCompany_CvrOrderByCreatedDateDescIdDesc(String cvr);
}