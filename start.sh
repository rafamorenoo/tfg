#!/bin/bash
echo "Arrancando SkillSwap..."
cd /workspaces/tfg
docker-compose up -d
sleep 3
cd /workspaces/tfg/backend && ./mvnw spring-boot:run > /tmp/spring.log 2>&1 &
cd /workspaces/tfg/frontend && npm run dev -- --host > /tmp/vite.log 2>&1 &
echo "Esperando que arranquen los servicios..."
sleep 20
echo "Backend: http://localhost:8080"
echo "Frontend: http://localhost:5173"
echo "Listo!"
