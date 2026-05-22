-- Users -- 
CREATE TABLE IF NOT EXISTS `Users`(
	`id` INT PRIMARY KEY NOT NULL AUTO_INCREMENT,
	-- Mặc định luôn luôn có
	`email` VARCHAR(255) UNIQUE NOT NULL,
    `fullName` VARCHAR(255),
    `age` INT,
    `avatar` TEXT,
	`gender` VARCHAR(255),
	`address` VARCHAR(255),
	`password` VARCHAR(255) NOT NULL,

	-- Mặc định luôn luôn có
	`deletedBy` INT NOT NULL DEFAULT 0,
	`isDeleted` TINYINT(1) NOT NULL DEFAULT 0,
	`deletedAt` TIMESTAMP NULL DEFAULT NULL,
	`createdAt` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
	`updatedAt` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS `Images`(
	`id` INT PRIMARY KEY NOT NULL AUTO_INCREMENT,
	-- Mặc định luôn luôn có
	`imageName` TEXT,
    `title` TEXT,
    `url` TEXT,
    `description` TEXT,
    `userId` INT,
    FOREIGN KEY (`userId`) REFERENCES `Users`(`id`),

	-- Mặc định luôn luôn có
	`deletedBy` INT NOT NULL DEFAULT 0,
	`isDeleted` TINYINT(1) NOT NULL DEFAULT 0,
	`deletedAt` TIMESTAMP NULL DEFAULT NULL,
	`createdAt` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
	`updatedAt` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS `Comments`(
	`id` INT PRIMARY KEY NOT NULL AUTO_INCREMENT,
	-- Mặc định luôn luôn có
    `userId` INT,
    `imageId` INT,
    `content` TEXT,
    FOREIGN KEY (`userId`) REFERENCES `Users`(`id`),
    FOREIGN KEY (`imageId`) REFERENCES `Images`(`id`),

	-- Mặc định luôn luôn có
	`deletedBy` INT NOT NULL DEFAULT 0,
	`isDeleted` TINYINT(1) NOT NULL DEFAULT 0,
	`deletedAt` TIMESTAMP NULL DEFAULT NULL,
	`createdAt` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
	`updatedAt` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS `Follows`(
	`id` INT PRIMARY KEY NOT NULL AUTO_INCREMENT,
	-- Mặc định luôn luôn có
    `followerId` INT,
    `followingId` INT,
    FOREIGN KEY (`followerId`) REFERENCES `Users`(`id`),
    FOREIGN KEY (`followingId`) REFERENCES `Users`(`id`),

	-- Mặc định luôn luôn có
	`deletedBy` INT NOT NULL DEFAULT 0,
	`isDeleted` TINYINT(1) NOT NULL DEFAULT 0,
	`deletedAt` TIMESTAMP NULL DEFAULT NULL,
	`createdAt` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
	`updatedAt` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS `SavedImages`(
	`id` INT PRIMARY KEY NOT NULL AUTO_INCREMENT,
	-- Mặc định luôn luôn có
    `userId` INT,
    `imageId` INT,
    FOREIGN KEY (`userId`) REFERENCES `Users`(`id`),
    FOREIGN KEY (`imageId`) REFERENCES `Images`(`id`),

	-- Mặc định luôn luôn có
	`deletedBy` INT NOT NULL DEFAULT 0,
	`isDeleted` TINYINT(1) NOT NULL DEFAULT 0,
	`deletedAt` TIMESTAMP NULL DEFAULT NULL,
	`createdAt` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
	`updatedAt` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);