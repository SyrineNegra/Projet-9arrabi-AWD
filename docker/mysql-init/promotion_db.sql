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
-- Database: `promotion_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `code_promo`
--

DROP TABLE IF EXISTS `code_promo`;
CREATE TABLE IF NOT EXISTS `code_promo` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `code` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `date_expiration` date DEFAULT NULL,
  `quota` int DEFAULT NULL,
  `status` enum('ACTIF','EPUISE','EXPIRE','REVOQUE') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `promotion_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKbmng38vms1rx6buf8hqclyg6w` (`code`),
  KEY `FKdflhco8dw09ls9lnuw5a1u6ej` (`promotion_id`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `code_promo`
--

INSERT INTO `code_promo` (`id`, `code`, `date_expiration`, `quota`, `status`, `promotion_id`) VALUES
(1, 'aKAxjAisA', '2026-12-30', 19, 'ACTIF', 1),
(2, 'RAMADAN26', '2026-03-20', 200, 'ACTIF', 1),
(3, 'RksAidLAj', '2026-10-10', 20, 'ACTIF', 4),
(4, 'ETE26', '2026-08-31', 300, 'EXPIRE', 3),
(5, 'SUMMERTUNIS', '2026-08-28', 10, 'EXPIRE', 3),
(6, 'xkAidqAlsQ', '2026-08-20', 10, 'REVOQUE', 6),
(8, 'PROMO-5EBBB0', '2026-12-31', 20, 'ACTIF', 10),
(9, 'PROMO-7B71D2', '2027-01-05', 20, 'ACTIF', 7),
(10, 'PROMO-8ED823', '2027-01-10', 20, 'ACTIF', 11);

-- --------------------------------------------------------

--
-- Table structure for table `promotion`
--

DROP TABLE IF EXISTS `promotion`;
CREATE TABLE IF NOT EXISTS `promotion` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `date_debut` date DEFAULT NULL,
  `date_fin` date DEFAULT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `statut` enum('ACTIVE','EXPIREE','INACTIVE') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `titre` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `type_reduction` enum('MONTANT_FIXE','POURCENTAGE') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `valeur` double DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `promotion`
--

INSERT INTO `promotion` (`id`, `date_debut`, `date_fin`, `description`, `statut`, `titre`, `type_reduction`, `valeur`) VALUES
(1, '2026-03-01', '2026-03-31', 'Remise spéciale', 'ACTIVE', 'Ramadan Karim', 'POURCENTAGE', 20),
(2, '2026-04-18', '2026-04-22', 'Célébration de l\'Aïd El Fitr.', 'ACTIVE', 'Joyeux Aïd', 'POURCENTAGE', 15),
(3, '2026-07-01', '2026-07-15', 'Soldes d\'été', 'ACTIVE', 'Soldes d\'Été', 'POURCENTAGE', 30),
(4, '2026-08-15', '2026-09-15', 'Offres spéciales pour la rentrée scolaire', 'ACTIVE', 'Rentrée Scolaire', 'POURCENTAGE', 15),
(5, '2026-10-15', '2026-10-15', 'Fête de Tunisie', 'ACTIVE', 'Fête de la République', 'POURCENTAGE', 10),
(6, '2026-11-01', '2026-11-07', 'White Friday', 'ACTIVE', 'White Friday', 'POURCENTAGE', 40),
(7, '2026-12-26', '2027-01-05', 'Soldes de fin d\'année', 'ACTIVE', 'Soldes Fin d\'Année', 'POURCENTAGE', 50),
(8, '2026-06-10', '2026-06-20', 'Fête des Mères', 'ACTIVE', 'Fête des Mères', 'POURCENTAGE', 15),
(9, '2026-09-01', '2026-09-30', 'Promo speciale', 'ACTIVE', 'Rentrée Automne', 'POURCENTAGE', 10),
(10, '2026-12-01', '2026-12-31', 'Remise de 20% sur le catalogue', 'ACTIVE', 'Soldes Hiver 2026', 'POURCENTAGE', 20),
(11, '2026-12-20', '2027-01-10', '', 'ACTIVE', 'Promo Fin d\'année 2026', 'POURCENTAGE', 20);

--
-- Constraints for dumped tables
--

--
-- Constraints for table `code_promo`
--
ALTER TABLE `code_promo`
  ADD CONSTRAINT `FKdflhco8dw09ls9lnuw5a1u6ej` FOREIGN KEY (`promotion_id`) REFERENCES `promotion` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
