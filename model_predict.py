from transformers import AutoTokenizer, AutoModelForSequenceClassification
import torch

# Load fine-tuned model
MODEL_NAME = "distilbert-base-uncased"
tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)
model = AutoModelForSequenceClassification.from_pretrained(MODEL_NAME)

# Example categories
id2label = {
    0: "Groceries",
    1: "Dining",
    2: "Bills",
    3: "Travel",
    4: "Entertainment"
}

def predict_category(transaction_text):
    # Convert text to tokens
    inputs = tokenizer(transaction_text, return_tensors="pt", padding=True, truncation=True)

    # Model inference
    with torch.no_grad():
        outputs = model(**inputs)
        logits = outputs.logits
        predicted_class = torch.argmax(logits, dim=1).item()

    return id2label[predicted_class]


# Test
sample = "PAYTM-UPI-ZOMATO ORDER"
print("Predicted:", predict_category(sample))