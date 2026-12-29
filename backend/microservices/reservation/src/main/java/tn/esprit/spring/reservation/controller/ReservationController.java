package tn.esprit.spring.reservation.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import tn.esprit.spring.reservation.dto.ReservationRequestDto;
import tn.esprit.spring.reservation.dto.ReservationResponseDto;
import tn.esprit.spring.reservation.dto.ServicePrestationDto;
import tn.esprit.spring.reservation.service.IReservationService;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ReservationController {

    private final IReservationService reservationService;

    /**
     * GET /api/prestations — Récupère tous les services depuis le microservice prestation (OpenFeign)
     */
    @GetMapping("/prestations")
    public ResponseEntity<List<ServicePrestationDto>> getAllServices() {
        return ResponseEntity.ok(reservationService.getAllServices());
    }

    /**
     * GET /api/prestations/{id} — Récupère un service par ID depuis le microservice prestation (OpenFeign)
     */
    @GetMapping("/prestations/{id}")
    public ResponseEntity<ServicePrestationDto> getServiceById(@PathVariable("id") Long id) {
        return ResponseEntity.ok(reservationService.getServiceById(id));
    }

    /**
     * GET /reservation/api/reservations
     */
    @GetMapping("/reservations")
    public ResponseEntity<List<ReservationResponseDto>> getAllReservations() {
        List<ReservationResponseDto> reservations = reservationService.getAllReservations();
        if (reservations.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
        return ResponseEntity.ok(reservations);
    }

    /**
     * GET /reservation/api/services/{id}/reservations
     */
    @GetMapping("/services/{id}/reservations")
    public ResponseEntity<List<ReservationResponseDto>> getReservationsByService(@PathVariable("id") Long id) {
        List<ReservationResponseDto> reservations = reservationService.getReservationsByService(id);
        if (reservations.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
        return ResponseEntity.ok(reservations);
    }

    /**
     * GET /reservation/api/services/{id}/reservations/{reservationId}
     */
    @GetMapping("/services/{id}/reservations/{reservationId}")
    public ResponseEntity<ReservationResponseDto> getReservationById(
            @PathVariable("id") Long id,
            @PathVariable("reservationId") Long reservationId) {
        ReservationResponseDto reservation = reservationService.getReservationByIdAndService(id, reservationId);
        return ResponseEntity.ok(reservation);
    }

    /**
     * POST /reservation/api/services/{id}/reservations
     */
    @PostMapping("/services/{id}/reservations")
    public ResponseEntity<ReservationResponseDto> createReservation(
            @PathVariable("id") Long id,
            @Valid @RequestBody ReservationRequestDto request) {
        ReservationResponseDto created = reservationService.createReservation(id, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    /**
     * PUT /reservation/api/services/{id}/reservations
     */
    @PutMapping("/services/{id}/reservations")
    public ResponseEntity<ReservationResponseDto> updateReservation(
            @PathVariable("id") Long id,
            @RequestParam(value = "reservationId", required = false) Long reservationIdParam,
            @Valid @RequestBody ReservationRequestDto request) {
        Long targetId = reservationIdParam != null ? reservationIdParam : request.getId();
        ReservationResponseDto updated = reservationService.updateReservation(id, targetId, request);
        return ResponseEntity.ok(updated);
    }

    /**
     * PUT /reservation/api/services/{id}/reservations/{reservationId}
     */
    @PutMapping("/services/{id}/reservations/{reservationId}")
    public ResponseEntity<ReservationResponseDto> updateReservationWithPathId(
            @PathVariable("id") Long id,
            @PathVariable("reservationId") Long reservationId,
            @Valid @RequestBody ReservationRequestDto request) {
        ReservationResponseDto updated = reservationService.updateReservation(id, reservationId, request);
        return ResponseEntity.ok(updated);
    }

    /**
     * DELETE /reservation/api/services/{id}/reservations/supprimer
     */
    @DeleteMapping("/services/{id}/reservations/supprimer")
    public ResponseEntity<Void> deleteReservation(
            @PathVariable("id") Long id,
            @RequestParam(value = "reservationId", required = false) Long reservationIdParam,
            @RequestBody(required = false) ReservationRequestDto body) {
        Long targetId = reservationIdParam != null ? reservationIdParam : (body != null ? body.getId() : null);
        reservationService.deleteReservation(id, targetId);
        return ResponseEntity.noContent().build();
    }

    /**
     * DELETE /reservation/api/services/{id}/reservations/supprimer/{reservationId}
     */
    @DeleteMapping("/services/{id}/reservations/supprimer/{reservationId}")
    public ResponseEntity<Void> deleteReservationWithPath(
            @PathVariable("id") Long id,
            @PathVariable("reservationId") Long reservationId) {
        reservationService.deleteReservation(id, reservationId);
        return ResponseEntity.noContent().build();
    }

    /**
     * PATCH /reservation/api/services/{id}/reservations/{reservationId}/confirmer
     */
    @PatchMapping("/services/{id}/reservations/{reservationId}/confirmer")
    public ResponseEntity<ReservationResponseDto> confirmerReservation(
            @PathVariable("id") Long id,
            @PathVariable("reservationId") Long reservationId) {
        ReservationResponseDto confirmed = reservationService.confirmerReservation(id, reservationId);
        return ResponseEntity.ok(confirmed);
    }

    /**
     * PATCH /reservation/api/services/{id}/reservations/{reservationId}/annuler
     */
    @PatchMapping("/services/{id}/reservations/{reservationId}/annuler")
    public ResponseEntity<ReservationResponseDto> annulerReservation(
            @PathVariable("id") Long id,
            @PathVariable("reservationId") Long reservationId) {
        ReservationResponseDto cancelled = reservationService.annulerReservation(id, reservationId);
        return ResponseEntity.ok(cancelled);
    }
}