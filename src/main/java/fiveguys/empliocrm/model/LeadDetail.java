package fiveguys.empliocrm.model;


import jakarta.persistence.*;

import java.util.Date;

@Entity
@Table(name = "active_lead")
public class LeadDetail {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne
    @JoinColumn(name = "company_id")
    private Company company;

    @Column(name = "date_added")
    private Date dateAdded;

    public LeadDetail() {}

    public LeadDetail(Company company,
                      Date dateAdded) {
        this.company = company;
        this.dateAdded = dateAdded;
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public Company getCompany() {
        return company;
    }

    public void setCompany(Company company) {
        this.company = company;
    }

    public Date getDateAdded() {
        return dateAdded;
    }

    public void setDateAdded(Date dateAdded) {
        this.dateAdded = dateAdded;
    }
}
