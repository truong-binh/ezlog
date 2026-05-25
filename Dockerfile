FROM node:20-alpine AS build-stage

WORKDIR /app

COPY package*.json ./

RUN npm i --legacy-peer-deps

COPY . ./

RUN npm run build

# Sử dụng Nginx để chạy web tĩnh
FROM nginx:1.13.12-alpine
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

COPY --from=build-stage /app/build/ /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]