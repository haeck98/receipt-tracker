FROM golang
WORKDIR /app
COPY . .

RUN go mod download
RUN go build -o /app/godocker

EXPOSE 8080
 
ENTRYPOINT ./godocker
CMD [ ]

