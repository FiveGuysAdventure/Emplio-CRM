package fiveguys.empliocrm.dto;

import java.time.LocalDateTime;

public record NoteDto(
        Long id,
        String note,
        LocalDateTime createdDate) {
}
