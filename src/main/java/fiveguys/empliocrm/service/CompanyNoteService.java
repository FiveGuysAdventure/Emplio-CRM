package fiveguys.empliocrm.service;


import fiveguys.empliocrm.dto.NoteDto;
import fiveguys.empliocrm.exceptions.CompanyNotFoundException;
import fiveguys.empliocrm.model.Company;
import fiveguys.empliocrm.model.CompanyNote;
import fiveguys.empliocrm.model.CompanyStatus;
import fiveguys.empliocrm.repository.CompanyNoteRepo;
import fiveguys.empliocrm.repository.CompanyRepo;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class CompanyNoteService {

    private static final int MAX_NOTE_LENGTH = 255;

    private final CompanyService companyService;
    private final CompanyNoteRepo companyNoteRepo;
    private final CompanyRepo companyRepo;

    public CompanyNoteService(CompanyNoteRepo companyNoteRepo, CompanyRepo companyRepo) {
        this.companyNoteRepo = companyNoteRepo;
        this.companyRepo = companyRepo;
    }

    private NoteDto toDto(CompanyNote note) {
        return new NoteDto(note.getId(), note.getNote(), note.getCreatedDate());
    }

    public List<NoteDto> getNotes(String cvr) {
        if (companyRepo.findByCvr(cvr).isEmpty()) {
            throw new CompanyNotFoundException(cvr);
        }

        return companyNoteRepo.findByCompanyCvrOrderByCreatedDateDesc(cvr)
                .stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public NoteDto addNote(String cvr, String text) {
        Company company = companyService.getCompanyByCvr(cvr);

        if (company.getStatus() != CompanyStatus.ONGOING_LEAD) {
            throw new IllegalStateException(
                    "Du kan kun tilføje noter til aktive leads."
            );
        }

        if (text == null || text.isBlank()) {
            throw new IllegalArgumentException("Noten må ikke være tom");
        }
        if (text.length() > 2000) {
            throw new IllegalArgumentException("Noten må højst være 2000 tegn");
        }

        Company company = companyRepo.findByCvr(cvr)
                .orElseThrow(() -> new CompanyNotFoundException(cvr));

        CompanyNote saved = companyNoteRepo.save(
                new CompanyNote(company, text.trim(), LocalDateTime.now())
        );

        return toDto(saved);
    }
}
