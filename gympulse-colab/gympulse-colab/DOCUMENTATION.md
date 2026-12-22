# GymPulse AI/ML — Full Project Documentation

## 1. Project Overview

**GymPulse AI/ML** is an interpretable gym attendance analytics project built on a synthetic dataset of **300 members** and **8,653 timestamped visits** up to a fixed analysis cutoff of **21 December 2026 at 00:00 UTC**.

Its two main goals are:
1. **Interpretable Engagement Monitoring:** A transparent, rule-based baseline that classifies members into actionable staff review flags (`Inactive`, `Needs attention`, `Engaged`, `Membership review`, `Insufficient data`) with priority levels.
2. **Anomaly Detection (Optional):** An `IsolationForest` model trained on numeric visit features to detect unusual visit spikes, compared against a simple spike-detection rule on a held-out test set.

> **Note:** Neither the rule baseline nor the Isolation Forest predicts churn. Evaluation results on synthetic spikes do not establish real-world performance.

---

## 2. Project Structure

```text
gympulse-colab/
├── GymPulse_AI_ML.ipynb      # Main analytics & ML notebook (12 cells)
├── generate_dataset.py       # Script to rebuild the synthetic dataset in data/
├── build_notebook.py         # Script to rebuild GymPulse_AI_ML.ipynb
├── README.md                 # Dataset overview and field descriptions
├── RUNNING.md                # Step-by-step guide for running locally or in Colab
├── EVALUATION.md             # Evaluation notes
├── DOCUMENTATION.md          # This full project documentation
└── data/
    ├── features.csv          # Model & baseline input features (1 row per member)
    ├── labels.csv            # Evaluation labels & train/validation/test splits
    ├── members.csv           # Member metadata and current membership status
    ├── membership_periods.csv# Historical/current membership periods
    ├── attendance.csv        # Raw timestamped check-in/check-out visits
    └── metadata.json         # Seed, cutoff timestamp, and dataset metadata
```

---

## 3. Dataset & Schema

### Primary Notebook Inputs
* **`data/features.csv`** (one row per member, 300 rows):
  * `member_id`: Join key.
  * `membership_status`: `active` or `expired` (used by the rule baseline and to filter active members for modeling).
  * `visits_last_7d`, `visits_last_28d`: Visit counts in the last complete week and last 4 weeks.
  * `visits_previous_28d`: Visit count in the preceding 4 weeks.
  * `days_since_last_visit`: Days elapsed since the last visit at the cutoff.
  * `weekly_average_4w`, `previous_weekly_average_4w`: 4-week visit counts divided by 4.
  * `weekly_change`: Last complete week minus the previous complete week.
  * `week_1` – `week_4`: Visit counts for the 4 most recent complete weeks (oldest first).

* **`data/labels.csv`** (excluded from model inputs; used only for splitting and evaluation):
  * `member_id`: Join key.
  * `scenario`: Generated behavioral pattern.
  * `injected_anomaly`: `1` for a deliberately inserted weekly spike, `0` otherwise.
  * `split`: `train`, `validation`, or `test`.

### Raw / Supporting Files
* **`data/members.csv`**: `member_id`, `membership_status`, `membership_start_date`, `membership_end_date`.
* **`data/membership_periods.csv`**: `membership_period_id`, `member_id`, `start_date`, `end_date`, `status`.
* **`data/attendance.csv`**: `visit_id`, `member_id`, `check_in`, `check_out` (includes deliberate data quality issues such as missing checkouts, invalid check-ins, and duplicate rows).
* **`data/metadata.json`**: Records the random seed, cutoff, and dataset description.

---

## 4. Notebook Workflow & Cell-by-Cell Logic

[GymPulse_AI_ML.ipynb](GymPulse_AI_ML.ipynb) consists of 12 cells (alternating Markdown explanations and Python code):

| Cells | Stage | What It Does |
| :--- | :--- | :--- |
| **0–1** | **Load & Merge** | Imports `pandas`, `numpy`, `IsolationForest`, metrics, and `matplotlib`. Loads `data/features.csv` and `data/labels.csv` (falling back to `google.colab.files.upload()` if missing) and merges 1-to-1 on `member_id`. |
| **2–3** | **Inspect Data** | Displays `pd.crosstab(split, scenario)`, `injected_anomaly` counts per split, and `df.describe(include='number').T`. |
| **4–5** | **Engagement Baseline** | Applies `engagement_flag(r)` with a provisional `14`-day inactivity threshold and maps each flag to a staff `priority` (`High`, `Medium`, `Low`, `None`). |
| **6–7** | **Train Anomaly Model** | Filters to `active` members, imputes missing values with `train` medians, fits `IsolationForest(n_estimators=200, random_state=42)` on `train`, and sweeps `validation` scores to pick `cutoff` maximizing F1. |
| **8–9** | **Evaluate & Compare** | Evaluates `model_flag` (`scores >= cutoff`) vs. `rule_flag` on `test` using Precision, Recall, F1, a confusion matrix, and a bar chart. |
| **10–11** | **Member-Level Review** | Displays all 35 active `test` members sorted by `model_flag` descending alongside `injected_anomaly`, `rule_flag`, `visits_last_7d`, and `previous_weekly_average_4w`. |

---

## 5. Models & Rules Explained

### A. Engagement Rule Baseline (Cell 5)
Evaluated in order for each member:
1. `membership_status != 'active'` → **`Membership review`** (`None`)
2. `days_since_last_visit` is `NaN` → **`Insufficient data`** (`None`)
3. `days_since_last_visit >= 14` → **`Inactive`** (`High`)
4. `week_3 >= 2` and `week_4 < week_3` → **`Needs attention`** (`Medium`)
5. Otherwise → **`Engaged`** (`Low`)

### B. Isolation Forest (`model_flag`, Cells 7 & 9)
* **Inputs:** 11 numeric visit features (`visits_last_7d`, `visits_last_28d`, `visits_previous_28d`, `days_since_last_visit`, `weekly_average_4w`, `previous_weekly_average_4w`, `weekly_change`, `week_1`–`week_4`).
* **Training:** Unsupervised fit on `active` `train` members.
* **Thresholding:** `cutoff` is chosen on `validation` to maximize F1.
* **Prediction:** `model_flag = 1` if `-model.score_samples(X(test)) >= cutoff`, else `0`.

### C. Spike Rule Baseline (`rule_flag`, Cell 9)
Flags a member as `1` if **both** conditions hold:
* `visits_last_7d - previous_weekly_average_4w >= 3`
* `visits_last_7d >= 2.25 * previous_weekly_average_4w`

On the held-out `test` set (35 active members, 4 true anomalies), both methods achieved **100% recall** (catching `M031`, `M041`, `M091`, `M126`), while `rule_flag` had **0 false positives** compared to **26 false positives** from `model_flag`.

---

## 6. How to Run & Rebuild

See [RUNNING.md](RUNNING.md) for full instructions on running locally (VS Code / Jupyter / `nbconvert`) or in Google Colab, as well as rebuilding the dataset (`python generate_dataset.py`) and notebook (`python build_notebook.py`).
