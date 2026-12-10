package fiveguys.empliocrm.exception;

public class CompanyNotFoundException extends RuntimeException {

    public CompanyNotFoundException(String cvr) {
        super("Intet selskab fundet med CVR: " + cvr);
    }

}
