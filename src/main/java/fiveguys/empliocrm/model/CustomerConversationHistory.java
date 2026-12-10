package fiveguys.empliocrm.model;


import jakarta.persistence.*;

import java.util.Date;

@Entity
@Table(name= "customer_conversation_history")
public class CustomerConversationHistory {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Integer id;

    @ManyToOne
    @JoinColumn(name = "company_id")
    private Company company;

    @Column(name = "conversation")
    private String conversation;

    @Column(name = "conversation_date")
    private Date conversationDate;

    public CustomerConversationHistory() {}

    public CustomerConversationHistory(Company company,
                                       String conversation,
                                       Date conversationDate) {
        this.company = company;
        this.conversation = conversation;
        this.conversationDate = conversationDate;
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

    public String getConversation() {
        return conversation;
    }

    public void setConversation(String conversation) {
        this.conversation = conversation;
    }

    public Date getConversationDate() {
        return conversationDate;
    }

    public void setConversationDate(Date conversationDate) {
        this.conversationDate = conversationDate;
    }
}
