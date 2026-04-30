-- CreateEnum
CREATE TYPE "ThemeMode" AS ENUM ('light', 'dark');

-- CreateEnum
CREATE TYPE "ThemePalette" AS ENUM ('invincible', 'omniman', 'viltrumite', 'oliver');

-- AlterTable
ALTER TABLE "Profile" ADD COLUMN "themeMode" "ThemeMode" NOT NULL DEFAULT 'light',
ADD COLUMN "themePalette" "ThemePalette" NOT NULL DEFAULT 'invincible';
