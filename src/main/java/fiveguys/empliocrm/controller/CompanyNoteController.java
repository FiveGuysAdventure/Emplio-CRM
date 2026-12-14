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
            return ResponseEntity.ok(companyNoteService.getNotes(cvr));
        } catch (CompanyNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        }
    }

    @PostMapping
    public ResponseEntity<?> addNote(@PathVariable String cvr,
                                     @RequestBody NoteRequest request) {
        try {
            NoteDto savedNote = companyNoteService.addNote(cvr, request.note());
            return ResponseEntity.status(HttpStatus.CREATED).body(savedNote);
        } catch (CompanyNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(e.getMessage());
        }
    }
}
