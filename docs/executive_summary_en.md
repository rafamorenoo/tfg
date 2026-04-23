# SkillSwap — Executive Summary

## Project Overview

SkillSwap is a skill-exchange platform that connects people who want to teach
and learn from each other. The core feature is an AI-powered matching engine
that calculates compatibility scores between users based on their offered skills,
wanted skills, and location.

## Technical Architecture

The system follows a three-tier architecture:

- **Backend**: Java 21 with Spring Boot 3.5, REST API, JWT authentication,
  BCrypt password hashing, JPA/Hibernate ORM with PostgreSQL 16.
- **Frontend**: React 18 with Vite, React Router, Axios, real-time chat
  via WebSocket (STOMP protocol).
- **Mobile**: Flutter 3.41 cross-platform app consuming the same REST API.
- **DevOps**: Docker Compose, GitHub Codespaces, GitHub Actions CI/CD.

## Key Features

- User registration and login with JWT token authentication
- AI matching engine with compatibility scoring algorithm
- Real-time chat between matched users using WebSockets
- Skill management (offered and wanted skills per user)
- Cross-platform mobile application (Flutter)

## IT Glossary

| Term | Definition |
|------|------------|
| JWT | JSON Web Token — stateless authentication standard |
| ORM | Object-Relational Mapping — database abstraction layer |
| REST | Representational State Transfer — API architectural style |
| WebSocket | Full-duplex communication protocol over TCP |
| CI/CD | Continuous Integration / Continuous Deployment |
| BCrypt | Adaptive password hashing function |
| STOMP | Simple Text Oriented Messaging Protocol |
| JPA | Jakarta Persistence API — Java ORM specification |
| Docker | Container platform for application deployment |
| Flutter | Google's cross-platform mobile UI framework |
