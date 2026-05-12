import pandas as pd
import numpy as np
import json

print("=== ANALYZING ECG DATASETS ===\n")

# ---- PTBDB Normal ----
print("Loading ptbdb_normal.csv...")
normal_df = pd.read_csv('/home/user/data/ptbdb_normal.csv', header=None)
print(f"Shape: {normal_df.shape}")
print(f"Columns: {normal_df.shape[1]}")
print(f"Rows: {normal_df.shape[0]}")

# Last column might be label
print(f"\nLast column unique values (normal): {normal_df.iloc[:, -1].unique()[:10]}")
print(f"First column unique values (normal): {normal_df.iloc[:, 0].unique()[:10]}")
print(f"\nSample row 0 first 10 values:\n{normal_df.iloc[0, :10].tolist()}")
print(f"\nStats for signal columns (0 to -2):")
signal_cols = normal_df.iloc[:, :-1]
print(f"  Min: {signal_cols.values.min():.4f}")
print(f"  Max: {signal_cols.values.max():.4f}")
print(f"  Mean: {signal_cols.values.mean():.4f}")
print(f"  Std: {signal_cols.values.std():.4f}")

# ---- PTBDB Abnormal ----
print("\n\nLoading ptbdb_abnormal.csv...")
abnormal_df = pd.read_csv('/home/user/data/ptbdb_abnormal.csv', header=None)
print(f"Shape: {abnormal_df.shape}")
print(f"Last column unique values (abnormal): {abnormal_df.iloc[:, -1].unique()[:10]}")
print(f"\nSample row 0 first 10 values:\n{abnormal_df.iloc[0, :10].tolist()}")
signal_cols_ab = abnormal_df.iloc[:, :-1]
print(f"Stats for abnormal signal columns:")
print(f"  Min: {signal_cols_ab.values.min():.4f}")
print(f"  Max: {signal_cols_ab.values.max():.4f}")
print(f"  Mean: {signal_cols_ab.values.mean():.4f}")
print(f"  Std: {signal_cols_ab.values.std():.4f}")

# ---- MITBIH Test ----
print("\n\nLoading mitbih_test.csv...")
mitbih_df = pd.read_csv('/home/user/data/mitbih_test.csv', header=None)
print(f"Shape: {mitbih_df.shape}")
print(f"Last column unique values (mitbih label): {mitbih_df.iloc[:, -1].unique()}")
print(f"\nClass distribution:\n{mitbih_df.iloc[:, -1].value_counts().to_dict()}")
print(f"\nSample row 0 first 10 values:\n{mitbih_df.iloc[0, :10].tolist()}")

# ---- Extract representative waveforms ----
print("\n\n=== EXTRACTING WAVEFORMS FOR FRONTEND ===")

# Get 5 normal waveforms from PTBDB
normal_waves = []
for i in range(5):
    wave = normal_df.iloc[i, :-1].tolist()
    normal_waves.append(wave)

# Get 5 abnormal waveforms from PTBDB
abnormal_waves = []
for i in range(5):
    wave = abnormal_df.iloc[i, :-1].tolist()
    abnormal_waves.append(wave)

# MITBIH: get by class
mitbih_classes = {}
for cls in mitbih_df.iloc[:, -1].unique():
    subset = mitbih_df[mitbih_df.iloc[:, -1] == cls]
    waves = []
    for i in range(min(3, len(subset))):
        wave = subset.iloc[i, :-1].tolist()
        waves.append(wave)
    mitbih_classes[str(int(cls))] = waves

# Compute thresholds
normal_signal = normal_df.iloc[:, :-1].values
abnormal_signal = abnormal_df.iloc[:, :-1].values

# Compute per-row stats for threshold analysis
normal_peaks = []
normal_hrv_proxy = []
for row in normal_signal[:100]:
    # Find peaks (QRS complexes) - simple threshold
    threshold = 0.5
    peaks = np.where(np.diff(np.sign(np.diff(row))) < 0)[0]
    high_peaks = [p for p in peaks if row[p] > threshold]
    if len(high_peaks) > 1:
        rr_intervals = np.diff(high_peaks)
        normal_hrv_proxy.append(np.std(rr_intervals) if len(rr_intervals) > 1 else 0)
    normal_peaks.append(np.max(row))

abnormal_peaks = []
abnormal_hrv_proxy = []
for row in abnormal_signal[:100]:
    threshold = 0.5
    peaks = np.where(np.diff(np.sign(np.diff(row))) < 0)[0]
    high_peaks = [p for p in peaks if row[p] > threshold]
    if len(high_peaks) > 1:
        rr_intervals = np.diff(high_peaks)
        abnormal_hrv_proxy.append(np.std(rr_intervals) if len(rr_intervals) > 1 else 0)
    abnormal_peaks.append(np.max(row))

print(f"\nNormal peak amplitude: mean={np.mean(normal_peaks):.4f}, std={np.std(normal_peaks):.4f}")
print(f"Abnormal peak amplitude: mean={np.mean(abnormal_peaks):.4f}, std={np.std(abnormal_peaks):.4f}")
print(f"\nNormal HRV proxy: mean={np.mean(normal_hrv_proxy):.4f}, std={np.std(normal_hrv_proxy):.4f}")
print(f"Abnormal HRV proxy: mean={np.mean(abnormal_hrv_proxy):.4f}, std={np.std(abnormal_hrv_proxy):.4f}")

# Save as JSON for frontend
waveform_data = {
    "ptbdb_normal": normal_waves,
    "ptbdb_abnormal": abnormal_waves,
    "mitbih_by_class": mitbih_classes,
    "thresholds": {
        "normal_peak_mean": float(np.mean(normal_peaks)),
        "normal_peak_std": float(np.std(normal_peaks)),
        "abnormal_peak_mean": float(np.mean(abnormal_peaks)),
        "n_signal_points": normal_df.shape[1] - 1,
        "ab_signal_points": abnormal_df.shape[1] - 1,
        "mitbih_signal_points": mitbih_df.shape[1] - 1,
    },
    "metadata": {
        "ptbdb_normal_rows": int(normal_df.shape[0]),
        "ptbdb_abnormal_rows": int(abnormal_df.shape[0]),
        "mitbih_test_rows": int(mitbih_df.shape[0]),
        "mitbih_classes": {str(int(k)): int(v) for k,v in mitbih_df.iloc[:,-1].value_counts().to_dict().items()}
    }
}

with open('/home/user/data/waveform_data.json', 'w') as f:
    json.dump(waveform_data, f)

print(f"\nWaveform data saved! File size check:")
import os
print(f"  waveform_data.json: {os.path.getsize('/home/user/data/waveform_data.json')/1024:.1f} KB")
print("\nDone!")
