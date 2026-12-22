# GymPulse Colab dataset

Synthetic data for one gym, with 300 members and 8,653 timestamped visits.
The fixed analysis cutoff is 21 December 2026 at 00:00 UTC. All features use
visits before that cutoff. The dataset includes deliberate data quality issues.

## Google Colab

1. Extract the ZIP on your computer.
2. Open Google Colab and upload GymPulse_AI_ML.ipynb.
3. Run the cells in order.
4. When prompted, upload data/features.csv and data/labels.csv together.
5. Review the engagement flags and held out anomaly comparison.

The notebook uses pandas, NumPy, matplotlib and scikit-learn. It trains an optional
Isolation Forest on training members, selects a score threshold on validation
members, and evaluates on test members. Labels are excluded from model inputs.

## Files and fields

### members.csv
member_id identifies a synthetic member. membership_status is active or expired.
membership_start_date and membership_end_date describe the current period.

### membership_periods.csv
membership_period_id identifies a period. member_id links to members.csv.
start_date, end_date and status describe that period.

### attendance.csv
visit_id identifies a visit row. member_id links to a member. check_in and
check_out are timezone-aware timestamps. Some checkouts are missing, some
check-ins are invalid, and some rows duplicate an earlier check-in.

### features.csv
One row per member. member_id is the join key. membership_status is used by the
rule baseline. visits_last_7d and visits_last_28d count the last complete week
and four weeks respectively. visits_previous_28d counts the preceding four
weeks. days_since_last_visit is measured at the cutoff. weekly_average_4w and
previous_weekly_average_4w are visit counts divided by four. weekly_change is
the last complete week minus the previous complete week. week_1 through week_4
are the four most recent complete weeks, oldest first.

### labels.csv
member_id links to features.csv. scenario describes the generated pattern.
injected_anomaly is 1 for a deliberately inserted weekly spike and 0 otherwise.
split assigns each member to train, validation or test. These columns are for
evaluation and splitting, and should never be used as model features.

### metadata.json
Records the seed, cutoff and dataset description.

## Scope and limitations

The rule baseline identifies inactivity and decreasing participation. The
optional model identifies unusual visit patterns for staff review. Neither
predicts churn. Synthetic spikes are deliberately simple and evaluation
results do not establish real world performance. Membership status and
attendance inactivity are separate concepts.

The feature table is a fixed snapshot. Rebuild the data with
python generate_dataset.py and the notebook with python build_notebook.py.
