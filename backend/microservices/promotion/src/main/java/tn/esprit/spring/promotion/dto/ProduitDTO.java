package tn.esprit.spring.promotion.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.experimental.FieldDefaults;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class ProduitDTO {

    Long id;

    @NotBlank(message = "Le nom est requis.")
    @Size(max = 30)
    String nom;

    @Size(max = 200)
    String description;

    @NotNull(message = "Le prix est requis.")
    @PositiveOrZero(message = "Le prix doit être positif ou nul.")
    Double prix;

    @NotNull(message = "Le stock est requis.")
    @Min(value = 0, message = "Le stock ne peut pas être négatif.")
    Integer stock;

    @NotBlank(message = "La catégorie est requise.")
    @Size(max = 30)
    String categorie;
}