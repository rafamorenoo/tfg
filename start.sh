#!/bin/bash
echo "Arrancando SkillSwap..."
cd /workspaces/tfg
docker-compose up -d
sleep 3
fuser -k 8080/tcp 2>/dev/null
sleep 1
cd /workspaces/tfg/backend && ./mvnw spring-boot:run > /tmp/spring.log 2>&1 &
cd /workspaces/tfg/frontend && npm run dev -- --host > /tmp/vite.log 2>&1 &
echo "Esperando servicios..."
sleep 20
curl -s http://localhost:8080/api/users > /dev/null && echo "✅ Backend OK" || echo "❌ Backend ERROR"
curl -s http://localhost:5173 > /dev/null && echo "✅ Frontend OK" || echo "❌ Frontend ERROR"
echo "Listo! Abre el navegador en el puerto 5173"
