package fiveguys.empliocrm.controller;


import fiveguys.empliocrm.dto.NoteDto;
import fiveguys.empliocrm.dto.NoteRequest;
import fiveguys.empliocrm.exceptions.CompanyNotFoundException;
import fiveguys.empliocrm.service.CompanyNoteService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/companies/{cvr}/notes")
public class CompanyNoteController {

    private final CompanyNoteService companyNoteService;

    public CompanyNoteController(CompanyNoteService companyNoteService) {
        this.companyNoteService = companyNoteService;
    }

    @GetMapping
    public ResponseEntity<?> getNotes(@PathVariable String cvr) {
        try {
            List<NoteDto> notes = companyNoteService.getNotes(cvr);
            return ResponseEntity.ok(notes);
        } catch (CompanyNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    @PostMapping
    public ResponseEntity<?> addNote(@PathVariable String cvr, @RequestBody NoteRequest request) {
        try {
            NoteDto note = companyNoteService.addNote(cvr, request.note());
            return ResponseEntity.status(HttpStatus.CREATED).body(note);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (CompanyNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }
}
