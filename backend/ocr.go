package main

import (
	"bytes"
	"context"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"os"

	"github.com/invopop/jsonschema"

	"github.com/openai/openai-go/v3"
	"github.com/openai/openai-go/v3/option"
)

type Receipt struct {
    Valid bool `json:"valid" jsconschema_descriptoin:"Set this to false, if you are sure this should not be a receipt. For example if the user sends a random photo (maybe wrong selection) than this falg should be set to false, so the system can notify the user about the failure."`
    Store string `json:"store" jsonschema_description:"The name of the business or store the receipt is from. Corrected if it is not properly spelled or capitalized."`
    Address string `json:"address" jsonschema_description:"The address of the store if there is one on the receipt. If there is none than this is an empty string."`
    Total int `json:"total" jsonschema_description:"The grand total of the receipt without commas or currency symbols. If unsure, this is 0 and should not be calculated."`
    Currency string `json:"currency" jsonschema_description:"The name of the currency used (in lower case like 'euro' or 'dollar'). If you can't see or approximate the currency, then it is an empty string. You can see the currency based on the price format (maybe there is a currency sign like €) used, or you can approximate the currency using location, for example if it is a german receipt (german address) then it is euro."`
    Items []ReceiptItem `json:"items" jsonschema_description:"A list of items listed on the receipt."`
}

// ReceiptItem represents a single line item on the receipt.
type ReceiptItem struct {
    ItemName string `json:"item_name" jsonschema_description:"The name of the item as listed on the receipt. If unsure, this is an empty string."`
    ItemAmount int `json:"item_amount" jsonschema_description:"The exact quantity of the item as shown on the receipt. Do not calculate or alter it. If unsure, set to 1."`
    ItemPrice float64 `json:"item_price" jsonschema_description:"The exact total price for this item line as shown on the receipt. Do not calculate or alter it. If unsure, set to 0."`
}

func ValidateReceiptJson(jsonResponse []byte) error {
    // extract into a well-typed struct
    var receipt Receipt

    err := json.Unmarshal(jsonResponse, &receipt)
    if err != nil {
	return err
    }

    _, err = json.Marshal(receipt)
    if err != nil {
	return err
    }

    return nil
}


func GenerateSchema[T any]() *jsonschema.Schema {
    reflector := jsonschema.Reflector{
	AllowAdditionalProperties: false,
	DoNotReference:            true,
    }
    var v T
    return reflector.Reflect(&v)
}

// Generate the JSON schema at initialization time
var ReceiptResponseSchema = GenerateSchema[Receipt]()

const SystemInstruction = `
You are a receipt tracker.
Extract data from this receipt.
Your goal is to provide the user with the information in the receipt in JSON format.
Return only JSON, without any additional text or Markdown formatting.
Return the data as a JSON object according to the JSON schema that you got.
You need to be precise, so the JSON is valid for the json schema.
Don't calculate any values, your goal is the only output the exact information stated on the receipt.
If you are unsure about any values, set them to their default values according to the json schema.
Be exact and really precise, you really don't want to create false or misleading information, since this would cause great trouble for the user.
`

func GenerateImageUrlFromFile(imageMimeType string, image []byte) string {
    var buf bytes.Buffer
    encoder := base64.NewEncoder(base64.StdEncoding, &buf);

    encoder.Write(image)

    imageBase64Url := fmt.Sprintf("data:%v;base64,%v", imageMimeType, buf.String())

    fmt.Printf("imageUrl = %v\n", imageBase64Url)

    return imageBase64Url
}

func ParseReceipt(imageUrl string) (string, error) {
    client := openai.NewClient(
	option.WithAPIKey(os.Getenv("OPENAI_API_KEY")),
    )

    schemaParam := openai.ResponseFormatJSONSchemaJSONSchemaParam{
	Name:        "receipt",
	Description: openai.String("Information about a receipt"),
	Schema:      ReceiptResponseSchema,
	Strict:      openai.Bool(true),
    }

    imagePart := openai.UserMessage([]openai.ChatCompletionContentPartUnionParam {
	{
	    OfImageURL: &openai.ChatCompletionContentPartImageParam{
		ImageURL: openai.ChatCompletionContentPartImageImageURLParam{
		    URL: imageUrl,
		    Detail: "auto",
		},
		Type: "image_url",
	    },
	},
    })

    chat, err := client.Chat.Completions.New(
	context.TODO(),
	openai.ChatCompletionNewParams{
	    Messages: []openai.ChatCompletionMessageParamUnion {
		openai.SystemMessage(SystemInstruction),
		openai.UserMessage("Hello, can you please analyze this receipt for me?"),
		imagePart,
	    },
	    ResponseFormat: openai.ChatCompletionNewParamsResponseFormatUnion{
		OfJSONSchema: &openai.ResponseFormatJSONSchemaParam{
		    JSONSchema: schemaParam,
		},
	    },
	    // only certain models can perform structured outputs
	    // Model: openai.ChatModelGPT4o2024_08_06,
	    Model: openai.ChatModelGPT5ChatLatest,
	},
    )

    if err != nil {
	return "", err
    }

    fmt.Printf("response = %#v\n", chat.RawJSON());

    if len(chat.Choices) <= 0 {
	return "", fmt.Errorf("Model could not analyze the receipt");
    }

    jsonResp := chat.Choices[0].Message.Content;

    err = ValidateReceiptJson([]byte(jsonResp))
    if err != nil {
	fmt.Printf("error: %v\n", err)
	return "", fmt.Errorf("failed to parse model response")
    }

    return string(jsonResp), nil
}
