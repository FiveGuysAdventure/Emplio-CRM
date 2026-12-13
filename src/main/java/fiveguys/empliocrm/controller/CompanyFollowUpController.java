package fiveguys.empliocrm.controller;

import fiveguys.empliocrm.dto.FollowUpDto;
import fiveguys.empliocrm.dto.FollowUpRequest;
import fiveguys.empliocrm.exceptions.CompanyNotFoundException;
import fiveguys.empliocrm.service.CompanyFollowUpService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/companies")
public class CompanyFollowUpController {

    private final CompanyFollowUpService followUpService;

    public CompanyFollowUpController(CompanyFollowUpService followUpService) {
        this.followUpService = followUpService;
    }

    @GetMapping("/follow-ups")
    public List<FollowUpDto> getOpenFollowUps() {
        return followUpService.getOpenFollowUps();
    }

    @GetMapping("/{cvr}/follow-ups")
    public List<FollowUpDto> getCompanyFollowUps(@PathVariable String cvr) {
        return followUpService.getOpenFollowUps(cvr);
    }

    @PostMapping("/{cvr}/follow-ups")
    @ResponseStatus(HttpStatus.CREATED)
    public FollowUpDto addFollowUp(@PathVariable String cvr, @RequestBody FollowUpRequest request) {
        return followUpService.addFollowUp(cvr, request.date(), request.time());
    }

    @PutMapping("/follow-ups/{id}/complete")
    public ResponseEntity<Void> completeFollowUp(@PathVariable Long id) {
        if (followUpService.completeFollowUp(id)) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    @ExceptionHandler(CompanyNotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public String companyNotFound(CompanyNotFoundException exception) {
        return exception.getMessage();
    }

    @ExceptionHandler(IllegalArgumentException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public String badRequest(IllegalArgumentException exception) {
        return exception.getMessage();
    }

    @ExceptionHandler(IllegalStateException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public String conflict(IllegalStateException exception) {
        return exception.getMessage();
    }
}