package fiveguys.empliocrm.dto;

import java.util.Date;

public record NoteDto(
        Long id,
        String note,
        Date createdDate
) {
}