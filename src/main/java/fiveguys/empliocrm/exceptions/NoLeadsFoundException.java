package fiveguys.empliocrm.exceptions;

public class NoLeadsFoundException extends RuntimeException {
    public NoLeadsFoundException(String message) {
            super(message);
    }
}
