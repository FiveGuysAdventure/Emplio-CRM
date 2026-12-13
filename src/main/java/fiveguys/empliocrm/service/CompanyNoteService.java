package fiveguys.empliocrm.service;

import fiveguys.empliocrm.dto.NoteDto;
import fiveguys.empliocrm.model.Company;
import fiveguys.empliocrm.model.CompanyNote;
import fiveguys.empliocrm.model.CompanyStatus;
import fiveguys.empliocrm.repository.CompanyNoteRepo;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Date;
import java.util.List;

@Service
public class CompanyNoteService {

    private static final int MAX_NOTE_LENGTH = 255;

    private final CompanyService companyService;
    private final CompanyNoteRepo companyNoteRepo;

    public CompanyNoteService(CompanyService companyService,
                              CompanyNoteRepo companyNoteRepo) {
        this.companyService = companyService;
        this.companyNoteRepo = companyNoteRepo;
    }

    public List<NoteDto> getNotes(String cvr) {
        companyService.getCompanyByCvr(cvr);

        return companyNoteRepo.findByCompany_CvrOrderByCreatedDateDescIdDesc(cvr)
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
            throw new IllegalArgumentException("Noten må ikke være tom.");
        }

        String noteText = text.strip();

        if (noteText.length() > MAX_NOTE_LENGTH) {
            throw new IllegalArgumentException("Noten må højst være 255 tegn.");
        }

        CompanyNote note = new CompanyNote(company, noteText, new Date());
        return toDto(companyNoteRepo.save(note));
    }

    private NoteDto toDto(CompanyNote note) {
        return new NoteDto(
                note.getId(),
                note.getNote(),
                note.getCreatedDate()
        );
    }
}