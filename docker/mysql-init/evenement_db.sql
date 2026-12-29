-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3306
-- Generation Time: Dec 27, 2026 at 01:52 PM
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
-- Database: `evenement_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `evenement`
--

DROP TABLE IF EXISTS `evenement`;
CREATE TABLE IF NOT EXISTS `evenement` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `capacite` int DEFAULT NULL,
  `date_debut` datetime(6) DEFAULT NULL,
  `date_fin` datetime(6) DEFAULT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `titre` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `type_evenement` enum('ATELIER','AUTRE','CONFERENCE','FORMATION') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `evenement`
--

INSERT INTO `evenement` (`id`, `capacite`, `date_debut`, `date_fin`, `description`, `titre`, `type_evenement`) VALUES
(1, 15, '2026-12-02 14:43:03.263000', '2026-12-05 14:43:03.264000', 'Forum', 'Forum Small Business', 'CONFERENCE'),
(2, 7000, '2026-07-10 01:00:00.000000', '2026-07-10 01:00:00.000000', 'Spectacles', 'Festival de Carthage', 'AUTRE'),
(3, 500, '2026-11-15 10:00:00.000000', '2026-11-15 19:00:00.000000', 'Ventes de livres', 'Foire du Livre Tunis', 'AUTRE'),
(5, 200, '2026-09-05 11:00:00.000000', '2026-09-05 17:00:00.000000', 'Vente du miel.', 'Fête du Miel', 'AUTRE'),
(6, 400, '2026-10-08 10:00:00.000000', '2026-10-08 18:00:00.000000', 'Présentation des projets.', 'Forum Startups', 'CONFERENCE'),
(7, 2000, '2026-05-30 19:00:00.000000', '2026-05-30 21:00:00.000000', 'Match amical entre clubs locaux.', 'Evenement E-Sports', 'AUTRE'),
(8, 20, '2026-12-20 19:00:00.000000', '2026-12-20 21:00:00.000000', 'Apprenez le Devops', 'Atelier Devops', 'FORMATION'),
(9, 2000, '2026-05-30 19:00:00.000000', '2026-05-30 21:00:00.000000', 'Match amical entre clubs locaux.', 'Tournoi de Football', 'AUTRE'),
(10, 2000, '2026-05-30 19:00:00.000000', '2026-05-30 21:00:00.000000', 'Match amical entre clubs locaux.', 'Tournoi de Football', 'AUTRE'),
(11, 2000, '2026-05-30 19:00:00.000000', '2026-05-30 21:00:00.000000', 'Match amical entre clubs locaux.', 'Tournoi de Football', 'AUTRE'),
(12, NULL, NULL, NULL, NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `participation`
--

DROP TABLE IF EXISTS `participation`;
CREATE TABLE IF NOT EXISTS `participation` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `date_inscription` datetime(6) DEFAULT NULL,
  `statut` enum('ANNULEE','CONFIRMEE','EN_ATTENTE') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `evenement_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FKefar25nam7x12tm3arjcisuk5` (`evenement_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `participation`
--

INSERT INTO `participation` (`id`, `date_inscription`, `statut`, `evenement_id`) VALUES
(1, '2026-12-04 11:12:02.649000', 'EN_ATTENTE', 1),
(2, '2026-12-26 22:52:01.539000', 'EN_ATTENTE', 3),
(3, '2026-12-26 22:58:32.994000', 'EN_ATTENTE', 7);

--
-- Constraints for dumped tables
--

--
-- Constraints for table `participation`
--
ALTER TABLE `participation`
  ADD CONSTRAINT `FKefar25nam7x12tm3arjcisuk5` FOREIGN KEY (`evenement_id`) REFERENCES `evenement` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
