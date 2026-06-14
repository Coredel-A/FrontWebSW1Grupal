# 1. Usar una imagen oficial de Node.js
FROM node:20-alpine

# 2. Directorio de trabajo
WORKDIR /app

# 3. Copiar archivos de configuración de paquetes
COPY package*.json ./

# 4. Instalar las dependencias de Node
RUN npm install

# 5. Copiar el resto del código del frontend
COPY . .

# 6. Exponer el puerto por defecto de Vite/React
EXPOSE 5173

# 7. Comando para lanzar el servidor de desarrollo adaptado para Docker
CMD ["npm", "run", "dev", "--", "--host"]