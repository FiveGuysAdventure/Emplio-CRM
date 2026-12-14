package fiveguys.empliocrm.service;

import fiveguys.empliocrm.comparators.AscendingEmployeeCount;
import fiveguys.empliocrm.comparators.DescendingEmployeeCount;
import fiveguys.empliocrm.dto.CompanyLeadDto;
import fiveguys.empliocrm.exceptions.CompanyNotFoundException;
import fiveguys.empliocrm.exceptions.NoLeadsFoundException;
import fiveguys.empliocrm.model.Company;
import fiveguys.empliocrm.repository.CompanyRepo;
import org.springframework.stereotype.Service;
import fiveguys.empliocrm.model.CompanyStatus;


import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class CompanyService {

    private final CompanyRepo companyRepo;

    public CompanyService(CompanyRepo companyRepo) {
        this.companyRepo = companyRepo;
    }

    private CompanyLeadDto leadDto(Company company) {
        return new CompanyLeadDto(
                company.getCvr(),
                company.getCompanyName(),
                company.getEmployeeCount()
        );
    }

    public List<CompanyLeadDto> showAllLeads() {
       List<CompanyLeadDto> leads = companyRepo.findAll()
               .stream()
               .filter(company ->
                       company.getStatus() == CompanyStatus.LEADLIST)
               .filter(company -> !Boolean.TRUE.equals(company.getAdvertisingProtected()))
               .map(this::leadDto)
               .toList();

        if (leads.isEmpty()) {
            throw new NoLeadsFoundException("Ingen virksomheder fundet");
        }
        return leads;
    }

    public Company getCompanyByCvr(String cvr) {
        return companyRepo.findByCvr(cvr)
                .orElseThrow(() -> new CompanyNotFoundException(cvr));
    }

    public List<CompanyLeadDto> searchCompanies(String query) {
        if (query == null || query.isBlank()) {
            throw new IllegalArgumentException("Søgefeltet må desværre ikke være tomt");
        }
        List<CompanyLeadDto> results = companyRepo
                .findByCompanyNameContainingIgnoreCaseOrCvrContaining(query, query)
                .stream()
                .filter(company ->
                        company.getStatus() == CompanyStatus.LEADLIST)
                .filter(company -> !Boolean.TRUE.equals(company.getAdvertisingProtected()))
                .map(this::leadDto)
                .toList();

        if (results.isEmpty()) {
            throw new NoLeadsFoundException("Ingen virksomheder fundet");
        }

        return results;
    }
    public List<CompanyLeadDto> showActiveLeads() {
        return companyRepo.findByStatus(CompanyStatus.ONGOING_LEAD)
                .stream()
                .map(this::leadDto)
                .toList();
    }

    public void activateLead(String cvr) {
        Company company = getCompanyByCvr(cvr);

        if (company.getStatus() == CompanyStatus.ONGOING_LEAD) {
            return;
        }

        if (company.getStatus() != CompanyStatus.LEADLIST
                || Boolean.TRUE.equals(company.getAdvertisingProtected())) {
            throw new IllegalStateException(
                    "Virksomheden kan ikke markeres som aktivt lead."
            );
        }

        company.setStatus(CompanyStatus.ONGOING_LEAD);
        companyRepo.save(company);
    }
    public void markNotInterested(String cvr) {
        Company company = getCompanyByCvr(cvr);
        company.setStatus(CompanyStatus.NOT_INTERESTING);
        companyRepo.save(company);
    }

    public List<CompanyLeadDto> showContactHistory() {
        return companyRepo.findByStatus(CompanyStatus.NOT_INTERESTING)
                .stream()
                .map(this::leadDto)
                .toList();
    }
    public void markAsCustomer(String cvr) {
        Company company = getCompanyByCvr(cvr);

        if (company.getStatus() == CompanyStatus.CUSTOMER) {
            return;
        }

        if (company.getStatus() != CompanyStatus.ONGOING_LEAD) {
            throw new IllegalStateException("Kun aktive leads kan markeres som kunder.");
        }

        company.setStatus(CompanyStatus.CUSTOMER);
        companyRepo.save(company);
    }

    public List<CompanyLeadDto> showCustomerHistory() {
        return companyRepo.findByStatus(CompanyStatus.CUSTOMER)
                .stream()
                .map(this::leadDto)
                .toList();
    }
}
