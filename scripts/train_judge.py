import os
import json
import torch
from datasets import Dataset
from transformers import (
    AutoTokenizer, 
    AutoModelForSequenceClassification, 
    TrainingArguments, 
    Trainer
)
from sklearn.metrics import accuracy_score, precision_recall_fscore_support

# Configuration
MODEL_NAME = "distilbert-base-uncased"  # Fast and cheap, as requested
OUTPUT_DIR = "./hallucination-judge-model"
NUM_EPOCHS = 3
BATCH_SIZE = 16

def compute_metrics(pred):
    labels = pred.label_ids
    preds = pred.predictions.argmax(-1)
    precision, recall, f1, _ = precision_recall_fscore_support(labels, preds, average='binary')
    acc = accuracy_score(labels, preds)
    return {
        'accuracy': acc,
        'f1': f1,
        'precision': precision,
        'recall': recall
    }

def main():
    print(f"Loading tokenizer for {MODEL_NAME}...")
    tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)

    # Example Dataset Structure
    # In a real scenario, load this from a JSON/CSV file
    # Label 0: Factual (Consistent), Label 1: Hallucination (Inconsistent)
    print("Preparing dataset...")
    data = [
        {"text": "Context: The sky is blue. Claim: The sky is green.", "label": 1},
        {"text": "Context: Python is a programming language. Claim: Python is used for coding.", "label": 0},
        {"text": "Context: The capital of France is Paris. Claim: Paris is in France.", "label": 0},
        {"text": "Context: Dogs are mammals. Claim: Dogs lay eggs.", "label": 1},
        # Add thousands more examples here...
    ]
    
    # Create Dataset object
    dataset = Dataset.from_list(data)
    
    # Split into train/test
    dataset = dataset.train_test_split(test_size=0.2)
    
    def tokenize_function(examples):
        return tokenizer(examples["text"], padding="max_length", truncation=True)

    tokenized_datasets = dataset.map(tokenize_function, batched=True)

    print(f"Initializing model {MODEL_NAME}...")
    model = AutoModelForSequenceClassification.from_pretrained(MODEL_NAME, num_labels=2)

    training_args = TrainingArguments(
        output_dir=OUTPUT_DIR,
        evaluation_strategy="epoch",
        learning_rate=2e-5,
        per_device_train_batch_size=BATCH_SIZE,
        per_device_eval_batch_size=BATCH_SIZE,
        num_train_epochs=NUM_EPOCHS,
        weight_decay=0.01,
        save_strategy="epoch",
        load_best_model_at_end=True,
    )

    trainer = Trainer(
        model=model,
        args=training_args,
        train_dataset=tokenized_datasets["train"],
        eval_dataset=tokenized_datasets["test"],
        compute_metrics=compute_metrics,
    )

    print("Starting training...")
    trainer.train()

    print(f"Saving model to {OUTPUT_DIR}...")
    model.save_pretrained(OUTPUT_DIR)
    tokenizer.save_pretrained(OUTPUT_DIR)
    
    # Export to ONNX for use in the web app
    print("To use this in the web app, export to ONNX:")
    print(f"python -m transformers.onnx --model={OUTPUT_DIR} onnx/")

if __name__ == "__main__":
    main()
