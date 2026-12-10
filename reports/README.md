# LeafGuard reports

One folder per plant, all made the same way by the Colab "Pro" notebook of that plant.

| File | What it is |
|---|---|
| `LeafGuard_<Plant>_Pro.ipynb` | the training notebook that was run in Colab (with its outputs) |
| `eda_distribution.png`, `eda_samples.png` | images per class, photo sizes, one example per class |
| `augmentation_preview.png` | one training image and five augmented versions |
| `results_validation.csv`, `loss_curves_all.png` | all 18 experiments compared on the validation set, with loss curves |
| `results_test.csv`, `test_comparison.png` | custom CNN vs best pretrained model on the test set (run once) |
| `per_class_*.csv`, `confusion_*.png` | precision / recall / F1 per class and confusion matrices |
| `error_analysis_worst12.png` | the test photos the final model was least sure about |
| `confusion_counts_*.csv`, `error_analysis_table.csv` | mango and lemon only (single-label notebooks) |

The deployed models themselves are in `backend/models/<plant>/`.
Google Drive folders (full checkpoints and data): see `../Google_drive.txt`.
