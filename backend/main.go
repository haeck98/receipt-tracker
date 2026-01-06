package main

import (
	"fmt"
	"io"
	"net/http"
	"os"

	"github.com/joho/godotenv"
)

func main() {
    err := StartServer()
    if err != nil {
	fmt.Printf("%v\n", err)
	return
    }
}

func StartServer() error {
    err := godotenv.Load()
    if err != nil {
	return err
    }

    mux := http.NewServeMux()

    mux.HandleFunc("POST /api/analyze/receipt", func(w http.ResponseWriter, r *http.Request) {
	fmt.Printf("New request\n")
	contentType := r.Header.Get("content-type")

	body, err := io.ReadAll(r.Body)
	if err != nil {
	    fmt.Printf("error while reading body: %v\n", err)
	    http.Error(w, "could not read body", 500)
	    return
	}

	if len(body) <= 0 {
	    http.Error(w, "you did not send an image", 400)
	    return
	}

	var imageUrl string

	if len(contentType) > 6 && contentType[:6] == "image/" {
	    imageUrl = GenerateImageUrlFromFile(contentType, body)
	} else if contentType == "application/x-www-form-urlencoded" {
	    imageUrl = string(body)
	} else {
	    http.Error(w, "content type not supported", 400)
	}

	receipt, err := ParseReceipt(imageUrl)
	if err != nil {
	    fmt.Printf("error: %v\n", err);
	    http.Error(w, "failed to analyze receipt", 500)
	    return
	}

	w.Header().Add("content-type", "application/json")
	w.Write([]byte(receipt))
    })

    ip := os.Getenv("SERVER_ADDRESS")
    port := os.Getenv("SERVER_PORT")
    addr := fmt.Sprintf("%v:%v", ip, port)

    fmt.Printf("Listening on %v\n", addr)

    err = http.ListenAndServe(
	addr,
	mux,
    )
    fmt.Println("Server closed.")

    if err != nil {
	return err
    }

    return nil
}
