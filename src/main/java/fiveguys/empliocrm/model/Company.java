package fiveguys.empliocrm.model;

import jakarta.persistence.*;

@Entity
@Table(name="company")
public class Company {

    @Id
    @Column(name = "cvr", unique = true)
    private String cvr;

    @Column(name = "company_name")
    private String companyName;

    @Column(name = "employee_count")
    private Integer employeeCount;

    @Column(name = "contact_phone")
    private String contactPhone;

    @Column(name = "advertising_protected")
    private Boolean advertisingProtected;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)

   //Add ENUM to Constructor
    private CompanyStatus status = CompanyStatus.LEADLIST;

    public Company() {}

    public Company(
            String cvr,
            String companyName,
            int employeeCount,
            String contactPhone,
            Boolean advertisingProtected
    ) {
        this.cvr = cvr;
        this.companyName = companyName;
        this.employeeCount = employeeCount;
        this.contactPhone = contactPhone;
        this.advertisingProtected = advertisingProtected;
    }
    public String getCvr() {
        return cvr;
    }

    public void setCvr(String cvr) {
        this.cvr = cvr;
    }

    public String getCompanyName() {
        return companyName;
    }

    public void setCompanyName(String companyName) {
        this.companyName = companyName;
    }

    public Integer getEmployeeCount() {
        return employeeCount;
    }

    public void setEmployeeCount(Integer employeeCount) {
        this.employeeCount = employeeCount;
    }

    public String getContactPhone() {
        return contactPhone;
    }

    public void setContactPhone(String contactPhone) {
        this.contactPhone = contactPhone;
    }

    public Boolean getAdvertisingProtected() {
        return advertisingProtected;
    }

    public void setAdvertisingProtected(Boolean advertisingProtected) {
        this.advertisingProtected = advertisingProtected;
    }
    public CompanyStatus getStatus() {
        return status;
    }

    public void setStatus(CompanyStatus status) {
        this.status = status;
    }
}
