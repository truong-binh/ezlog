docker build -t logisticclient:1.0 .
docker run -d -p 3000:80 logisticclient:1.0
