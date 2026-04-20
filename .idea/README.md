# VideoHost - Видеохостинг на Spring Boot

## 📋 Описание проекта
VideoHost - это веб-приложение для размещения и просмотра видео, созданное по образу YouTube.

## 🛠 Технологии
- **Backend:** Java ms-21, Spring Boot 3.1.5, Spring Security, Spring Data JPA
- **Frontend:** HTML5, CSS3, JavaScript, jQuery, Bootstrap 5, Thymeleaf
- **База данных:** PostgreSQL
- **Сборка:** Maven

## 📁 Структура проекта
video-hosting/

├── src/main/java/com/videohosting/

│ ├── config/ # Конфигурации (Security, Web, DB)

│ ├── controller/ # Контроллеры

│ ├── service/ # Бизнес-логика

│ ├── repository/ # Репозитории JPA

│ └── model/ # JPA сущности

├── src/main/resources/

│ ├── templates/ # Thymeleaf шаблоны

│ ├── static/ # CSS, JS, изображения

│ └── application.properties

└── pom.xml


## 🚀 Быстрый старт

### Предварительные требования
- Java ms-21
- Maven 3.6+
- PostgreSQL (опционально, есть мок-режим)

### Запуск в режиме разработки (с мок-данными)
```bash
# Клонировать репозиторий
git clone https://github.com/your-username/video-hosting.git
cd video-hosting

# Запустить с мок-данными (без БД)
mvn spring-boot:run
Открыть в браузере: http://localhost:8080

Запуск с реальной БД
bash
# Настроить PostgreSQL в application.properties
# Установить app.use-mock-data=false

mvn spring-boot:run
📄 Страницы приложения
/auth - Вход и регистрация

/main - Главная страница с видео

/video/{id} - Просмотр видео

/channel - Канал пользователя

/upload - Загрузка видео

