#!/bin/bash
echo "🚀 Arrancando SkillSwap..."
cd /workspaces/tfg

echo "📦 Iniciando base de datos..."
docker-compose up -d
sleep 3

echo "⚡ Iniciando backend..."
fuser -k 8080/tcp 2>/dev/null
sleep 1
cd /workspaces/tfg/backend && ./mvnw spring-boot:run > /tmp/spring.log 2>&1 &

echo "🎨 Iniciando frontend..."
pkill -f "vite" 2>/dev/null
sleep 1
cd /workspaces/tfg/frontend && npm run dev -- --host > /tmp/vite.log 2>&1 &

echo "⏳ Esperando servicios (25s)..."
sleep 25

BACKEND=$(curl -s http://localhost:8080/api/users > /dev/null 2>&1 && echo "✅ Backend OK" || echo "❌ Backend ERROR - revisa /tmp/spring.log")
VITE_PORT=$(grep "Local:" /tmp/vite.log | tail -1 | grep -o ':[0-9]*' | tail -1 | tr -d ':')
FRONTEND=$(curl -s http://localhost:$VITE_PORT > /dev/null 2>&1 && echo "✅ Frontend OK (puerto $VITE_PORT)" || echo "❌ Frontend ERROR")

echo "$BACKEND"
echo "$FRONTEND"
echo ""
echo "🌐 Abre la pestaña Puertos en VS Code y pon el 8080 y $VITE_PORT como Públicos"
