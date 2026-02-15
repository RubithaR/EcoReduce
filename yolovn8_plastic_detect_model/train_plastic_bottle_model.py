"""
Train YOLOv8 on merged plastic bottle dataset.
Classes: water_bottle, coca, pepsi, shampoo_bottle.

Run merge_datasets.py first to create merged_data/ and data.yaml.
"""
import sys
from pathlib import Path

from ultralytics import YOLO

BASE = Path(__file__).resolve().parent
DATA_YAML = BASE / "merged_data" / "data.yaml"
DEFAULT_EPOCHS = 100
DEFAULT_IMGSZ = 640
DEFAULT_BATCH = 16
DEFAULT_MODEL = "yolov8n.pt"  # nano; use yolov8s.pt / yolov8m.pt for better accuracy


def main():
    if not DATA_YAML.exists():
        print("Merged data not found. Run: python merge_datasets.py")
        sys.exit(1)

    # Optional CLI overrides
    epochs = int(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_EPOCHS
    imgsz = int(sys.argv[2]) if len(sys.argv) > 2 else DEFAULT_IMGSZ
    batch = int(sys.argv[3]) if len(sys.argv) > 3 else DEFAULT_BATCH
    model_name = sys.argv[4] if len(sys.argv) > 4 else DEFAULT_MODEL

    print(f"Training YOLOv8 on plastic bottle dataset")
    print(f"  data: {DATA_YAML}")
    print(f"  epochs: {epochs}, imgsz: {imgsz}, batch: {batch}, base model: {model_name}")

    model = YOLO(model_name)
    results = model.train(
        data=str(DATA_YAML),
        epochs=epochs,
        imgsz=imgsz,
        batch=batch,
        project=str(BASE / "runs" / "plastic_bottle"),
        name="train",
        exist_ok=True,
        pretrained=True,
        patience=30,
        save=True,
        plots=True,
    )

    print("Training finished. Best weights: runs/plastic_bottle/train/weights/best.pt")


if __name__ == "__main__":
    main()
