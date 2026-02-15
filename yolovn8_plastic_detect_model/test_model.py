"""
Test the trained plastic bottle model (best.pt) on sample images.
Usage: python test_model.py [image1.jpg image2.jpg ...]
Default images: coca.jpg, sampoo.jpg (in this folder)
"""
import sys
from pathlib import Path

from ultralytics import YOLO

BASE = Path(__file__).resolve().parent

# Primary path: local/Colab trained weights
WEIGHTS_PATHS = [
    BASE / "runs" / "plastic_bottle" / "train" / "weights" / "best.pt",
    BASE / "runs" / "weights" / "best.pt",
    BASE / "best.pt",
]

CLASS_NAMES = ["water_bottle", "coca", "pepsi", "shampoo_bottle"]


def find_weights():
    for p in WEIGHTS_PATHS:
        if p.exists():
            return p
    return None


def main():
    weights = find_weights()
    if not weights:
        print("best.pt not found. Put it in one of:")
        for p in WEIGHTS_PATHS:
            print(f"  {p}")
        sys.exit(1)
    print(f"Using weights: {weights}\n")

    model = YOLO(str(weights))
    if hasattr(model, "names"):
        names = model.names
        print(f"Classes: {list(names.values()) if isinstance(names, dict) else names}\n")

    # Default test images in this folder
    if len(sys.argv) > 1:
        image_paths = [Path(p) for p in sys.argv[1:]]
    else:
        image_paths = [BASE / "coca.jpg", BASE / "sampoo.jpg"]

    for img_path in image_paths:
        if not img_path.exists():
            print(f"Skip (not found): {img_path}")
            continue
        print(f"--- {img_path.name} ---")
        results = model(str(img_path), conf=0.25, verbose=False)
        r = results[0]
        names = model.names
        if r.boxes is None or len(r.boxes) == 0:
            print("  No detections.")
            continue
        for i, box in enumerate(r.boxes):
            cls = int(box.cls[0])
            conf = float(box.conf[0])
            name = names[cls] if isinstance(names, dict) else names[cls]
            print(f"  {name}: {conf:.2f}")
        # Save annotated image
        out_name = img_path.stem + "_detected.jpg"
        out_path = BASE / out_name
        r.save(str(out_path))
        print(f"  Saved: {out_path}\n")

    print("Done.")


if __name__ == "__main__":
    main()
