-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3306
-- Generation Time: Dec 27, 2026 at 01:53 PM
-- Server version: 8.4.7
-- PHP Version: 8.1.33

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `db_prestation_v1`
--

-- --------------------------------------------------------

--
-- Table structure for table `devis`
--

DROP TABLE IF EXISTS `devis`;
CREATE TABLE IF NOT EXISTS `devis` (
  `id_devis` bigint NOT NULL AUTO_INCREMENT,
  `condition_devis` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `date_creation` date DEFAULT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `duree_estimee` date DEFAULT NULL,
  `prix_propose` double DEFAULT NULL,
  `statut` enum('ACCEPTE','ANNULE','EN_ATTENTE','REFUSE') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `id_service_prestation` bigint DEFAULT NULL,
  `client_nom` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `client_telephone` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `client_username` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id_devis`),
  KEY `FKsypy9o764rewmuu0rj8k8cerj` (`id_service_prestation`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `service_prestation`
--

DROP TABLE IF EXISTS `service_prestation`;
CREATE TABLE IF NOT EXISTS `service_prestation` (
  `id_service_prestation` bigint NOT NULL AUTO_INCREMENT,
  `categorie` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `duree` double DEFAULT NULL,
  `nom` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `prix` double DEFAULT NULL,
  `prestataire_nom` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `prestataire_telephone` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `prestataire_username` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id_service_prestation`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `service_prestation`
--

INSERT INTO `service_prestation` (`id_service_prestation`, `categorie`, `description`, `duree`, `nom`, `prix`, `prestataire_nom`, `prestataire_telephone`, `prestataire_username`) VALUES
(1, 'Électricité', 'Entretien complet + recharge gaz', 2.5, 'Réparation Climatiseur Pro', 140, 'Salem', '55900000', NULL),
(3, 'Education', 'Apprendre le math', 1, 'Cours Math', 50, 'Haroun', '21911666', NULL),
(4, 'Maison', 'Plombier disponible', 1, 'Plomberie', 40, 'Mohammed', '58122912', NULL),
(5, 'Maison', 'Peinture pour votre maison', 3, 'Peintre', 90, NULL, NULL, NULL),
(6, 'Artisanat', 'Dessin', 2, 'Illustration', 30, NULL, NULL, NULL),
(8, 'Électricité', 'Entretien complet + recharge gaz', 2.5, 'Réparation Climatiseur Pro', 140, NULL, NULL, NULL),
(10, 'Services', 'AA', 2, 'Logo Designn', 40, 'Yassine', '81999111', '6766fa91-4b33-4a1f-8e1c-db9abf962b2e'),
(11, 'Informatique', 'Réparation rapide', 1, 'Réparation PC', 20, 'Ala', '71882100', '6766fa91-4b33-4a1f-8e1c-db9abf962b2e');

--
-- Constraints for dumped tables
--

--
-- Constraints for table `devis`
--
ALTER TABLE `devis`
  ADD CONSTRAINT `FKsypy9o764rewmuu0rj8k8cerj` FOREIGN KEY (`id_service_prestation`) REFERENCES `service_prestation` (`id_service_prestation`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
