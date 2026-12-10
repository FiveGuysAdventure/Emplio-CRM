package fiveguys.empliocrm.model;

import jakarta.persistence.*;

import java.util.Date;

@Entity
@Table(name = "company_checkup_date")
public class CompanyCheckupDate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    @Column(name = "checkup_date", nullable = false)
    private Date checkupDate;

    @Column(name = "status", nullable = false)
    private String status;

    public CompanyCheckupDate() {}

    public CompanyCheckupDate(Company company,
                              Date checkupDate,
                              String status) {
        this.company = company;
        this.checkupDate = checkupDate;
        this.status = status;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Company getCompany() {
        return company;
    }

    public void setCompany(Company company) {
        this.company = company;
    }

    public Date getCheckupDate() {
        return checkupDate;
    }

    public void setCheckupDate(Date checkupDate) {
        this.checkupDate = checkupDate;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
