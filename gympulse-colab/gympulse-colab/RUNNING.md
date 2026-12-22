# How to Run GymPulse AI/ML

This guide explains how to run [GymPulse_AI_ML.ipynb](GymPulse_AI_ML.ipynb) either **locally** or in **Google Colab**.

---

## Prerequisites

For local execution, install Python 3.10+ and the required packages:

```bash
pip install pandas numpy scikit-learn matplotlib nbconvert ipykernel
```

---

## Option 1: Run Locally (Recommended)

The dataset files (`data/features.csv` and `data/labels.csv`) are already included in the `data/` folder, so Cell 1 will load them directly without prompting for uploads.

### In VS Code / Jupyter
1. Open `GymPulse_AI_ML.ipynb`.
2. Select your local **Python** kernel (not the remote Colab kernel).
3. Click **Run All**.

### From the Command Line
Run all cells and save outputs in place:

```bash
python -m nbconvert --to notebook --execute --inplace GymPulse_AI_ML.ipynb
```

---

## Option 2: Run in Google Colab

1. Open [Google Colab](https://colab.research.google.com/) and upload `GymPulse_AI_ML.ipynb`.
2. In **Cell 1**, make sure the file paths match where you upload the CSVs:
   - `files.upload()` saves files to the root directory (`features.csv` and `labels.csv`), so use `'features.csv'` and `'labels.csv'` instead of `'data/features.csv'` and `'data/labels.csv'` (or upload them into a `data/` folder in the Colab **Files** sidebar).
3. Click **Run All**.
4. When prompted by `files.upload()`, select and upload `data/features.csv` and `data/labels.csv` together.

---

## Rebuilding the Dataset or Notebook (Optional)

- Rebuild the synthetic dataset in `data/`:
  ```bash
  python generate_dataset.py
  ```
- Rebuild `GymPulse_AI_ML.ipynb`:
  ```bash
  python build_notebook.py
  ```
