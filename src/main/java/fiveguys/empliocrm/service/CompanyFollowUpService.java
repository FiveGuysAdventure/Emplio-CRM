package fiveguys.empliocrm.service;

import fiveguys.empliocrm.dto.FollowUpDto;
import fiveguys.empliocrm.model.Company;
import fiveguys.empliocrm.model.CompanyCheckupDate;
import fiveguys.empliocrm.model.CompanyStatus;
import fiveguys.empliocrm.repository.CompanyCheckupDateRepo;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
public class CompanyFollowUpService {

    private static final String PENDING = "PENDING";
    private static final String COMPLETED = "COMPLETED";

    private final CompanyService companyService;
    private final CompanyCheckupDateRepo followUpRepo;

    public CompanyFollowUpService(CompanyService companyService,
                                  CompanyCheckupDateRepo followUpRepo) {
        this.companyService = companyService;
        this.followUpRepo = followUpRepo;
    }

    public List<FollowUpDto> getOpenFollowUps() {
        return followUpRepo.findByStatusOrderByCheckupDateAscCheckupTimeAscIdAsc(PENDING)
                .stream()
                .map(this::toDto)
                .toList();
    }

    public List<FollowUpDto> getOpenFollowUps(String cvr) {
        companyService.getCompanyByCvr(cvr);
        return followUpRepo
                .findByCompany_CvrAndStatusOrderByCheckupDateAscCheckupTimeAscIdAsc(cvr, PENDING)
                .stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public FollowUpDto addFollowUp(String cvr, LocalDate date, LocalTime time) {
        Company company = companyService.getCompanyByCvr(cvr);

        if (company.getStatus() != CompanyStatus.ONGOING_LEAD) {
            throw new IllegalStateException("Opfølgninger kan kun oprettes for aktive leads.");
        }

        if (date == null) {
            throw new IllegalArgumentException("Vælg en dato for opfølgningen.");
        }

        CompanyCheckupDate followUp = new CompanyCheckupDate(company, date, time, PENDING);
        return toDto(followUpRepo.save(followUp));
    }

    @Transactional
    public boolean completeFollowUp(Long id) {
        CompanyCheckupDate followUp = followUpRepo.findById(id).orElse(null);

        if (followUp == null) {
            return false;
        }

        followUp.setStatus(COMPLETED);
        return true;
    }

    private FollowUpDto toDto(CompanyCheckupDate followUp) {
        Company company = followUp.getCompany();

        return new FollowUpDto(
                followUp.getId(),
                company.getCvr(),
                company.getCompanyName(),
                followUp.getCheckupDate(),
                followUp.getCheckupTime()
        );
    }
}